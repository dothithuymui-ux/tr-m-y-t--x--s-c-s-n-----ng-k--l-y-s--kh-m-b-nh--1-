import React, { useEffect } from 'react';
import { QueueTicket } from '../types';
import { X, Volume2, Printer, CheckCircle, Clock, Calendar, MapPin, QrCode, Send, Sparkles } from 'lucide-react';
import { speakVietnamese } from '../utils/speech';

interface TicketDetailModalProps {
  ticket: QueueTicket | null;
  onClose: () => void;
  isAudioGuideActive?: boolean;
}

export const TicketDetailModal: React.FC<TicketDetailModalProps> = ({
  ticket,
  onClose,
  isAudioGuideActive,
}) => {
  if (!ticket) return null;

  const speakTicketInfo = () => {
    const text = `Số thứ tự khám của quý khách là ${ticket.ticketNumber}. Khám tại ${ticket.areaName}. Ngày khám ${ticket.appointmentDate}. Dự kiến vào khám lúc ${ticket.expectedTime}. Xin vui lòng lưu ý đến trước 15 phút.`;
    speakVietnamese(text);
  };

  useEffect(() => {
    if (isAudioGuideActive) {
      speakTicketInfo();
    }
  }, [ticket]);

  const handlePrint = () => {
    window.print();
  };

  const handleSimulateSMS = () => {
    alert(`[MÔ PHỎNG SMS] Đã gửi tin nhắn nhắc lịch khám tới số ${ticket.phone}:\n"Tram Y Te Soc Son: So thu tu ${ticket.ticketNumber} dang ky ngay ${ticket.appointmentDate} luc ${ticket.expectedTime} tai ${ticket.areaName}. Trân trọng!"`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border-4 border-emerald-500 relative animate-in fade-in zoom-in-95 my-8">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-700 transition"
        >
          <X className="w-8 h-8" />
        </button>

        {/* Success Header */}
        <div className="text-center mb-6">
          <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-3 border-4 border-emerald-400">
            <CheckCircle className="w-12 h-12" />
          </div>
          <h3 className="text-2xl sm:text-3xl font-black text-slate-900">
            ĐĂNG KÝ THÀNH CÔNG!
          </h3>
          <p className="text-emerald-700 font-extrabold text-lg mt-1">
            Trạm Y tế Xã Sóc Sơn kính chào ông/bà
          </p>
        </div>

        {/* Big Printable Queue Ticket Box */}
        <div
          id="printable-ticket"
          className="bg-gradient-to-b from-amber-50 to-orange-50 border-4 border-dashed border-amber-400 rounded-3xl p-6 text-center shadow-inner relative"
        >
          <div className="text-xs font-black uppercase text-amber-800 tracking-wider">
            TRẠM Y TẾ XÃ SÓC SƠN • PHIẾU KHÁM BỆNH
          </div>

          {/* Huge Queue Ticket Number */}
          <div className="my-4">
            <span className="text-slate-500 text-sm font-bold uppercase block">Số Thứ Tự Khám</span>
            <span className="text-6xl sm:text-7xl font-black text-blue-700 tracking-wider drop-shadow-sm block my-1">
              {ticket.ticketNumber}
            </span>
            {ticket.priority && (
              <span className="inline-block bg-red-600 text-white font-extrabold text-sm px-3 py-1 rounded-full shadow">
                ⭐ ƯU TIÊN CAO TUỔI / ĐẶC BIỆT
              </span>
            )}
          </div>

          <div className="space-y-2 text-left bg-white rounded-2xl p-4 border border-amber-200 text-slate-800 text-base sm:text-lg">
            <div className="flex items-start gap-2">
              <span className="font-extrabold text-slate-500 min-w-[110px]">Họ và tên:</span>
              <span className="font-black text-slate-900">{ticket.patientName}</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="font-extrabold text-slate-500 min-w-[110px]">Khu khám:</span>
              <span className="font-black text-blue-800">{ticket.areaName}</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="font-extrabold text-slate-500 min-w-[110px]">Ngày khám:</span>
              <span className="font-bold text-slate-900 flex items-center gap-1">
                <Calendar className="w-4 h-4 text-emerald-600 inline" />
                {ticket.appointmentDate} ({ticket.appointmentSession})
              </span>
            </div>
            <div className="flex items-start gap-2">
              <span className="font-extrabold text-slate-500 min-w-[110px]">Giờ dự kiến:</span>
              <span className="font-extrabold text-red-600 flex items-center gap-1 text-xl">
                <Clock className="w-5 h-5 text-red-600 inline" />
                {ticket.expectedTime}
              </span>
            </div>
            <div className="flex items-start gap-2">
              <span className="font-extrabold text-slate-500 min-w-[110px]">Số điện thoại:</span>
              <span className="font-bold text-slate-900">{ticket.phone}</span>
            </div>
          </div>

          {/* QR Code Graphic Placeholder */}
          <div className="mt-4 flex items-center justify-between bg-white rounded-xl p-3 border border-amber-200">
            <div className="text-left">
              <p className="text-xs font-extrabold text-slate-600">MÃ QUÉT TẠI TRẠM</p>
              <p className="text-xs text-slate-500 font-medium">Đưa mã này cho bác sĩ khi vào khám</p>
            </div>
            <div className="w-16 h-16 bg-slate-900 text-white rounded-lg flex items-center justify-center p-1">
              <QrCode className="w-12 h-12" />
            </div>
          </div>
        </div>

        {/* Voice Playback Button */}
        <button
          onClick={speakTicketInfo}
          className="w-full mt-4 py-3.5 px-4 bg-yellow-400 hover:bg-yellow-300 text-blue-950 font-black rounded-2xl flex items-center justify-center gap-3 text-lg shadow-md border-2 border-yellow-500 transition"
        >
          <Volume2 className="w-7 h-7 text-red-600 animate-pulse" />
          <span>🔊 NGHE ĐỌC SỐ KHÁM NÀY</span>
        </button>

        {/* Action Buttons: Print, SMS Reminder */}
        <div className="grid grid-cols-2 gap-3 mt-3">
          <button
            onClick={handlePrint}
            className="py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-extrabold rounded-2xl flex items-center justify-center gap-2 text-base shadow"
          >
            <Printer className="w-5 h-5" />
            <span>In Phiếu</span>
          </button>
          <button
            onClick={handleSimulateSMS}
            className="py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-2xl flex items-center justify-center gap-2 text-base shadow"
          >
            <Send className="w-5 h-5" />
            <span>Nhắn SMS</span>
          </button>
        </div>

        <div className="mt-4 text-center">
          <button
            onClick={onClose}
            className="w-full py-3 bg-slate-200 hover:bg-slate-300 text-slate-800 font-extrabold rounded-2xl text-lg"
          >
            Hoàn Thành & Về Màn Hình Chính
          </button>
        </div>
      </div>
    </div>
  );
};
