import React from 'react';
import { DEPARTMENTS, SOC_SON_HEALTH_CENTER } from '../data/mockData';
import { Department, QueueTicket } from '../types';
import {
  Calendar,
  Phone,
  Volume2,
  Sparkles,
  Zap,
  CheckCircle,
  HelpCircle,
  QrCode,
  ShieldCheck,
  ChevronRight,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { speakVietnamese } from '../utils/speech';

interface CitizenHomeProps {
  onStartBooking: () => void;
  onOpenLookup: () => void;
  onOpenSupport: () => void;
  onSelectDepartmentDirect: (dept: Department) => void;
  onQuickKioskTicketCreated: (ticket: QueueTicket) => void;
  isAudioGuideActive?: boolean;
}

export const CitizenHome: React.FC<CitizenHomeProps> = ({
  onStartBooking,
  onOpenLookup,
  onOpenSupport,
  onSelectDepartmentDirect,
  onQuickKioskTicketCreated,
  isAudioGuideActive,
}) => {
  const [isQuickLoading, setIsQuickLoading] = React.useState(false);

  // Quick Kiosk 1-Touch Dispatcher
  const handleQuickTicket = async (deptId: string = 'general') => {
    setIsQuickLoading(true);
    if (isAudioGuideActive) {
      speakVietnamese('Hệ thống đang tự động cấp số khám nhanh tại trạm cho quý khách.');
    }

    try {
      const randomNames = ['Bà Nguyễn Thị Bình', 'Ông Trần Văn Nam', 'Bà Lê Thị Mai', 'Ông Phạm Văn Đức'];
      const randomName = randomNames[Math.floor(Math.random() * randomNames.length)];

      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          departmentId: deptId,
          patientName: randomName,
          phone: '0988123456',
          birthYear: '1952',
          gender: 'Nam',
          address: 'Thôn Dược Hạ, Sóc Sơn',
          symptoms: 'Lấy số nhanh tại cây lấy số tự động',
          appointmentDate: new Date().toISOString().split('T')[0],
          appointmentSession: 'Sáng (07:30 - 11:30)',
        }),
      });

      if (res.ok) {
        const ticket: QueueTicket = await res.json();
        setIsQuickLoading(false);
        onQuickKioskTicketCreated(ticket);
      } else {
        setIsQuickLoading(false);
      }
    } catch (err) {
      setIsQuickLoading(false);
    }
  };

  const speakWelcome = () => {
    speakVietnamese(
      `Chào mừng quý khách đến với ${SOC_SON_HEALTH_CENTER.name}. Để lấy số khám bệnh, bấm nút lớn màu xanh dương. Để xem lịch, bấm nút màu xanh lá.`
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-8 animate-in fade-in">
      {/* Visual Header Banner for Station */}
      <div className="bg-gradient-to-r from-blue-800 via-blue-900 to-indigo-950 rounded-3xl p-6 sm:p-8 text-white shadow-2xl relative overflow-hidden border-4 border-yellow-400">
        <div className="absolute right-0 bottom-0 opacity-15 pointer-events-none text-9xl">
          🏥
        </div>
        <div className="relative z-10 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-yellow-400 text-blue-950 font-black text-xs sm:text-sm rounded-full shadow">
              ⭐ HỆ THỐNG XẾP HÀNG TỰ ĐỘNG CÔNG NGHỆ SỐ
            </div>
            <h2 className="text-3xl sm:text-5xl font-black text-yellow-300 drop-shadow tracking-wide">
              {SOC_SON_HEALTH_CENTER.name}
            </h2>
            <p className="text-blue-100 font-extrabold text-lg sm:text-xl">
              Chỉ cần chạm vào hình ảnh • Không cần đọc chữ nhiều • Phục vụ tận tình
            </p>
          </div>

          <button
            onClick={speakWelcome}
            className="px-6 py-4 bg-yellow-400 hover:bg-yellow-300 text-blue-950 font-black rounded-2xl shadow-xl flex items-center justify-center gap-3 text-lg border-2 border-yellow-500 shrink-0 transform hover:scale-105 transition"
          >
            <Volume2 className="w-8 h-8 text-red-600 animate-pulse" />
            <span>🔊 NGHE HƯỚNG DẪN BẮNG GIỌNG NÓI</span>
          </button>
        </div>
      </div>

      {/* THE 3 ULTRA-LARGE MAIN BUTTONS AS REQUESTED */}
      <div>
        <div className="text-center mb-4">
          <h3 className="text-2xl sm:text-3xl font-black text-slate-900 uppercase tracking-wide">
            👇 BẠN MUỐN LÀM GÌ? (CHỌN 1 TRONG 3 NÚT LỚN)
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* BUTTON 1: ĐĂNG KÝ KHÁM BỆNH */}
          <button
            id="main-booking-btn"
            onClick={() => {
              if (isAudioGuideActive) {
                speakVietnamese('Bấm đăng ký khám bệnh. Vui lòng chọn loại bệnh bạn cần khám.');
              }
              onStartBooking();
            }}
            className="p-8 bg-gradient-to-br from-blue-600 to-blue-800 hover:from-blue-500 hover:to-blue-700 text-white rounded-3xl shadow-2xl border-4 border-blue-400 text-center flex flex-col items-center justify-between gap-4 transition transform hover:-translate-y-1 active:translate-y-0 group cursor-pointer"
          >
            <div className="w-24 h-24 bg-white text-blue-600 rounded-3xl flex items-center justify-center text-6xl shadow-xl group-hover:scale-110 transition-transform border-4 border-blue-200">
              🏥
            </div>
            <div>
              <span className="block text-3xl sm:text-4xl font-black text-yellow-300 drop-shadow mb-1">
                ĐĂNG KÝ KHÁM
              </span>
              <span className="block text-blue-100 font-extrabold text-base">
                Lấy số thứ tự khám trước, không phải chờ lâu
              </span>
            </div>
            <div className="w-full py-3 bg-yellow-400 group-hover:bg-yellow-300 text-blue-950 font-black text-lg sm:text-xl rounded-2xl shadow border-2 border-yellow-500 flex items-center justify-center gap-2">
              <span>BẤM VÀO ĐÂY</span>
              <ArrowRight className="w-6 h-6" />
            </div>
          </button>

          {/* BUTTON 2: XEM LỊCH & TRA CỨU SỐ */}
          <button
            id="main-lookup-btn"
            onClick={() => {
              if (isAudioGuideActive) {
                speakVietnamese('Tra cứu số khám. Quý khách nhập số điện thoại để kiểm tra phiếu.');
              }
              onOpenLookup();
            }}
            className="p-8 bg-gradient-to-br from-emerald-600 to-teal-800 hover:from-emerald-500 hover:to-teal-700 text-white rounded-3xl shadow-2xl border-4 border-emerald-400 text-center flex flex-col items-center justify-between gap-4 transition transform hover:-translate-y-1 active:translate-y-0 group cursor-pointer"
          >
            <div className="w-24 h-24 bg-white text-emerald-600 rounded-3xl flex items-center justify-center text-6xl shadow-xl group-hover:scale-110 transition-transform border-4 border-emerald-200">
              📅
            </div>
            <div>
              <span className="block text-3xl sm:text-4xl font-black text-yellow-300 drop-shadow mb-1">
                XEM LỊCH & SỐ
              </span>
              <span className="block text-emerald-100 font-extrabold text-base">
                Tra cứu số đã lấy, giờ đến khám & thông báo
              </span>
            </div>
            <div className="w-full py-3 bg-yellow-400 group-hover:bg-yellow-300 text-emerald-950 font-black text-lg sm:text-xl rounded-2xl shadow border-2 border-yellow-500 flex items-center justify-center gap-2">
              <span>BẤM TRA CỨU</span>
              <ArrowRight className="w-6 h-6" />
            </div>
          </button>

          {/* BUTTON 3: GỌI HỖ TRỢ */}
          <button
            id="main-support-btn"
            onClick={() => {
              if (isAudioGuideActive) {
                speakVietnamese('Trợ giúp tổng đài. Bấm vào đây để xem hướng dẫn hoặc gọi cho trạm y tế.');
              }
              onOpenSupport();
            }}
            className="p-8 bg-gradient-to-br from-amber-500 to-orange-700 hover:from-amber-400 hover:to-orange-600 text-white rounded-3xl shadow-2xl border-4 border-amber-300 text-center flex flex-col items-center justify-between gap-4 transition transform hover:-translate-y-1 active:translate-y-0 group cursor-pointer"
          >
            <div className="w-24 h-24 bg-white text-amber-600 rounded-3xl flex items-center justify-center text-6xl shadow-xl group-hover:scale-110 transition-transform border-4 border-amber-200">
              ☎️
            </div>
            <div>
              <span className="block text-3xl sm:text-4xl font-black text-yellow-200 drop-shadow mb-1">
                GỌI HỖ TRỢ
              </span>
              <span className="block text-amber-100 font-extrabold text-base">
                Trợ giúp giọng nói & hotline Trạm Y tế
              </span>
            </div>
            <div className="w-full py-3 bg-yellow-400 group-hover:bg-yellow-300 text-slate-950 font-black text-lg sm:text-xl rounded-2xl shadow border-2 border-yellow-500 flex items-center justify-center gap-2">
              <span>GỌI TỔNG ĐÀI</span>
              <ArrowRight className="w-6 h-6" />
            </div>
          </button>
        </div>
      </div>

      {/* QUICK 1-TOUCH KIOSK BUTTON FOR WALKIN PATIENTS */}
      <div className="bg-gradient-to-r from-yellow-100 via-amber-100 to-yellow-200 border-4 border-amber-400 rounded-3xl p-6 shadow-xl text-slate-900 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4 text-center md:text-left">
          <div className="w-16 h-16 bg-yellow-400 text-amber-950 rounded-2xl flex items-center justify-center text-4xl shadow shrink-0 border-2 border-amber-500">
            ⚡
          </div>
          <div>
            <h4 className="text-2xl font-black text-amber-950">
              CÓ MẶT TẠI TRẠM Y TẾ? LẤY SỐ NHANH 1-CHẠM
            </h4>
            <p className="text-slate-800 font-extrabold text-base">
              Dành cho bà con đang đứng tại trạm y tế: Bấm 1 lần nhận ngay số thứ tự in phiếu
            </p>
          </div>
        </div>

        <button
          onClick={() => handleQuickTicket('general')}
          disabled={isQuickLoading}
          className="w-full md:w-auto px-8 py-5 bg-red-600 hover:bg-red-500 text-white font-black text-2xl rounded-2xl shadow-2xl border-4 border-red-400 transition flex items-center justify-center gap-3 shrink-0"
        >
          {isQuickLoading ? (
            <span>ĐANG IN PHIẾU...</span>
          ) : (
            <>
              <Zap className="w-8 h-8 text-yellow-300 animate-bounce" />
              <span>⚡ BẤM LẤY SỐ NHANH</span>
            </>
          )}
        </button>
      </div>

      {/* DIRECT VISUAL DEPARTMENT CARDS (CHẠM VÀO HÌNH BỆNH CẦN KHÁM) */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border-4 border-slate-200">
        <div className="text-center mb-6">
          <span className="text-xs font-black uppercase tracking-wider text-blue-700 bg-blue-100 px-3 py-1 rounded-full">
            DÀNH CHO NGƯỜI KHÔNG ĐỌC CHỮ HOẶC KHÓ NHÌN
          </span>
          <h3 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
            HOẶC CHẠM TRỰC TIẾP VÀO HÌNH BỆNH BẠN CẦN KHÁM
          </h3>
          <p className="text-slate-600 font-bold text-base">
            Mỗi ô có biểu tượng và màu sắc dễ nhận biết
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
          {DEPARTMENTS.map((dept) => (
            <button
              key={dept.id}
              onClick={() => {
                if (isAudioGuideActive) {
                  speakVietnamese(`Quý khách chọn ${dept.name}. ${dept.voiceGuide}`);
                }
                onSelectDepartmentDirect(dept);
              }}
              className={`p-6 rounded-3xl text-left border-4 shadow-md transition transform hover:scale-105 active:scale-95 flex flex-col justify-between h-full group ${dept.bgColor} ${dept.borderColor}`}
            >
              <div>
                <div className="text-5xl sm:text-6xl p-3 bg-white rounded-2xl shadow border-2 border-slate-200 w-fit mb-3 group-hover:scale-110 transition-transform">
                  {dept.emoji}
                </div>
                <h4 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
                  {dept.name}
                </h4>
                <p className="text-slate-700 font-bold text-sm mt-1">
                  {dept.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-300/60 flex items-center justify-between text-xs font-black">
                <span className="text-slate-800">{dept.areaName}</span>
                <span className="px-3 py-1 bg-white text-blue-900 rounded-lg shadow border">
                  CHỌN KHÁM ➔
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
