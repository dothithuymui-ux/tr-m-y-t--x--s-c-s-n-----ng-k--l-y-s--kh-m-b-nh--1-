import React, { useState, useEffect } from 'react';
import { Doctor, DepartmentId, StaffRole } from '../types';
import { DEPARTMENTS, SPECIALTY_LIST } from '../data/mockData';
import {
  UserPlus,
  UserCheck,
  UserX,
  Edit2,
  Trash2,
  Search,
  CheckCircle,
  XCircle,
  Building2,
  Phone,
  ShieldCheck,
  RefreshCw,
  PlusCircle,
  AlertCircle,
  Stethoscope,
  Info,
  Award,
  Lock,
} from 'lucide-react';

interface AdminDashboardProps {
  onBackToCitizen?: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onBackToCitizen }) => {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterDept, setFilterDept] = useState<string>('all');
  const [filterDuty, setFilterDuty] = useState<string>('all');
  const [filterSpecialty, setFilterSpecialty] = useState<string>('all');

  // Modal State for Add / Edit Doctor
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);

  // Form Fields
  const [formName, setFormName] = useState<string>('');
  const [formRole, setFormRole] = useState<StaffRole>('Bác sĩ');
  const [formDept, setFormDept] = useState<DepartmentId>('general');
  const [formSpecialtyType, setFormSpecialtyType] = useState<string>('');
  const [formPhone, setFormPhone] = useState<string>('');
  const [formIsOnDuty, setFormIsOnDuty] = useState<boolean>(true);
  const [formNotes, setFormNotes] = useState<string>('');
  const [formError, setFormError] = useState<string>('');

  // Fetch doctors from backend API
  const fetchDoctors = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/doctors');
      if (res.ok) {
        const data = await res.json();
        setDoctors(data);
      }
      setIsLoading(false);
    } catch (err) {
      console.error('Error fetching doctors:', err);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  // Open modal for general doctor / nurse
  const handleOpenAddModal = () => {
    setEditingDoctor(null);
    setFormName('');
    setFormRole('Bác sĩ');
    setFormDept('general');
    setFormSpecialtyType('');
    setFormPhone('');
    setFormIsOnDuty(true);
    setFormNotes('');
    setFormError('');
    setIsModalOpen(true);
  };

  // Open modal specifically for Specialist Doctor
  const handleOpenAddSpecialistModal = () => {
    setEditingDoctor(null);
    setFormName('');
    setFormRole('Bác sĩ Chuyên khoa');
    setFormDept('specialty');
    setFormSpecialtyType('Tai Mũi Họng');
    setFormPhone('');
    setFormIsOnDuty(true);
    setFormNotes('');
    setFormError('');
    setIsModalOpen(true);
  };

  // Open modal to edit existing doctor
  const handleOpenEditModal = (doc: Doctor) => {
    setEditingDoctor(doc);
    setFormName(doc.name);
    setFormRole(doc.role);
    setFormDept(doc.departmentId);
    setFormSpecialtyType(doc.specialtyType || '');
    setFormPhone(doc.phone || '');
    setFormIsOnDuty(doc.isOnDuty);
    setFormNotes(doc.notes || '');
    setFormError('');
    setIsModalOpen(true);
  };

  // Submit Add / Edit
  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      setFormError('Vui lòng nhập Họ tên Bác sĩ / Y sĩ.');
      return;
    }

    try {
      if (editingDoctor) {
        // Update
        const res = await fetch(`/api/doctors/${editingDoctor.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: formName,
            role: formRole,
            departmentId: formDept,
            specialtyType: formSpecialtyType,
            phone: formPhone,
            isOnDuty: formIsOnDuty,
            notes: formNotes,
          }),
        });
        if (res.ok) {
          setIsModalOpen(false);
          fetchDoctors();
        }
      } else {
        // Create
        const res = await fetch('/api/doctors', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: formName,
            role: formRole,
            departmentId: formDept,
            specialtyType: formSpecialtyType,
            phone: formPhone,
            isOnDuty: formIsOnDuty,
            notes: formNotes,
          }),
        });
        if (res.ok) {
          setIsModalOpen(false);
          fetchDoctors();
        }
      }
    } catch (err) {
      setFormError('Lỗi kết nối máy chủ khi lưu.');
    }
  };

  // Toggle Doctor Duty Status
  const handleToggleDuty = async (doc: Doctor) => {
    try {
      await fetch(`/api/doctors/${doc.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isOnDuty: !doc.isOnDuty }),
      });
      fetchDoctors();
    } catch (err) {
      console.error(err);
    }
  };

  // Delete Doctor
  const handleDeleteDoctor = async (docId: string, docName: string) => {
    if (confirm(`Bạn có chắc chắn muốn xóa Bác sĩ/Y sĩ "${docName}" khỏi danh sách của Trạm Y tế?`)) {
      try {
        await fetch(`/api/doctors/${docId}`, { method: 'DELETE' });
        fetchDoctors();
      } catch (err) {
        alert('Không thể xóa bác sĩ.');
      }
    }
  };

  // Filtered Doctors
  const filteredDoctors = doctors.filter((doc) => {
    const matchSearch =
      doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (doc.phone && doc.phone.includes(searchTerm)) ||
      doc.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (doc.specialtyType && doc.specialtyType.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchDept = filterDept === 'all' || doc.departmentId === filterDept;
    const matchSpecialty = filterSpecialty === 'all' || doc.specialtyType === filterSpecialty;
    const matchDuty =
      filterDuty === 'all' ||
      (filterDuty === 'onduty' && doc.isOnDuty) ||
      (filterDuty === 'offduty' && !doc.isOnDuty);

    return matchSearch && matchDept && matchSpecialty && matchDuty;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6 animate-in fade-in">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-2xl border-4 border-purple-400 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-purple-400 text-purple-950 font-black text-xs sm:text-sm rounded-full mb-2">
            ⚙️ MÀN HÌNH QUẢN TRỊ VIÊN (ADMIN) TRẠM Y TẾ
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-yellow-300 drop-shadow">
            QUẢN LÝ DANH SÁCH BÁC SĨ & Y SĨ
          </h2>
          <p className="text-purple-100 font-bold text-base sm:text-lg mt-1">
            Cập nhật danh sách y bác sĩ đang làm việc, phân công chuyên khoa & ca trực tại trạm
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
          <button
            onClick={handleOpenAddSpecialistModal}
            className="w-full sm:w-auto px-5 py-3.5 bg-amber-400 hover:bg-amber-300 text-amber-950 font-black text-base rounded-2xl shadow-xl border-2 border-amber-500 flex items-center justify-center gap-2 transition transform hover:scale-105"
          >
            <Award className="w-6 h-6 text-amber-950" />
            <span>+ THÊM BÁC SĨ CHUYÊN KHOA</span>
          </button>
          <button
            onClick={handleOpenAddModal}
            className="w-full sm:w-auto px-5 py-3.5 bg-purple-600 hover:bg-purple-700 text-white font-black text-base rounded-2xl shadow-xl border-2 border-purple-400 flex items-center justify-center gap-2 transition transform hover:scale-105"
          >
            <UserPlus className="w-6 h-6 text-white" />
            <span>+ THÊM BÁC SĨ CHUNG</span>
          </button>
          {onBackToCitizen && (
            <button
              onClick={onBackToCitizen}
              className="w-full sm:w-auto px-4 py-3.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm rounded-2xl shadow-xl border-2 border-slate-600 flex items-center justify-center gap-2 transition"
              title="Đăng xuất khỏi trang quản trị"
            >
              <Lock className="w-5 h-5 text-amber-400" />
              <span>Khóa Màn Hình</span>
            </button>
          )}
        </div>
      </div>

      {/* Overview Cards by Department */}
      <div className="bg-white rounded-3xl p-6 shadow-xl border-2 border-slate-200">
        <h3 className="text-xl font-black text-slate-900 mb-4 flex items-center gap-2">
          <Stethoscope className="w-6 h-6 text-purple-600" />
          <span>PHÂN CÔNG BÁC SĨ THEO KHOA KHÁM BỆNH ({doctors.length} Nhân sự)</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {DEPARTMENTS.map((dept) => {
            const deptDocs = doctors.filter((d) => d.departmentId === dept.id);
            const activeDocs = deptDocs.filter((d) => d.isOnDuty);

            return (
              <div
                key={dept.id}
                onClick={() => setFilterDept(dept.id)}
                className={`p-4 rounded-2xl border-2 text-left cursor-pointer transition ${
                  filterDept === dept.id
                    ? 'bg-purple-50 border-purple-600 ring-2 ring-purple-300'
                    : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div className="text-2xl mb-1">{dept.emoji}</div>
                <h4 className="font-extrabold text-slate-900 text-sm leading-tight">{dept.name}</h4>
                <div className="mt-2 text-xs font-bold flex items-center justify-between text-slate-600">
                  <span>Có mặt:</span>
                  <span className="font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                    {activeDocs.length}/{deptDocs.length}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filter and Search Toolbar */}
      <div className="bg-white rounded-3xl p-6 shadow-xl border-2 border-slate-200 space-y-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
          <div className="relative w-full md:w-80">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tìm tên bác sĩ, số điện thoại, chuyên khoa..."
              className="w-full pl-10 pr-4 py-3 bg-white border-2 border-slate-300 rounded-xl font-bold text-sm text-slate-900 focus:border-purple-600"
            />
            <Search className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {/* Filter Dept */}
            <select
              value={filterDept}
              onChange={(e) => setFilterDept(e.target.value)}
              className="px-4 py-3 bg-white border-2 border-slate-300 rounded-xl font-bold text-sm text-slate-900"
            >
              <option value="all">Tất cả khoa khám</option>
              {DEPARTMENTS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.emoji} {d.name}
                </option>
              ))}
            </select>

            {/* Filter Sub-Specialty */}
            <select
              value={filterSpecialty}
              onChange={(e) => setFilterSpecialty(e.target.value)}
              className="px-4 py-3 bg-white border-2 border-slate-300 rounded-xl font-bold text-sm text-slate-900"
            >
              <option value="all">Tất cả loại chuyên khoa</option>
              {SPECIALTY_LIST.map((spec) => (
                <option key={spec} value={spec}>
                  🩺 {spec}
                </option>
              ))}
            </select>

            {/* Filter Duty */}
            <select
              value={filterDuty}
              onChange={(e) => setFilterDuty(e.target.value)}
              className="px-4 py-3 bg-white border-2 border-slate-300 rounded-xl font-bold text-sm text-slate-900"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="onduty">🟢 Đang trực tại trạm</option>
              <option value="offduty">⚪ Tạm vắng / Nghỉ ca</option>
            </select>

            <button
              onClick={fetchDoctors}
              className="p-3 bg-purple-100 text-purple-800 hover:bg-purple-200 rounded-xl font-bold transition"
              title="Tải lại danh sách"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Doctors Table / Cards */}
        {isLoading ? (
          <div className="p-12 text-center text-slate-500 font-bold">
            <div className="w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            <span>Đang tải danh sách Bác sĩ & Y sĩ...</span>
          </div>
        ) : filteredDoctors.length === 0 ? (
          <div className="p-12 text-center bg-slate-50 rounded-2xl border-2 border-dashed border-slate-300 space-y-3">
            <Info className="w-12 h-12 text-purple-600 mx-auto" />
            <h4 className="text-xl font-black text-slate-800">Chưa có thông tin Bác sĩ / Y sĩ nào trong bộ lọc</h4>
            <p className="text-slate-600 font-medium">
              Người quản trị có thể bấm nút "+ THÊM BÁC SĨ CHUYÊN KHOA" hoặc "+ THÊM BÁC SĨ CHUNG" để bổ sung nhân sự.
            </p>
            <div className="flex items-center justify-center gap-3 mt-2">
              <button
                onClick={handleOpenAddSpecialistModal}
                className="px-5 py-2.5 bg-amber-500 text-slate-950 font-bold rounded-xl shadow inline-flex items-center gap-2"
              >
                <Award className="w-5 h-5" />
                <span>Thêm Bác Sĩ Chuyên Khoa</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDoctors.map((doc) => {
              const deptObj = DEPARTMENTS.find((d) => d.id === doc.departmentId);

              return (
                <div
                  key={doc.id}
                  className={`p-5 rounded-3xl border-3 shadow-md transition flex flex-col justify-between ${
                    doc.isOnDuty ? 'bg-white border-emerald-300 ring-1 ring-emerald-200' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div>
                    {/* Top status bar */}
                    <div className="flex items-center justify-between border-b pb-3 mb-3">
                      <span className={`px-2.5 py-1 rounded-lg text-xs font-black ${doc.role === 'Bác sĩ Chuyên khoa' ? 'bg-amber-100 text-amber-950 border border-amber-300' : 'bg-purple-100 text-purple-900'}`}>
                        {doc.role}
                      </span>

                      <button
                        onClick={() => handleToggleDuty(doc)}
                        className={`px-3 py-1 rounded-full text-xs font-extrabold flex items-center gap-1 transition ${
                          doc.isOnDuty
                            ? 'bg-emerald-500 text-white hover:bg-emerald-600'
                            : 'bg-slate-300 text-slate-700 hover:bg-slate-400'
                        }`}
                        title="Bấm để bật/tắt trạng thái có mặt"
                      >
                        {doc.isOnDuty ? (
                          <>
                            <UserCheck className="w-4 h-4" />
                            <span>Đang trực</span>
                          </>
                        ) : (
                          <>
                            <UserX className="w-4 h-4" />
                            <span>Vắng mặt</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Doctor Info */}
                    <div className="space-y-2">
                      <h4 className="text-xl font-black text-slate-900">
                        {doc.role.startsWith('Bác sĩ') ? 'BS.' : 'YS.'} {doc.name}
                      </h4>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <div className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-blue-50 text-blue-900 text-xs font-black border border-blue-200">
                          <span>{deptObj?.emoji} {deptObj?.name}</span>
                        </div>

                        {doc.specialtyType && (
                          <div className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-amber-100 text-amber-950 text-xs font-black border border-amber-300">
                            <span>🩺 {doc.specialtyType}</span>
                          </div>
                        )}
                      </div>

                      <p className="text-xs font-bold text-slate-600 flex items-center gap-1.5 mt-2">
                        <Phone className="w-4 h-4 text-slate-400" />
                        <span>SĐT: {doc.phone || 'Chưa cập nhật'}</span>
                      </p>

                      {doc.notes && (
                        <p className="text-xs text-slate-500 font-medium italic bg-slate-100 p-2 rounded-xl mt-1">
                          📝 {doc.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-5 pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
                    <button
                      onClick={() => handleOpenEditModal(doc)}
                      className="px-3 py-1.5 bg-blue-100 hover:bg-blue-200 text-blue-800 font-bold rounded-xl text-xs flex items-center gap-1"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Sửa</span>
                    </button>
                    <button
                      onClick={() => handleDeleteDoctor(doc.id, doc.name)}
                      className="px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 font-bold rounded-xl text-xs flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Xóa</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add / Edit Doctor Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border-4 border-purple-500 relative animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <h3 className="text-2xl font-black text-slate-900 mb-2">
              {editingDoctor ? 'CẬP NHẬT BÁC SĨ / Y SĨ' : formRole === 'Bác sĩ Chuyên khoa' ? 'THÊM BÁC SĨ CHUYÊN KHOA' : 'THÊM BÁC SĨ / Y SĨ MỚI'}
            </h3>
            <p className="text-sm font-bold text-slate-600 mb-6">
              Nhập thông tin nhân sự y tế đang công tác tại Trạm Y tế Xã Sóc Sơn
            </p>

            {formError && (
              <div className="bg-red-100 border border-red-400 text-red-700 p-3 rounded-xl font-bold text-sm mb-4">
                ⚠️ {formError}
              </div>
            )}

            <form onSubmit={handleSubmitForm} className="space-y-4">
              {/* Full Name */}
              <div>
                <label className="block text-sm font-extrabold text-slate-900 mb-1">
                  Họ và Tên Bác sĩ / Y sĩ <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Ví dụ: Nguyễn Văn Minh"
                  className="w-full p-3 border-2 border-slate-300 rounded-xl font-bold text-slate-900 focus:border-purple-600"
                  required
                />
              </div>

              {/* Role */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-extrabold text-slate-900 mb-1">Chức Danh</label>
                  <select
                    value={formRole}
                    onChange={(e) => {
                      const newRole = e.target.value as StaffRole;
                      setFormRole(newRole);
                      if (newRole === 'Bác sĩ Chuyên khoa') {
                        setFormDept('specialty');
                        if (!formSpecialtyType) setFormSpecialtyType('Tai Mũi Họng');
                      }
                    }}
                    className="w-full p-3 border-2 border-slate-300 rounded-xl font-bold text-slate-900 focus:border-purple-600"
                  >
                    <option value="Bác sĩ Chuyên khoa">👨‍⚕️ Bác sĩ Chuyên khoa</option>
                    <option value="Bác sĩ">👨‍⚕️ Bác sĩ Tổng quát</option>
                    <option value="Y sĩ">🩺 Y sĩ</option>
                    <option value="Điều dưỡng">💉 Điều dưỡng</option>
                    <option value="Dược sĩ">💊 Dược sĩ</option>
                  </select>
                </div>

                {/* Assigned Department */}
                <div>
                  <label className="block text-sm font-extrabold text-slate-900 mb-1">Khoa Phụ Trách</label>
                  <select
                    value={formDept}
                    onChange={(e) => setFormDept(e.target.value as DepartmentId)}
                    className="w-full p-3 border-2 border-slate-300 rounded-xl font-bold text-slate-900 focus:border-purple-600"
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.emoji} {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Specialty Sub-Type if Doctor is Specialist or Dept is Specialty */}
              {(formRole === 'Bác sĩ Chuyên khoa' || formDept === 'specialty') && (
                <div className="bg-amber-50 p-4 rounded-2xl border-2 border-amber-300 space-y-2 animate-in fade-in">
                  <label className="block text-sm font-black text-amber-950 flex items-center gap-2">
                    <Award className="w-5 h-5 text-amber-600" />
                    <span>Loại Chuyên Khoa Cụ Thể <span className="text-red-600">*</span></span>
                  </label>
                  <select
                    value={formSpecialtyType}
                    onChange={(e) => setFormSpecialtyType(e.target.value)}
                    className="w-full p-3 border-2 border-amber-400 rounded-xl font-bold text-amber-950 bg-white focus:ring-2 focus:ring-amber-500"
                  >
                    <option value="">-- Chọn chuyên khoa (Mắt, Tai Mũi Họng, YHCT...) --</option>
                    {SPECIALTY_LIST.map((spec) => (
                      <option key={spec} value={spec}>
                        🩺 {spec}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs font-bold text-amber-800">
                    💡 Chọn loại chuyên khoa để hiển thị trên thẻ bác sĩ và phân lịch khám cho người dân.
                  </p>
                </div>
              )}

              {/* Phone & Status */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-extrabold text-slate-900 mb-1">Số Điện Thoại</label>
                  <input
                    type="tel"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="0912..."
                    className="w-full p-3 border-2 border-slate-300 rounded-xl font-bold text-slate-900 focus:border-purple-600"
                  />
                </div>

                <div>
                  <label className="block text-sm font-extrabold text-slate-900 mb-1">Trạng Thái Trực</label>
                  <button
                    type="button"
                    onClick={() => setFormIsOnDuty(!formIsOnDuty)}
                    className={`w-full p-3 rounded-xl font-black text-sm border-2 transition flex items-center justify-center gap-2 ${
                      formIsOnDuty
                        ? 'bg-emerald-600 text-white border-emerald-700'
                        : 'bg-slate-200 text-slate-700 border-slate-300'
                    }`}
                  >
                    {formIsOnDuty ? '🟢 Đang Có Mặt' : '⚪ Vắng Mặt'}
                  </button>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-extrabold text-slate-900 mb-1">Ghi Chú Ca Trực / Chuyên Môn</label>
                <input
                  type="text"
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Ví dụ: Khám các ca sáng từ 07:30..."
                  className="w-full p-3 border-2 border-slate-300 rounded-xl font-bold text-slate-900 focus:border-purple-600"
                />
              </div>

              {/* Submit / Cancel buttons */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-800 font-extrabold rounded-xl"
                >
                  Hủy Thao Tác
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-black rounded-xl shadow-lg"
                >
                  {editingDoctor ? 'Lưu Cập Nhật' : 'Lưu Bác Sĩ Mới'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
