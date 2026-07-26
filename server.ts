import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { INITIAL_TICKETS, DEPARTMENTS, INITIAL_DOCTORS } from './src/data/mockData';
import { QueueTicket, Doctor } from './src/types';

const app = express();
const PORT = 3000;

app.use(express.json());

// Ensure data directory exists for database files
const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'database.json');
const DOCTORS_FILE = path.join(DATA_DIR, 'doctors.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Load or initialize Tickets DB
function loadTickets(): QueueTicket[] {
  if (fs.existsSync(DB_FILE)) {
    try {
      const content = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(content);
    } catch (err) {
      console.error('Error reading database file:', err);
    }
  }
  saveTickets(INITIAL_TICKETS);
  return INITIAL_TICKETS;
}

function saveTickets(ticketsList: QueueTicket[]): void {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(ticketsList, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing to database file:', err);
  }
}

// Load or initialize Doctors DB
function loadDoctors(): Doctor[] {
  if (fs.existsSync(DOCTORS_FILE)) {
    try {
      const content = fs.readFileSync(DOCTORS_FILE, 'utf-8');
      return JSON.parse(content);
    } catch (err) {
      console.error('Error reading doctors file:', err);
    }
  }
  saveDoctors(INITIAL_DOCTORS);
  return INITIAL_DOCTORS;
}

function saveDoctors(doctorsList: Doctor[]): void {
  try {
    fs.writeFileSync(DOCTORS_FILE, JSON.stringify(doctorsList, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing to doctors file:', err);
  }
}

let tickets: QueueTicket[] = loadTickets();
let doctors: Doctor[] = loadDoctors();

// --- API Endpoints ---

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    station: 'Trạm Y tế xã Sóc Sơn',
    ticketsCount: tickets.length,
    doctorsCount: doctors.length,
  });
});

// --- AI VIETNAMESE VOICE TEXT-TO-SPEECH API ---
app.get('/api/tts', async (req, res) => {
  const text = (req.query.text as string) || '';
  if (!text.trim()) {
    return res.status(400).json({ error: 'Text parameter is required' });
  }

  try {
    const cleanText = text.trim().slice(0, 350);
    const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&tl=vi&client=tw-ob&q=${encodeURIComponent(cleanText)}`;
    
    const response = await fetch(ttsUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Accept': 'audio/mpeg,audio/*;q=0.9',
      },
    });

    if (!response.ok) {
      return res.status(502).json({ error: 'Failed to fetch TTS audio' });
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('Content-Length', buffer.length);
    res.send(buffer);
  } catch (err) {
    console.error('Error in /api/tts endpoint:', err);
    res.status(500).json({ error: 'Internal server error rendering TTS audio' });
  }
});

// --- DOCTOR MANAGEMENT API (ADMIN) ---

// Get all doctors
app.get('/api/doctors', (req, res) => {
  const { departmentId, onDutyOnly } = req.query;
  let filtered = [...doctors];

  if (departmentId) {
    filtered = filtered.filter((d) => d.departmentId === departmentId);
  }
  if (onDutyOnly === 'true') {
    filtered = filtered.filter((d) => d.isOnDuty);
  }

  res.json(filtered);
});

// Create new doctor/nurse
app.post('/api/doctors', (req, res) => {
  const { name, role, departmentId, specialtyType, phone, isOnDuty, notes } = req.body;

  if (!name || !departmentId) {
    return res.status(400).json({ error: 'Vui lòng nhập đầy đủ Họ tên và Chọn chuyên khoa.' });
  }

  const newDoctor: Doctor = {
    id: `DOC-${Date.now()}`,
    name,
    role: role || 'Bác sĩ',
    departmentId,
    specialtyType: specialtyType || '',
    phone: phone || '',
    isOnDuty: isOnDuty !== undefined ? isOnDuty : true,
    notes: notes || '',
    createdAt: new Date().toISOString(),
  };

  doctors.unshift(newDoctor);
  saveDoctors(doctors);

  res.status(201).json(newDoctor);
});

// Update doctor
app.put('/api/doctors/:id', (req, res) => {
  const { id } = req.params;
  const index = doctors.findIndex((d) => d.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Không tìm thấy bác sĩ trong danh sách.' });
  }

  doctors[index] = {
    ...doctors[index],
    ...req.body,
  };

  saveDoctors(doctors);
  res.json(doctors[index]);
});

// Delete doctor
app.delete('/api/doctors/:id', (req, res) => {
  const { id } = req.params;
  const initialLen = doctors.length;
  doctors = doctors.filter((d) => d.id !== id);

  if (doctors.length === initialLen) {
    return res.status(404).json({ error: 'Không tìm thấy bác sĩ.' });
  }

  saveDoctors(doctors);
  res.json({ success: true, message: 'Đã xóa bác sĩ khỏi danh sách trạm.' });
});

// --- TICKETS API ---

// Get all tickets
app.get('/api/tickets', (req, res) => {
  const { date, departmentId, status } = req.query;
  let filtered = [...tickets];

  if (date) {
    filtered = filtered.filter((t) => t.appointmentDate === date);
  }
  if (departmentId) {
    filtered = filtered.filter((t) => t.departmentId === departmentId);
  }
  if (status) {
    filtered = filtered.filter((t) => t.status === status);
  }

  // Sort: Priority first, then created time
  filtered.sort((a, b) => {
    if (a.priority && !b.priority) return -1;
    if (!a.priority && b.priority) return 1;
    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  });

  res.json(filtered);
});

// Create new queue ticket
app.post('/api/tickets', (req, res) => {
  const {
    departmentId,
    specialtyType,
    patientName,
    phone,
    cccd,
    birthYear,
    gender,
    address,
    symptoms,
    appointmentDate,
    appointmentSession,
  } = req.body;

  if (!departmentId || !patientName || !phone) {
    return res.status(400).json({ error: 'Thiếu thông tin bắt buộc (Khoa khám, Họ tên, Số điện thoại).' });
  }

  const dept = DEPARTMENTS.find((d) => d.id === departmentId);
  if (!dept) {
    return res.status(400).json({ error: 'Khoa khám không hợp lệ.' });
  }

  const targetDate = appointmentDate || new Date().toISOString().split('T')[0];
  const targetSession = appointmentSession || 'Sáng (07:30 - 11:30)';

  // Calculate ticket number for department on this date
  const sameDeptTickets = tickets.filter(
    (t) => t.departmentId === departmentId && t.appointmentDate === targetDate
  );
  const nextNum = sameDeptTickets.length + 101;
  const ticketNumber = `${dept.prefix}-${nextNum}`;

  // Check priority: age >= 70
  const currentYear = new Date().getFullYear();
  const age = birthYear ? currentYear - parseInt(birthYear, 10) : 0;
  const isPriority = age >= 70;

  // Calculate estimated time (10 min per ticket in queue)
  const waitingInDept = sameDeptTickets.filter((t) => t.status === 'waiting').length;
  const startHour = targetSession.startsWith('Chiều') ? 13 : 8;
  const estimatedMinuteOffset = waitingInDept * 10;
  const totalMinutes = startHour * 60 + estimatedMinuteOffset;
  const expH = Math.floor(totalMinutes / 60);
  const expM = totalMinutes % 60;
  const expectedTime = `${expH.toString().padStart(2, '0')}:${expM.toString().padStart(2, '0')}`;

  const deptDisplayName = specialtyType ? `${dept.name} (${specialtyType})` : dept.name;

  const newTicket: QueueTicket = {
    id: `T-${Date.now()}`,
    ticketNumber,
    departmentId,
    departmentName: deptDisplayName,
    specialtyType: specialtyType || '',
    areaName: dept.areaName,
    patientName,
    phone,
    cccd,
    birthYear,
    gender,
    address: address || 'Xã Sóc Sơn, Huyện Sóc Sơn, Hà Nội',
    symptoms: symptoms || (specialtyType ? `Khám chuyên khoa ${specialtyType}` : dept.description),
    appointmentDate: targetDate,
    appointmentSession: targetSession,
    expectedTime,
    status: 'waiting',
    createdAt: new Date().toISOString(),
    priority: isPriority,
  };

  tickets.unshift(newTicket);
  saveTickets(tickets);

  res.status(201).json(newTicket);
});

// Update ticket status
app.put('/api/tickets/:id', (req, res) => {
  const { id } = req.params;
  const { status, notes, areaName } = req.body;

  const ticketIndex = tickets.findIndex((t) => t.id === id);
  if (ticketIndex === -1) {
    return res.status(404).json({ error: 'Không tìm thấy vé khám.' });
  }

  const updatedTicket = {
    ...tickets[ticketIndex],
    status: status || tickets[ticketIndex].status,
    notes: notes !== undefined ? notes : tickets[ticketIndex].notes,
    areaName: areaName || tickets[ticketIndex].areaName,
  };

  if (status === 'calling') {
    updatedTicket.calledAt = new Date().toISOString();
  } else if (status === 'completed') {
    updatedTicket.completedAt = new Date().toISOString();
  }

  tickets[ticketIndex] = updatedTicket;
  saveTickets(tickets);

  res.json(updatedTicket);
});

// Call next patient for department/area
app.post('/api/calling/next', (req, res) => {
  const { departmentId, areaName } = req.body;

  const today = new Date().toISOString().split('T')[0];
  const waitingTickets = tickets.filter(
    (t) => t.departmentId === departmentId && t.appointmentDate === today && t.status === 'waiting'
  );

  if (waitingTickets.length === 0) {
    return res.status(404).json({ message: 'Không còn bệnh nhân nào đang chờ khu khám này.' });
  }

  // Sort priority first
  waitingTickets.sort((a, b) => {
    if (a.priority && !b.priority) return -1;
    if (!a.priority && b.priority) return 1;
    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  });

  const nextTicket = waitingTickets[0];
  nextTicket.status = 'calling';
  nextTicket.calledAt = new Date().toISOString();
  if (areaName) nextTicket.areaName = areaName;

  saveTickets(tickets);

  res.json({
    message: `Đang gọi bệnh nhân ${nextTicket.patientName} - Số ${nextTicket.ticketNumber}`,
    ticket: nextTicket,
  });
});

// Get stats
app.get('/api/stats', (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  const todayTickets = tickets.filter((t) => t.appointmentDate === today);

  const stats = {
    totalTickets: todayTickets.length,
    waitingCount: todayTickets.filter((t) => t.status === 'waiting').length,
    callingCount: todayTickets.filter((t) => t.status === 'calling').length,
    inProgressCount: todayTickets.filter((t) => t.status === 'in_progress').length,
    completedCount: todayTickets.filter((t) => t.status === 'completed').length,
    skippedCount: todayTickets.filter((t) => t.status === 'skipped').length,
    byDepartment: DEPARTMENTS.reduce((acc, dept) => {
      acc[dept.id] = todayTickets.filter((t) => t.departmentId === dept.id).length;
      return acc;
    }, {} as Record<string, number>),
  };

  res.json(stats);
});

// Start Express and Vite server
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();

