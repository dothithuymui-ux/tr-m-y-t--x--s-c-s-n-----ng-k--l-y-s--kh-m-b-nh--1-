import React from 'react';
import { SOC_SON_HEALTH_CENTER } from '../data/mockData';
import { Phone, MapPin, Clock, Volume2, ShieldCheck, HelpCircle, X, ExternalLink } from 'lucide-react';
import { speakVietnamese } from '../utils/speech';

interface SupportModalProps {
  isOpen: boolean;
  onClose: () => void;
  isAudioGuideActive?: boolean;
}

export const SupportModal: React.FC<SupportModalProps> = ({
  isOpen,
  onClose,
  isAudioGuideActive,
}) => {
  if (!isOpen) return null;

  const handleCallHotline = () => {
    speakVietnamese(`Đang kết nối cuộc gọi tới Hotline Trạm Y tế xã Sóc Sơn số ${SOC_SON_HEALTH_CENTER.hotline}`);
    alert(`[MÔ PHỎNG CUỘC GỌI] Đang gọi điện tới Trạm Y tế Xã Sóc Sơn: ${SOC_SON_HEALTH_CENTER.hotline}`);
  };

  const speakInstructions = () => {
    speakVietnamese(
      `Trạm Y tế xã Sóc Sơn xin hướng dẫn:
       1. Nếu bạn muốn khám bệnh, bấm nút Đăng ký khám bệnh màu xanh dương trên màn hình chính.
       2. Nếu muốn kiểm tra số đã lấy, bấm nút Xem lịch màu xanh lá.
       3. Nếu cần giúp đỡ trực tiếp, bấm nút Gọi tổng đài hỗ trợ.`
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border-4 border-amber-500 max-h-[90vh] overflow-y-auto relative animate-in fade-in zoom-in-95">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-700 transition"
        >
          <X className="w-8 h-8" />
        </button>

        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-3">
            <HelpCircle className="w-10 h-10" />
          </div>
          <h3 className="text-2xl sm:text-3xl font-black text-slate-900">
            HƯỚNG DẪN & TỔNG ĐÀI HỖ TRỢ
          </h3>
          <p className="text-slate-600 font-bold text-base mt-1">
            Trạm Y tế Xã Sóc Sơn luôn sẵn sàng phục vụ và hướng dẫn người dân
          </p>
        </div>

        {/* Audio Guide Player */}
        <div className="bg-yellow-50 p-5 rounded-2xl border-2 border-yellow-300 mb-6 text-center">
          <h4 className="text-xl font-black text-amber-950 mb-2">
            🔊 Hướng Dẫn Bằng Giọng Nói Tiếng Việt
          </h4>
          <p className="text-slate-700 font-medium text-sm mb-3">
            Bấm nút bên dưới để nghe đọc hướng dẫn cách lấy số khám bệnh tự động
          </p>
          <button
            onClick={speakInstructions}
            className="w-full py-4 bg-yellow-400 hover:bg-yellow-300 text-blue-950 font-black rounded-xl text-lg shadow border-2 border-yellow-500 flex items-center justify-center gap-3"
          >
            <Volume2 className="w-7 h-7 text-red-600 animate-pulse" />
            <span>NGHE ĐỌC HƯỚNG DẪN CHI TIẾT</span>
          </button>
        </div>

        {/* Contact Hotline & Emergency */}
        <div className="space-y-4 mb-6">
          {/* Hotline */}
          <div className="bg-blue-50 p-5 rounded-2xl border-2 border-blue-300 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-600 text-white rounded-2xl">
                <Phone className="w-8 h-8 animate-bounce" />
              </div>
              <div>
                <span className="text-xs font-black uppercase text-blue-700">TỔNG ĐÀI TRẠM Y TẾ</span>
                <p className="text-2xl font-black text-blue-950">{SOC_SON_HEALTH_CENTER.hotline}</p>
              </div>
            </div>
            <button
              onClick={handleCallHotline}
              className="w-full sm:w-auto px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-xl shadow text-base"
            >
              📞 Bấm Gọi Điện
            </button>
          </div>

          {/* Emergency 115 */}
          <div className="bg-red-50 p-5 rounded-2xl border-2 border-red-300 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-red-600 text-white rounded-2xl">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <div>
                <span className="text-xs font-black uppercase text-red-700">CẤP CỨU Y TẾ 24/7</span>
                <p className="text-2xl font-black text-red-900">GỌI 115</p>
              </div>
            </div>
            <button
              onClick={() => alert('[MÔ PHỎNG] Đang gọi số Cấp cứu 115')}
              className="w-full sm:w-auto px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-black rounded-xl shadow text-base"
            >
              🚑 Gọi Cấp Cứu 115
            </button>
          </div>
        </div>

        {/* Address & Working Hours */}
        <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 text-slate-800 space-y-2 text-base font-bold">
          <p className="flex items-start gap-2">
            <MapPin className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <span>Địa chỉ: {SOC_SON_HEALTH_CENTER.address}</span>
          </p>
          <p className="flex items-start gap-2">
            <Clock className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <span>Giờ làm việc: {SOC_SON_HEALTH_CENTER.workingHours}</span>
          </p>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-8 py-3.5 bg-slate-200 hover:bg-slate-300 text-slate-900 font-black rounded-xl text-lg"
          >
            Đóng Lại
          </button>
        </div>
      </div>
    </div>
  );
};
