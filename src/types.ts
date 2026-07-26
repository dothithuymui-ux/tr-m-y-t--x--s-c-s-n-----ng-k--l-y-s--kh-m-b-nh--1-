export type DepartmentId = 'general' | 'vaccine' | 'chronic' | 'maternal' | 'specialty' | 'ent' | 'joint';

export interface Department {
  id: DepartmentId;
  name: string;
  iconName: string;
  emoji: string;
  description: string;
  areaName: string; // e.g. Khu Khám Nội Tổng Hợp (không có số phòng)
  prefix: string;
  color: string;
  bgColor: string;
  borderColor: string;
  voiceGuide: string;
}

export type StaffRole = 'Bác sĩ' | 'Bác sĩ Chuyên khoa' | 'Y sĩ' | 'Điều dưỡng' | 'Dược sĩ';

export interface Doctor {
  id: string;
  name: string;
  role: StaffRole;
  departmentId: DepartmentId;
  specialtyType?: string; // Ví dụ: 'Mắt', 'Tai Mũi Họng', 'Răng Hàm Mặt', 'Y Học Cổ Truyền', 'Xương Khớp', 'Da Liễu'
  phone?: string;
  isOnDuty: boolean; // Đang trực tại trạm / Nghỉ
  notes?: string;
  createdAt?: string;
}

export type TicketStatus = 'waiting' | 'calling' | 'in_progress' | 'completed' | 'cancelled' | 'skipped';

export interface QueueTicket {
  id: string; // e.g. T-1001
  ticketNumber: string; // e.g. A-102
  departmentId: DepartmentId;
  departmentName: string;
  specialtyType?: string; // e.g. 'Tai Mũi Họng'
  areaName: string; // e.g. Khu Khám Chuyên Khoa
  patientName: string;
  cccd?: string;
  phone: string;
  birthYear?: string;
  gender?: 'Nam' | 'Nữ' | 'Khác';
  address?: string;
  symptoms?: string;
  appointmentDate: string; // YYYY-MM-DD
  appointmentSession: 'Sáng (07:30 - 11:30)' | 'Chiều (13:30 - 17:00)';
  expectedTime: string; // e.g. 08:30
  status: TicketStatus;
  createdAt: string; // ISO string
  calledAt?: string;
  completedAt?: string;
  notes?: string;
  priority?: boolean; // Priority for elderly (>=70 yo), pregnant, disabled
}

export interface ExamArea {
  id: string;
  name: string;
  departmentId: DepartmentId;
  currentCallingTicket?: string; // Ticket number
  status: 'active' | 'busy' | 'paused';
}

export interface DailyStats {
  totalTickets: number;
  waitingCount: number;
  completedCount: number;
  callingCount: number;
  skippedCount: number;
  byDepartment: Record<DepartmentId, number>;
}

