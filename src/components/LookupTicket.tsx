import React, { useState } from 'react';
import { Search, ArrowLeft, Ticket, Calendar, Phone, Clock, Volume2, ShieldAlert } from 'lucide-react';
import { QueueTicket } from '../types';
import { speakVietnamese } from '../utils/speech';

interface LookupTicketProps {
  onBack: () => void;
  onSelectTicket: (ticket: QueueTicket) => void;
  isAudioGuideActive?: boolean;
}

export const LookupTicket: React.FC<LookupTicketProps> = ({
  onBack,
  onSelectTicket,
  isAudioGuideActive,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<QueueTicket[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchTerm.trim()) return;

    setIsLoading(true);
    setHasSearched(true);

    try {
      const res = await fetch('/api/tickets');
      if (!res.ok) throw new Error('Không thể tải dữ liệu.');
      const allTickets: QueueTicket[] = await res.json();

      const termLower = searchTerm.trim().toLowerCase();
      const matched = allTickets.filter((t) => {
        return (
          t.ticketNumber.toLowerCase().includes(termLower) ||
          t.phone.includes(termLower) ||
          (t.cccd && t.cccd.includes(termLower)) ||
          t.patientName.toLowerCase().includes(termLower)
        );
      });

      setResults(matched);
      setIsLoading(false);

      if (isAudioGuideActive) {
        if (matched.length > 0) {
          speakVietnamese(`Tìm thấy ${matched.length} số khám. Bấm vào ô số khám để xem chi tiết.`);
        } else {
          speakVietnamese('Không tìm thấy thông tin số khám. Xin vui lòng kiểm tra lại số điện thoại hoặc mã số.');
        }
      }
    } catch (err) {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 animate-in fade-in">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-900 rounded-2xl font-black transition"
        >
          <ArrowLeft className="w-6 h-6" />
          <span>Về Màn Hình Chính</span>
        </button>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border-4 border-blue-500 mb-8">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-3">
            <Ticket className="w-10 h-10" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900">
            TRA CỨU SỐ KHÁM ĐÃ ĐĂNG KÝ
          </h2>
          <p className="text-slate-600 font-bold text-lg mt-1">
            Nhập Số Điện Thoại, Số Căn Cước (CCCD) hoặc Số Thứ Tự (ví dụ: A-102)
          </p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Nhập số điện thoại hoặc mã số..."
              className="w-full text-2xl font-bold px-5 py-4 bg-slate-50 border-3 border-slate-300 rounded-2xl focus:border-blue-600 focus:bg-white text-slate-900 shadow-inner"
            />
            <Search className="absolute right-4 top-4 w-8 h-8 text-slate-400" />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-black text-xl rounded-2xl shadow-lg transition flex items-center justify-center gap-2 shrink-0"
          >
            {isLoading ? 'Đang tìm...' : '🔎 TÌM KIẾM'}
          </button>
        </form>

        {/* Quick Sample Search Buttons for Easy Testing */}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm font-bold text-slate-600">
          <span>Gợi ý bấm nhanh:</span>
          <button
            onClick={() => {
              setSearchTerm('0988123456');
              setTimeout(() => handleSearch(), 100);
            }}
            className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-blue-700 rounded-lg border"
          >
            📞 0988123456 (Ông An)
          </button>
          <button
            onClick={() => {
              setSearchTerm('A-102');
              setTimeout(() => handleSearch(), 100);
            }}
            className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-blue-700 rounded-lg border"
          >
            🎟️ A-102 (Bà Bình)
          </button>
        </div>
      </div>

      {/* Results List */}
      {hasSearched && (
        <div>
          <h3 className="text-2xl font-black text-slate-900 mb-4">
            KẾT QUẢ TÌM KIẾM ({results.length})
          </h3>

          {results.length === 0 ? (
            <div className="bg-amber-50 border-2 border-amber-300 rounded-3xl p-8 text-center text-amber-900 font-bold text-xl">
              <ShieldAlert className="w-12 h-12 text-amber-600 mx-auto mb-2" />
              <p>Không tìm thấy số thứ tự phù hợp với "{searchTerm}".</p>
              <p className="text-sm text-slate-600 mt-2 font-medium">
                Vui lòng thử tra cứu bằng Số điện thoại đã đăng ký.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {results.map((ticket) => (
                <div
                  key={ticket.id}
                  onClick={() => onSelectTicket(ticket)}
                  className="bg-white hover:bg-blue-50/60 rounded-3xl p-6 border-4 border-blue-400 shadow-md cursor-pointer transition transform hover:scale-[1.02] flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between border-b pb-3 mb-3">
                      <div>
                        <span className="text-xs font-black text-slate-500 uppercase">SỐ KHÁM</span>
                        <p className="text-4xl font-black text-blue-700">{ticket.ticketNumber}</p>
                      </div>
                      <span
                        className={`px-3 py-1.5 rounded-full text-xs font-black uppercase ${
                          ticket.status === 'calling'
                            ? 'bg-red-600 text-white animate-pulse'
                            : ticket.status === 'completed'
                            ? 'bg-slate-200 text-slate-700'
                            : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        }`}
                      >
                        {ticket.status === 'calling'
                          ? '📢 ĐANG GỌI VÀO'
                          : ticket.status === 'completed'
                          ? '✅ ĐÃ KHÁM XONG'
                          : '⏳ ĐANG CHỜ KHÁM'}
                      </span>
                    </div>

                    <div className="space-y-1.5 text-slate-800 text-base font-extrabold">
                      <p>👤 Bệnh nhân: {ticket.patientName}</p>
                      <p className="text-blue-900">🏥 {ticket.areaName}</p>
                      <p className="text-emerald-700 flex items-center gap-1">
                        <Calendar className="w-4 h-4 inline" /> {ticket.appointmentDate} ({ticket.appointmentSession})
                      </p>
                      <p className="text-red-600 flex items-center gap-1">
                        <Clock className="w-4 h-4 inline" /> Giờ dự kiến: {ticket.expectedTime}
                      </p>
                    </div>
                  </div>

                  <button className="mt-4 w-full py-2.5 bg-blue-600 text-white font-black rounded-xl text-center">
                     BẤM XEM PHIẾU KHÁM & IN
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
