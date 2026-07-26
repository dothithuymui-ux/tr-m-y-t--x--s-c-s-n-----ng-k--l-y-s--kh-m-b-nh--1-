import React, { useState, useEffect } from 'react';
import { QueueTicket, ExamArea, TicketStatus, DepartmentId, Doctor } from '../types';
import { DEPARTMENTS, EXAM_AREAS } from '../data/mockData';
import { exportTicketsToCSV } from '../utils/excel';
import { speakVietnamese } from '../utils/speech';
import {
  Users,
  Volume2,
  CheckCircle,
  Clock,
  Play,
  SkipForward,
  FileSpreadsheet,
  PlusCircle,
  Filter,
  RefreshCw,
  Search,
  Building2,
  BarChart3,
  Check,
  XCircle,
  ChevronRight,
  AlertCircle,
  Send,
  Stethoscope,
  Lock,
} from 'lucide-react';

interface StaffDashboardProps {
  onBackToCitizen: () => void;
}

export const StaffDashboard: React.FC<StaffDashboardProps> = ({ onBackToCitizen }) => {
  const [tickets, setTickets] = useState<QueueTicket[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [selectedArea, setSelectedArea] = useState<ExamArea>(EXAM_AREAS[0]);
  const [filterDepartment, setFilterDepartment] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'calling' | 'patients' | 'areas' | 'stats'>('calling');

  // New Patient Form state
  const [isAddPatientOpen, setIsAddPatientOpen] = useState(false);
  const [newPatientName, setNewPatientName] = useState('');
  const [newPatientPhone, setNewPatientPhone] = useState('');
  const [newPatientDept, setNewPatientDept] = useState<DepartmentId>('general');

  // Fetch Tickets & Doctors from API
  const fetchTicketsAndDoctors = async () => {
    try {
      setIsLoading(true);
      const [resT, resD] = await Promise.all([fetch('/api/tickets'), fetch('/api/doctors')]);
      if (resT.ok) {
        const dataT = await resT.json();
        setTickets(dataT);
      }
      if (resD.ok) {
        const dataD = await resD.json();
        setDoctors(dataD);
      }
      setIsLoading(false);
    } catch (err) {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTicketsAndDoctors();
    const interval = setInterval(fetchTicketsAndDoctors, 5000); // Polling every 5s
    return () => clearInterval(interval);
  }, []);

  // Handle Call Next Patient in Selected Area
  const handleCallNext = async () => {
    try {
      const res = await fetch('/api/calling/next', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          departmentId: selectedArea.departmentId,
          areaName: selectedArea.name,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const calledTicket: QueueTicket = data.ticket;

        // Play Speaker Audio Callout
        const voiceText = `Xin mời bệnh nhân số ${calledTicket.ticketNumber}, ông bà ${calledTicket.patientName}, vào ${selectedArea.name} để khám bệnh.`;
        speakVietnamese(voiceText);

        fetchTicketsAndDoctors();
      } else {
        const errData = await res.json();
        speakVietnamese('Không còn bệnh nhân nào đang chờ khu khám này.');
        alert(errData.message || 'Không còn bệnh nhân đang chờ.');
      }
    } catch (err) {
      alert('Đã có lỗi khi gọi số.');
    }
  };

  // Re-announce current called ticket
  const handleRepeatCall = (ticket: QueueTicket) => {
    const voiceText = `Nhắc lại: Xin mời bệnh nhân số ${ticket.ticketNumber}, ông bà ${ticket.patientName}, vào ${ticket.areaName}.`;
    speakVietnamese(voiceText);
  };

  // Change Ticket Status
  const handleUpdateStatus = async (ticketId: string, status: TicketStatus) => {
    try {
      await fetch(`/api/tickets/${ticketId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      fetchTicketsAndDoctors();
    } catch (err) {
      console.error(err);
    }
  };

  // Add Walk-in Patient
  const handleAddWalkinPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPatientName || !newPatientPhone) return;

    try {
      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          departmentId: newPatientDept,
          patientName: newPatientName,
          phone: newPatientPhone,
          birthYear: '1960',
          gender: 'Nam',
          symptoms: 'Khám trực tiếp tại quầy tiếp đón',
          appointmentDate: new Date().toISOString().split('T')[0],
          appointmentSession: 'Sáng (07:30 - 11:30)',
        }),
      });

      if (res.ok) {
        setIsAddPatientOpen(false);
        setNewPatientName('');
        setNewPatientPhone('');
        fetchTicketsAndDoctors();
        alert('Đã thêm bệnh nhân và cấp số thành công!');
      }
    } catch (err) {
      alert('Không thể thêm bệnh nhân.');
    }
  };

  // Filtered tickets
  const filteredTickets = tickets.filter((t) => {
    const matchDept = filterDepartment === 'all' || t.departmentId === filterDepartment;
    const matchStatus = filterStatus === 'all' || t.status === filterStatus;
    const matchSearch =
      t.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.ticketNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.phone.includes(searchTerm);
    return matchDept && matchStatus && matchSearch;
  });

  const waitingInSelectedArea = tickets.filter(
    (t) => t.departmentId === selectedArea.departmentId && t.status === 'waiting'
  );
  const currentCalling = tickets.find(
    (t) => t.departmentId === selectedArea.departmentId && t.status === 'calling'
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      {/* Staff Header Bar */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-xl border-4 border-emerald-500 flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500 text-slate-950 font-black text-xs rounded-full mb-1">
            🟢 GIAO DIỆN DÀNH CHO CÁN BỘ & BÁC SĨ TRẠM Y TẾ
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            QUẢN LÝ KHÁM BỆNH & GỌI SỐ TỰ ĐỘNG
          </h2>
          <p className="text-slate-300 text-sm font-medium">
            Trạm Y tế Xã Sóc Sơn • Điều hành khám theo chuyên khoa & lượt chờ
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => exportTicketsToCSV(tickets)}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow flex items-center gap-2 text-sm"
          >
            <FileSpreadsheet className="w-5 h-5" />
            <span>Xuất Excel Báo Cáo</span>
          </button>

          <button
            onClick={() => setIsAddPatientOpen(true)}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow flex items-center gap-2 text-sm"
          >
            <PlusCircle className="w-5 h-5" />
            <span>Thêm Bệnh Nhân Tại Quầy</span>
          </button>

          <button
            onClick={onBackToCitizen}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl shadow border border-slate-700 flex items-center gap-2 text-sm"
            title="Đăng xuất khỏi giao diện Cán bộ"
          >
            <Lock className="w-4 h-4 text-amber-400" />
            <span>Khóa Màn Hình</span>
          </button>
        </div>
      </div>

      {/* Staff Navigation Tabs */}
      <div className="bg-white rounded-2xl p-2 shadow border border-slate-200 flex flex-wrap gap-2">
        <button
          onClick={() => setActiveTab('calling')}
          className={`flex-1 min-w-[140px] py-3 px-4 rounded-xl font-black text-sm sm:text-base flex items-center justify-center gap-2 transition ${
            activeTab === 'calling'
              ? 'bg-blue-600 text-white shadow-md'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <Volume2 className="w-5 h-5" />
          <span>📢 Gọi Số Khám</span>
        </button>

        <button
          onClick={() => setActiveTab('patients')}
          className={`flex-1 min-w-[140px] py-3 px-4 rounded-xl font-black text-sm sm:text-base flex items-center justify-center gap-2 transition ${
            activeTab === 'patients'
              ? 'bg-blue-600 text-white shadow-md'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <Users className="w-5 h-5" />
          <span>📋 Danh Sách Bệnh Nhân ({tickets.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('areas')}
          className={`flex-1 min-w-[140px] py-3 px-4 rounded-xl font-black text-sm sm:text-base flex items-center justify-center gap-2 transition ${
            activeTab === 'areas'
              ? 'bg-blue-600 text-white shadow-md'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <Building2 className="w-5 h-5" />
          <span>🏥 Khu Khám Bệnh</span>
        </button>

        <button
          onClick={() => setActiveTab('stats')}
          className={`flex-1 min-w-[140px] py-3 px-4 rounded-xl font-black text-sm sm:text-base flex items-center justify-center gap-2 transition ${
            activeTab === 'stats'
              ? 'bg-blue-600 text-white shadow-md'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <BarChart3 className="w-5 h-5" />
          <span>📊 Thống Kê Báo Cáo</span>
        </button>
      </div>

      {/* TAB 1: QUEUE CALLING DASHBOARD */}
      {activeTab === 'calling' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in">
          {/* Area Selector Sidebar */}
          <div className="bg-white rounded-3xl p-6 shadow-xl border-2 border-slate-200 space-y-3">
            <h3 className="text-xl font-black text-slate-900 mb-4 flex items-center gap-2">
              <Building2 className="w-6 h-6 text-blue-600" />
              <span>CHỌN KHU KHÁM BỆNH</span>
            </h3>

            {EXAM_AREAS.map((area) => {
              const isSelected = selectedArea.id === area.id;
              const waitingCount = tickets.filter(
                (t) => t.departmentId === area.departmentId && t.status === 'waiting'
              ).length;

              const deptDoctors = doctors.filter(
                (d) => d.departmentId === area.departmentId && d.isOnDuty
              );

              return (
                <button
                  key={area.id}
                  onClick={() => setSelectedArea(area)}
                  className={`w-full p-4 rounded-2xl text-left border-3 transition flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-blue-600 text-white border-blue-700 shadow-lg ring-2 ring-blue-300'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-900 border-slate-200'
                  }`}
                >
                  <div>
                    <h4 className="font-black text-base">{area.name}</h4>
                    <p className={`text-xs font-bold ${isSelected ? 'text-blue-100' : 'text-slate-600'}`}>
                      🩺 {deptDoctors.length > 0 ? `Bác sĩ trực: ${deptDoctors.map(d => d.name).join(', ')}` : 'Chưa phân công bác sĩ'}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                      isSelected ? 'bg-white text-blue-900' : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    Chờ: {waitingCount}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Main Calling Control Center */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-gradient-to-br from-blue-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 shadow-2xl border-4 border-yellow-400 text-center relative overflow-hidden">
              <span className="text-xs font-black uppercase tracking-wider text-yellow-300 bg-blue-950 px-3 py-1 rounded-full border border-yellow-400">
                ĐANG ĐIỀU HÀNH KHU: {selectedArea.name.toUpperCase()}
              </span>

              {/* Current Ticket Being Called */}
              <div className="my-6 bg-white/10 backdrop-blur-md rounded-3xl p-6 border-2 border-white/20">
                <span className="text-sm font-bold text-blue-200 uppercase block">
                  Bệnh nhân đang gọi vào khám
                </span>
                {currentCalling ? (
                  <div className="my-2">
                    <span className="text-6xl sm:text-7xl font-black text-yellow-300 tracking-wider block animate-pulse drop-shadow">
                      {currentCalling.ticketNumber}
                    </span>
                    <span className="text-2xl font-black text-white block mt-1">
                      {currentCalling.patientName}
                    </span>
                    <span className="text-sm text-blue-200 block font-bold mt-1">
                      SĐT: {currentCalling.phone} • {currentCalling.symptoms}
                    </span>
                  </div>
                ) : (
                  <div className="my-6 text-slate-300 font-bold text-xl">
                    Chưa có bệnh nhân nào đang gọi. Hãy bấm nút Gọi Số bên dưới!
                  </div>
                )}
              </div>

              {/* Huge Call Next Button */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <button
                  onClick={handleCallNext}
                  className="w-full sm:w-auto px-10 py-5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-2xl rounded-2xl shadow-2xl border-4 border-emerald-300 transition flex items-center justify-center gap-3 shrink-0"
                >
                  <Volume2 className="w-8 h-8 text-red-600 animate-bounce" />
                  <span>📢 GỌI SỐ TIẾP THEO</span>
                </button>

                {currentCalling && (
                  <button
                    onClick={() => handleRepeatCall(currentCalling)}
                    className="w-full sm:w-auto px-6 py-5 bg-yellow-400 hover:bg-yellow-300 text-blue-950 font-black text-xl rounded-2xl shadow-lg border-2 border-yellow-500 flex items-center justify-center gap-2"
                  >
                    <span>📢 Gọi Lại Lần 2</span>
                  </button>
                )}
              </div>
            </div>

            {/* Waiting Queue List in Selected Area */}
            <div className="bg-white rounded-3xl p-6 shadow-xl border-2 border-slate-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
                  <Clock className="w-6 h-6 text-blue-600" />
                  <span>DANH SÁCH BỆNH NHÂN ĐANG CHỜ KHU NÀY ({waitingInSelectedArea.length})</span>
                </h3>
              </div>

              {waitingInSelectedArea.length === 0 ? (
                <div className="p-8 text-center text-slate-500 font-bold bg-slate-50 rounded-2xl">
                  🎉 Không còn bệnh nhân nào đang chờ khu khám này.
                </div>
              ) : (
                <div className="space-y-3">
                  {waitingInSelectedArea.map((t, idx) => (
                    <div
                      key={t.id}
                      className="p-4 rounded-2xl bg-slate-50 border-2 border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 hover:bg-blue-50/50 transition"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-9 h-9 bg-blue-600 text-white rounded-xl font-black flex items-center justify-center text-sm">
                          #{idx + 1}
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xl font-black text-blue-800">{t.ticketNumber}</span>
                            <span className="font-extrabold text-slate-900 text-base">{t.patientName}</span>
                            {t.priority && (
                              <span className="bg-red-100 text-red-700 text-xs font-black px-2 py-0.5 rounded">
                                ⭐ Ưu tiên (70+)
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-600 font-bold">
                            Giờ hẹn: {t.expectedTime} • SĐT: {t.phone}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                        <button
                          onClick={() => handleUpdateStatus(t.id, 'calling')}
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs"
                        >
                          Gọi Người Này
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(t.id, 'skipped')}
                          className="px-3 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-xl text-xs"
                        >
                          Bỏ Qua
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PATIENTS LIST & STATUS UPDATER */}
      {activeTab === 'patients' && (
        <div className="bg-white rounded-3xl p-6 shadow-xl border-2 border-slate-200 space-y-6 animate-in fade-in">
          {/* Filters Bar */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <div className="relative w-full md:w-72">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Tìm họ tên, số điện thoại, mã..."
                className="w-full pl-10 pr-4 py-2.5 bg-white border rounded-xl font-bold text-sm text-slate-900"
              />
              <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <select
                value={filterDepartment}
                onChange={(e) => setFilterDepartment(e.target.value)}
                className="px-3 py-2.5 bg-white border rounded-xl font-bold text-sm text-slate-900"
              >
                <option value="all">Tất cả chuyên khoa</option>
                {DEPARTMENTS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-3 py-2.5 bg-white border rounded-xl font-bold text-sm text-slate-900"
              >
                <option value="all">Tất cả trạng thái</option>
                <option value="waiting">⏳ Đang chờ khám</option>
                <option value="calling">📢 Đang gọi vào</option>
                <option value="in_progress">🩺 Đang khám</option>
                <option value="completed">✅ Đã khám xong</option>
                <option value="skipped">⏭️ Bỏ qua</option>
              </select>

              <button
                onClick={fetchTicketsAndDoctors}
                className="p-2.5 bg-blue-100 text-blue-700 hover:bg-blue-200 rounded-xl"
                title="Tải lại dữ liệu"
              >
                <RefreshCw className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Patient Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-700 font-black text-xs uppercase border-b">
                  <th className="p-3">Số Thứ Tự</th>
                  <th className="p-3">Họ Và Tên</th>
                  <th className="p-3">Khoa / Khu Khám</th>
                  <th className="p-3">Giờ Dự Kiến</th>
                  <th className="p-3">SĐT & Địa Chỉ</th>
                  <th className="p-3">Trạng Thái</th>
                  <th className="p-3 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y text-slate-900 font-bold text-sm">
                {filteredTickets.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-500">
                      Không tìm thấy bệnh nhân nào.
                    </td>
                  </tr>
                ) : (
                  filteredTickets.map((t) => (
                    <tr key={t.id} className="hover:bg-blue-50/50 transition">
                      <td className="p-3">
                        <span className="text-xl font-black text-blue-700">{t.ticketNumber}</span>
                        {t.priority && (
                          <span className="block text-[10px] text-red-600 font-black">⭐ Ưu tiên</span>
                        )}
                      </td>
                      <td className="p-3">
                        <p className="font-extrabold text-base text-slate-900">{t.patientName}</p>
                        <p className="text-xs text-slate-500 font-medium">Sinh năm: {t.birthYear || '---'}</p>
                      </td>
                      <td className="p-3">
                        <p className="font-bold text-slate-800">{t.departmentName}</p>
                        <p className="text-xs text-slate-500 font-medium">{t.areaName}</p>
                      </td>
                      <td className="p-3">
                        <span className="text-red-600 font-black">{t.expectedTime}</span>
                        <span className="block text-xs text-slate-500 font-medium">{t.appointmentSession}</span>
                      </td>
                      <td className="p-3">
                        <p>{t.phone}</p>
                        <p className="text-xs text-slate-500 font-medium truncate max-w-[160px]">
                          {t.address}
                        </p>
                      </td>
                      <td className="p-3">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-black uppercase ${
                            t.status === 'calling'
                              ? 'bg-red-600 text-white animate-pulse'
                              : t.status === 'in_progress'
                              ? 'bg-blue-600 text-white'
                              : t.status === 'completed'
                              ? 'bg-slate-200 text-slate-700'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {t.status === 'calling'
                            ? '📢 Đang gọi'
                            : t.status === 'in_progress'
                            ? '🩺 Đang khám'
                            : t.status === 'completed'
                            ? '✅ Đã xong'
                            : '⏳ Chờ khám'}
                        </span>
                      </td>
                      <td className="p-3 text-right space-x-1">
                        <button
                          onClick={() => handleUpdateStatus(t.id, 'completed')}
                          className="px-2.5 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold"
                          title="Hoàn thành khám"
                        >
                          Xong
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(t.id, 'calling')}
                          className="px-2.5 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-bold"
                          title="Gọi lại"
                        >
                          Gọi
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: EXAM AREAS STATUS */}
      {activeTab === 'areas' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in">
          {EXAM_AREAS.map((area) => {
            const waitingCount = tickets.filter(
              (t) => t.departmentId === area.departmentId && t.status === 'waiting'
            ).length;
            const callingTicket = tickets.find(
              (t) => t.departmentId === area.departmentId && t.status === 'calling'
            );
            const deptDoctors = doctors.filter(
              (d) => d.departmentId === area.departmentId && d.isOnDuty
            );

            return (
              <div
                key={area.id}
                className="bg-white rounded-3xl p-6 shadow-xl border-4 border-slate-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between border-b pb-3 mb-3">
                    <span className="text-xs font-black uppercase text-blue-600">TRẠM Y TẾ SÓC SƠN</span>
                    <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-black">
                      🟢 Đang mở cửa
                    </span>
                  </div>

                  <h3 className="text-xl font-black text-slate-900">{area.name}</h3>

                  <div className="mt-2 text-xs font-bold text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                    <span className="text-slate-500 block mb-1">👨‍⚕️ Bác sĩ / Y sĩ đang trực:</span>
                    {deptDoctors.length > 0 ? (
                      <div className="space-y-1">
                        {deptDoctors.map((doc) => (
                          <div key={doc.id} className="font-extrabold text-blue-900">
                            • {doc.role}: {doc.name}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <span className="text-amber-700 italic">Chưa phân công bác sĩ trực ca</span>
                    )}
                  </div>

                  <div className="my-4 bg-slate-50 p-4 rounded-2xl border text-center">
                    <span className="text-xs font-extrabold text-slate-500 uppercase block">ĐANG GỌI SỐ</span>
                    {callingTicket ? (
                      <span className="text-4xl font-black text-red-600">{callingTicket.ticketNumber}</span>
                    ) : (
                      <span className="text-lg font-bold text-slate-400">Chưa có số nào</span>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-sm font-bold text-slate-700">
                    <span>Số người đang chờ:</span>
                    <span className="text-blue-700 font-black text-base">{waitingCount} bệnh nhân</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setSelectedArea(area);
                    setActiveTab('calling');
                  }}
                  className="mt-6 w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-xl text-center shadow"
                >
                  Điều Hành Khu Này ➔
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 4: STATISTICS & ANALYTICS */}
      {activeTab === 'stats' && (
        <div className="space-y-6 animate-in fade-in">
          {/* Top Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-6 rounded-3xl shadow-xl border-4 border-blue-400 text-center">
              <span className="text-xs font-black uppercase text-blue-600">TỔNG KHÁM HÔM NAY</span>
              <p className="text-5xl font-black text-blue-900 mt-2">{tickets.length}</p>
            </div>
            <div className="bg-white p-6 rounded-3xl shadow-xl border-4 border-amber-400 text-center">
              <span className="text-xs font-black uppercase text-amber-600">ĐANG CHỜ KHÁM</span>
              <p className="text-5xl font-black text-amber-600 mt-2">
                {tickets.filter((t) => t.status === 'waiting').length}
              </p>
            </div>
            <div className="bg-white p-6 rounded-3xl shadow-xl border-4 border-emerald-400 text-center">
              <span className="text-xs font-black uppercase text-emerald-600">ĐÃ KHÁM XONG</span>
              <p className="text-5xl font-black text-emerald-600 mt-2">
                {tickets.filter((t) => t.status === 'completed').length}
              </p>
            </div>
            <div className="bg-white p-6 rounded-3xl shadow-xl border-4 border-rose-400 text-center">
              <span className="text-xs font-black uppercase text-rose-600">ƯU TIÊN CAO TUỔI</span>
              <p className="text-5xl font-black text-rose-600 mt-2">
                {tickets.filter((t) => t.priority).length}
              </p>
            </div>
          </div>

          {/* Department Breakdown Charts */}
          <div className="bg-white rounded-3xl p-6 shadow-xl border-2 border-slate-200">
            <h3 className="text-2xl font-black text-slate-900 mb-6">
              📊 THỐNG KÊ LƯỢT ĐĂNG KÝ THEO KHOA BỆNH
            </h3>

            <div className="space-y-4">
              {DEPARTMENTS.map((dept) => {
                const count = tickets.filter((t) => t.departmentId === dept.id).length;
                const percent = tickets.length > 0 ? Math.round((count / tickets.length) * 100) : 0;

                return (
                  <div key={dept.id} className="space-y-1">
                    <div className="flex justify-between text-base font-bold text-slate-800">
                      <span>
                        {dept.emoji} {dept.name}
                      </span>
                      <span>
                        {count} lượt ({percent}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 h-4 rounded-full overflow-hidden">
                      <div
                        className="bg-blue-600 h-full rounded-full transition-all duration-500"
                        style={{ width: `${percent}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Add Walk-in Patient Modal */}
      {isAddPatientOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border-4 border-blue-500 relative">
            <h3 className="text-2xl font-black text-slate-900 mb-4">THÊM BỆNH NHÂN TẠI QUẦY</h3>
            <form onSubmit={handleAddWalkinPatient} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">Họ và Tên Bệnh Nhân</label>
                <input
                  type="text"
                  value={newPatientName}
                  onChange={(e) => setNewPatientName(e.target.value)}
                  placeholder="Ví dụ: LÊ VĂN BÌNH"
                  className="w-full p-3 border rounded-xl font-bold"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">Số Điện Thoại</label>
                <input
                  type="tel"
                  value={newPatientPhone}
                  onChange={(e) => setNewPatientPhone(e.target.value)}
                  placeholder="0912..."
                  className="w-full p-3 border rounded-xl font-bold"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">Chọn Chuyên Khoa</label>
                <select
                  value={newPatientDept}
                  onChange={(e) => setNewPatientDept(e.target.value as DepartmentId)}
                  className="w-full p-3 border rounded-xl font-bold"
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.emoji} {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddPatientOpen(false)}
                  className="px-4 py-2.5 bg-slate-200 text-slate-800 font-bold rounded-xl"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-blue-600 text-white font-bold rounded-xl shadow"
                >
                  Thêm Bệnh Nhân
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

