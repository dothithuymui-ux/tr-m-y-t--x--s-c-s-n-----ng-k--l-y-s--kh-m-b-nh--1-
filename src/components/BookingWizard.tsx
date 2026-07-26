import React, { useState } from 'react';
import { DEPARTMENTS, SPECIALTY_LIST } from '../data/mockData';
import { Department, QueueTicket } from '../types';
import {
  ArrowLeft,
  Calendar,
  Clock,
  QrCode,
  User,
  Phone,
  CheckCircle2,
  Sparkles,
  Volume2,
  ChevronRight,
  ShieldAlert,
  Stethoscope,
} from 'lucide-react';
import { speakVietnamese } from '../utils/speech';
import { CCCDScannerModal } from './CCCDScannerModal';

interface BookingWizardProps {
  onTicketCreated: (ticket: QueueTicket) => void;
  onCancel: () => void;
  isAudioGuideActive?: boolean;
}

export const BookingWizard: React.FC<BookingWizardProps> = ({
  onTicketCreated,
  onCancel,
  isAudioGuideActive,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedDept, setSelectedDept] = useState<Department | null>(null);
  const [selectedSpecialtyType, setSelectedSpecialtyType] = useState<string>('');
  const [showSpecialtySelector, setShowSpecialtySelector] = useState<boolean>(false);

  // Form Fields
  const todayStr = new Date().toISOString().split('T')[0];
  const tomorrowStr = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  const [appointmentDate, setAppointmentDate] = useState<string>(todayStr);
  const [appointmentSession, setAppointmentSession] = useState<
    'Sáng (07:30 - 11:30)' | 'Chiều (13:30 - 17:00)'
  >('Sáng (07:30 - 11:30)');

  const [patientName, setPatientName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [cccd, setCccd] = useState<string>('');
  const [birthYear, setBirthYear] = useState<string>('1960');
  const [gender, setGender] = useState<'Nam' | 'Nữ' | 'Khác'>('Nam');
  const [address, setAddress] = useState<string>('Thôn Dược Hạ, Xã Sóc Sơn, Huyện Sóc Sơn');
  const [symptoms, setSymptoms] = useState<string>('');

  const [isScannerOpen, setIsScannerOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  // Handle department select
  const handleSelectDept = (dept: Department) => {
    setSelectedDept(dept);
    if (dept.id === 'specialty') {
      setShowSpecialtySelector(true);
      if (isAudioGuideActive) {
        speakVietnamese('Quý khách chọn Khám Chuyên Khoa. Vui lòng chọn loại chuyên khoa cần khám bên dưới.');
      }
    } else {
      setSelectedSpecialtyType('');
      setShowSpecialtySelector(false);
      if (isAudioGuideActive) {
        speakVietnamese(`Quý khách chọn ${dept.name}. ${dept.voiceGuide}. Bấm tiếp tục để chọn ngày khám.`);
      }
      setStep(2);
    }
  };

  const handlePickSpecialtyType = (type: string) => {
    setSelectedSpecialtyType(type);
    setShowSpecialtySelector(false);
    if (isAudioGuideActive) {
      speakVietnamese(`Quý khách đã chọn khám chuyên khoa ${type}. Bấm tiếp tục để chọn ngày khám.`);
    }
    setStep(2);
  };

  // Handle CCCD scanned card
  const handleCCCDScanned = (card: {
    name: string;
    cccd: string;
    phone: string;
    birthYear: string;
    gender: 'Nam' | 'Nữ' | 'Khác';
    address: string;
  }) => {
    setPatientName(card.name);
    setCccd(card.cccd);
    setPhone(card.phone);
    setBirthYear(card.birthYear);
    setGender(card.gender);
    setAddress(card.address);
  };

  // Submit Registration
  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDept) return;

    if (!patientName.trim()) {
      setErrorMsg('Vui lòng nhập Họ và tên người khám.');
      if (isAudioGuideActive) speakVietnamese('Vui lòng nhập Họ và tên người khám.');
      return;
    }

    if (!phone.trim()) {
      setErrorMsg('Vui lòng nhập số điện thoại để nhận thông báo.');
      if (isAudioGuideActive) speakVietnamese('Vui lòng nhập số điện thoại.');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          departmentId: selectedDept.id,
          specialtyType: selectedSpecialtyType,
          patientName,
          phone,
          cccd,
          birthYear,
          gender,
          address,
          symptoms: symptoms || (selectedSpecialtyType ? `Khám chuyên khoa ${selectedSpecialtyType}` : selectedDept.description),
          appointmentDate,
          appointmentSession,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Đã có lỗi xảy ra.');
      }

      const newTicket: QueueTicket = await res.json();
      setIsLoading(false);
      onTicketCreated(newTicket);
    } catch (err: any) {
      setIsLoading(false);
      setErrorMsg(err.message || 'Không thể kết nối máy chủ.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* Step Indicator Banner */}
      <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-md border-2 border-slate-200 mb-6">
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={() => {
              if (step > 1) setStep((step - 1) as any);
              else onCancel();
            }}
            className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold text-sm sm:text-base transition"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Quay Lại</span>
          </button>

          <div className="flex items-center gap-2 sm:gap-4">
            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full font-black text-sm sm:text-base ${
                step === 1 ? 'bg-blue-600 text-white ring-2 ring-blue-300' : 'bg-slate-100 text-slate-500'
              }`}
            >
              <span>1</span>
              <span className="hidden sm:inline">Bệnh Cần Khám</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full font-black text-sm sm:text-base ${
                step === 2 ? 'bg-blue-600 text-white ring-2 ring-blue-300' : 'bg-slate-100 text-slate-500'
              }`}
            >
              <span>2</span>
              <span className="hidden sm:inline">Ngày & Ca Khám</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full font-black text-sm sm:text-base ${
                step === 3 ? 'bg-blue-600 text-white ring-2 ring-blue-300' : 'bg-slate-100 text-slate-500'
              }`}
            >
              <span>3</span>
              <span className="hidden sm:inline">Thông Tin Người Dân</span>
            </div>
          </div>
        </div>
      </div>

      {/* STEP 1: SELECT DEPARTMENT / SYMPTOM */}
      {step === 1 && (
        <div className="animate-in fade-in slide-in-from-bottom-4">
          <div className="text-center mb-6 bg-blue-50 p-6 rounded-3xl border-2 border-blue-200">
            <h2 className="text-3xl sm:text-4xl font-black text-blue-950">
              BƯỚC 1: BẠN CẦN KHÁM BỆNH GÌ?
            </h2>
            <p className="text-blue-800 font-bold text-lg sm:text-xl mt-2">
              👉 Hãy chạm trực tiếp vào hình ảnh loại bệnh bạn muốn khám
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            {DEPARTMENTS.map((dept) => (
              <button
                key={dept.id}
                onClick={() => handleSelectDept(dept)}
                className={`p-6 rounded-3xl text-left transition transform hover:scale-[1.02] active:scale-[0.98] border-4 shadow-lg flex items-start gap-5 ${dept.bgColor} ${dept.borderColor}`}
              >
                <div className="text-5xl sm:text-6xl p-4 bg-white rounded-2xl shadow border-2 border-slate-200 shrink-0">
                  {dept.emoji}
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl sm:text-3xl font-black text-slate-900 leading-snug">
                    {dept.name}
                  </h3>
                  <p className="text-slate-700 font-bold text-base sm:text-lg mt-1">
                    {dept.description}
                  </p>
                  <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 bg-white rounded-xl text-blue-900 font-extrabold text-sm border">
                    <span>📍 {dept.areaName}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Sub-Specialty Selector Modal / Drawer when Khám Chuyên Khoa is selected */}
          {showSpecialtySelector && (
            <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border-4 border-amber-500 animate-in fade-in zoom-in-95">
                <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-6">
                  <div className="flex items-center gap-3">
                    <span className="text-4xl">🩺</span>
                    <div>
                      <h3 className="text-2xl sm:text-3xl font-black text-slate-900">
                        CHỌN LOẠI CHUYÊN KHOA BẠN CẦN KHÁM
                      </h3>
                      <p className="text-amber-800 font-bold text-sm">
                        Quý khách đăng ký khám chuyên khoa vui lòng chọn loại chuyên khoa cụ thể:
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowSpecialtySelector(false)}
                    className="p-2 text-slate-400 hover:text-slate-700 text-xl font-bold"
                  >
                    ✕
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                  {SPECIALTY_LIST.map((spec) => (
                    <button
                      key={spec}
                      onClick={() => handlePickSpecialtyType(spec)}
                      className="p-4 rounded-2xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-300 hover:border-amber-500 text-amber-950 font-black text-lg text-left transition transform hover:scale-102 flex items-center gap-3 shadow-sm"
                    >
                      <span className="text-2xl">
                        {spec.includes('Mắt') ? '👁️' : spec.includes('Tai Mũi Họng') ? '👂' : spec.includes('Răng') ? '🦷' : spec.includes('Y Học Cổ Truyền') ? '🌿' : spec.includes('Xương Khớp') ? '🦴' : spec.includes('Da Liễu') ? '🧴' : '🩺'}
                      </span>
                      <span>{spec}</span>
                    </button>
                  ))}
                </div>

                <div className="text-center pt-2 border-t border-slate-200">
                  <button
                    onClick={() => setShowSpecialtySelector(false)}
                    className="px-6 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-800 font-extrabold rounded-xl text-sm"
                  >
                     Quay Lại Chọn Khoa Khác
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* STEP 2: SELECT DATE & SESSION */}
      {step === 2 && selectedDept && (
        <div className="animate-in fade-in slide-in-from-bottom-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border-4 border-blue-400 mb-6">
            <div className="flex items-center gap-4 border-b border-slate-200 pb-4 mb-6">
              <span className="text-5xl">{selectedDept.emoji}</span>
              <div>
                <span className="text-xs font-black uppercase text-blue-600 tracking-wider">Khoa đã chọn</span>
                <h3 className="text-2xl sm:text-3xl font-black text-slate-900">
                  {selectedDept.name} {selectedSpecialtyType ? `• ${selectedSpecialtyType}` : ''}
                </h3>
                <p className="text-slate-600 font-medium">{selectedDept.areaName}</p>
              </div>
            </div>

            <h3 className="text-2xl font-black text-slate-900 mb-4 flex items-center gap-2">
              <Calendar className="w-7 h-7 text-blue-600" />
              <span>BƯỚC 2: CHỌN NGÀY VÀ CA KHÁM</span>
            </h3>

            {/* Select Date Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <button
                type="button"
                onClick={() => setAppointmentDate(todayStr)}
                className={`p-5 rounded-2xl border-4 text-left font-black transition ${
                  appointmentDate === todayStr
                    ? 'bg-blue-600 text-white border-blue-700 shadow-lg ring-4 ring-blue-300'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-300'
                }`}
              >
                <div className="text-xs font-bold uppercase opacity-80">Khám Ngay Hôm Nay</div>
                <div className="text-2xl sm:text-3xl mt-1">
                  📅 HÔM NAY ({todayStr.split('-').reverse().join('/')})
                </div>
              </button>

              <button
                type="button"
                onClick={() => setAppointmentDate(tomorrowStr)}
                className={`p-5 rounded-2xl border-4 text-left font-black transition ${
                  appointmentDate === tomorrowStr
                    ? 'bg-blue-600 text-white border-blue-700 shadow-lg ring-4 ring-blue-300'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-300'
                }`}
              >
                <div className="text-xs font-bold uppercase opacity-80">Đặt Trước Cho Ngày Mai</div>
                <div className="text-2xl sm:text-3xl mt-1">
                  ☀️ NGÀY MAI ({tomorrowStr.split('-').reverse().join('/')})
                </div>
              </button>
            </div>

            {/* Select Session */}
            <h4 className="text-xl font-black text-slate-900 mb-3 flex items-center gap-2">
              <Clock className="w-6 h-6 text-emerald-600" />
              <span>CHỌN BUỔI KHÁM</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
              <button
                type="button"
                onClick={() => setAppointmentSession('Sáng (07:30 - 11:30)')}
                className={`p-5 rounded-2xl border-4 text-left font-black transition ${
                  appointmentSession.startsWith('Sáng')
                    ? 'bg-emerald-600 text-white border-emerald-700 shadow-lg ring-4 ring-emerald-300'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-300'
                }`}
              >
                <div className="text-2xl">🌅 CA SÁNG</div>
                <div className="text-base font-bold opacity-90 mt-1">Từ 07:30 đến 11:30</div>
              </button>

              <button
                type="button"
                onClick={() => setAppointmentSession('Chiều (13:30 - 17:00)')}
                className={`p-5 rounded-2xl border-4 text-left font-black transition ${
                  appointmentSession.startsWith('Chiều')
                    ? 'bg-amber-600 text-white border-amber-700 shadow-lg ring-4 ring-amber-300'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-300'
                }`}
              >
                <div className="text-2xl">🌤️ CA CHIỀU</div>
                <div className="text-base font-bold opacity-90 mt-1">Từ 13:30 đến 17:00</div>
              </button>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => {
                  if (isAudioGuideActive) {
                    speakVietnamese('BƯỚC 3: Quý khách nhập thông tin cá nhân hoặc chọn quét thẻ căn cước công dân.');
                  }
                  setStep(3);
                }}
                className="w-full sm:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white text-xl font-black rounded-2xl shadow-xl flex items-center justify-center gap-3"
              >
                <span>TIẾP TỤC BƯỚC 3</span>
                <ChevronRight className="w-7 h-7" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: CITIZEN IDENTIFICATION */}
      {step === 3 && selectedDept && (
        <div className="animate-in fade-in slide-in-from-bottom-4">
          <form onSubmit={handleSubmitBooking} className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border-4 border-blue-500">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mb-2">
              BƯỚC 3: THÔNG TIN NGƯỜI ĐĂNG KÝ KHÁM
            </h2>
            <p className="text-slate-600 font-bold text-base mb-6">
              Bạn có thể tự gõ tên hoặc bấm nút quét Căn cước công dân bên dưới
            </p>

            {errorMsg && (
              <div className="bg-red-100 border-2 border-red-500 text-red-800 font-extrabold p-4 rounded-2xl mb-6 flex items-center gap-3">
                <ShieldAlert className="w-7 h-7 text-red-600 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Quick CCCD Scan Button */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-5 rounded-2xl border-2 border-blue-300 mb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-blue-600 text-white rounded-2xl shadow">
                  <QrCode className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="text-lg font-black text-blue-950">Quét Thẻ Căn Cước Công Dân (CCCD)</h4>
                  <p className="text-sm text-slate-600 font-medium">Tự động điền Họ tên, Ngày sinh, CCCD chỉ trong 1 giây</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsScannerOpen(true)}
                className="w-full sm:w-auto px-6 py-3 bg-yellow-400 hover:bg-yellow-300 text-blue-950 font-black rounded-xl shadow-md border-2 border-yellow-500 shrink-0 flex items-center justify-center gap-2 text-base"
              >
                <span>📷 Bấm Quét Thẻ CCCD</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Full Name */}
              <div className="sm:col-span-2">
                <label className="block text-slate-900 font-extrabold text-lg mb-2">
                  1. Họ và Tên Người Khám <span className="text-red-600">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="Ví dụ: NGUYỄN VĂN AN"
                    className="w-full text-xl font-bold px-4 py-3.5 bg-slate-50 border-3 border-slate-300 rounded-2xl focus:border-blue-600 focus:bg-white text-slate-900 shadow-inner"
                    required
                  />
                  <User className="absolute right-4 top-4 w-6 h-6 text-slate-400" />
                </div>
              </div>

              {/* Phone Number */}
              <div>
                <label className="block text-slate-900 font-extrabold text-lg mb-2">
                  2. Số Điện Thoại Nhận Tin Nhắc <span className="text-red-600">*</span>
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Ví dụ: 0988123456"
                    className="w-full text-xl font-bold px-4 py-3.5 bg-slate-50 border-3 border-slate-300 rounded-2xl focus:border-blue-600 focus:bg-white text-slate-900 shadow-inner"
                    required
                  />
                  <Phone className="absolute right-4 top-4 w-6 h-6 text-slate-400" />
                </div>
              </div>

              {/* Birth Year / Priority Check */}
              <div>
                <label className="block text-slate-900 font-extrabold text-lg mb-2">
                  3. Năm Sinh (Năm 1954 trở về trước được ưu tiên)
                </label>
                <input
                  type="number"
                  value={birthYear}
                  onChange={(e) => setBirthYear(e.target.value)}
                  placeholder="Ví dụ: 1952"
                  className="w-full text-xl font-bold px-4 py-3.5 bg-slate-50 border-3 border-slate-300 rounded-2xl focus:border-blue-600 focus:bg-white text-slate-900 shadow-inner"
                />
              </div>

              {/* CCCD Number (Optional) */}
              <div>
                <label className="block text-slate-900 font-extrabold text-lg mb-2">
                  4. Số CCCD (Nếu có)
                </label>
                <input
                  type="text"
                  value={cccd}
                  onChange={(e) => setCccd(e.target.value)}
                  placeholder="12 số căn cước"
                  className="w-full text-xl font-bold px-4 py-3.5 bg-slate-50 border-3 border-slate-300 rounded-2xl focus:border-blue-600 focus:bg-white text-slate-900 shadow-inner"
                />
              </div>

              {/* Gender */}
              <div>
                <label className="block text-slate-900 font-extrabold text-lg mb-2">
                  5. Giới Tính
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setGender('Nam')}
                    className={`py-3.5 rounded-2xl font-black text-lg border-2 ${
                      gender === 'Nam'
                        ? 'bg-blue-600 text-white border-blue-700'
                        : 'bg-slate-100 text-slate-800 border-slate-300'
                    }`}
                  >
                    👨 Nam
                  </button>
                  <button
                    type="button"
                    onClick={() => setGender('Nữ')}
                    className={`py-3.5 rounded-2xl font-black text-lg border-2 ${
                      gender === 'Nữ'
                        ? 'bg-pink-600 text-white border-pink-700'
                        : 'bg-slate-100 text-slate-800 border-slate-300'
                    }`}
                  >
                    👩 Nữ
                  </button>
                </div>
              </div>

              {/* Address */}
              <div className="sm:col-span-2">
                <label className="block text-slate-900 font-extrabold text-lg mb-2">
                  6. Thôn / Thôn Xóm Đang Sinh Sống
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Thôn Dược Hạ, Sóc Sơn..."
                  className="w-full text-xl font-bold px-4 py-3.5 bg-slate-50 border-3 border-slate-300 rounded-2xl focus:border-blue-600 focus:bg-white text-slate-900 shadow-inner"
                />
              </div>

              {/* Symptoms notes */}
              <div className="sm:col-span-2">
                <label className="block text-slate-900 font-extrabold text-lg mb-2">
                  7. Ghi Chú Triệu Chứng Bệnh (Nói ngắn gọn)
                </label>
                <textarea
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  rows={2}
                  placeholder="Ví dụ: Đau đầu, sốt, đau khớp gối..."
                  className="w-full text-lg font-bold p-4 bg-slate-50 border-3 border-slate-300 rounded-2xl focus:border-blue-600 focus:bg-white text-slate-900"
                ></textarea>
              </div>
            </div>

            {/* Submit Button */}
            <div className="mt-8 pt-6 border-t border-slate-200">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-5 bg-emerald-600 hover:bg-emerald-500 text-white text-2xl font-black rounded-3xl shadow-2xl border-4 border-emerald-400 transition flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>ĐANG TẠO SỐ KHÁM...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-9 h-9" />
                    <span>LẤY SỐ KHÁM NGAY BÂY GIỜ</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CCCD Scanner Modal */}
      <CCCDScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScanSuccess={handleCCCDScanned}
        isAudioGuideActive={isAudioGuideActive}
      />
    </div>
  );
};
