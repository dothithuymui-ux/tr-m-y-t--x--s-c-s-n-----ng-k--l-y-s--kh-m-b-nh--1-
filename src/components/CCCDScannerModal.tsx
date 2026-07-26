import React, { useState } from 'react';
import { Camera, X, Check, QrCode, Sparkles } from 'lucide-react';
import { SAMPLE_CCCD_CARDS } from '../data/mockData';
import { speakVietnamese } from '../utils/speech';

interface CCCDScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (cardData: typeof SAMPLE_CCCD_CARDS[0]) => void;
  isAudioGuideActive?: boolean;
}

export const CCCDScannerModal: React.FC<CCCDScannerModalProps> = ({
  isOpen,
  onClose,
  onScanSuccess,
  isAudioGuideActive,
}) => {
  const [isScanning, setIsScanning] = useState(false);

  if (!isOpen) return null;

  const handleSimulateScan = (card: typeof SAMPLE_CCCD_CARDS[0]) => {
    setIsScanning(true);
    if (isAudioGuideActive) {
      speakVietnamese(`Đã quét xong thẻ Căn cước công dân của ông bà ${card.name}.`);
    }
    setTimeout(() => {
      setIsScanning(false);
      onScanSuccess(card);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border-4 border-blue-500 max-h-[90vh] overflow-y-auto relative animate-in fade-in zoom-in-95">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-700 transition"
        >
          <X className="w-8 h-8" />
        </button>

        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-3">
            <QrCode className="w-10 h-10" />
          </div>
          <h3 className="text-2xl sm:text-3xl font-black text-slate-900">
            Quét Mã QR Thẻ CCCD
          </h3>
          <p className="text-slate-600 font-medium text-base sm:text-lg mt-1">
            Đặt mã QR trên Căn cước công dân gắn chíp vào trước ống kính
          </p>
        </div>

        {/* Camera Scanner Simulation Frame */}
        <div className="relative bg-slate-900 rounded-2xl p-6 text-center text-white mb-6 overflow-hidden border-4 border-dashed border-blue-400 aspect-video flex flex-col items-center justify-center">
          {isScanning ? (
            <div className="flex flex-col items-center justify-center gap-4">
              <div className="w-16 h-16 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-xl font-bold text-yellow-300 animate-pulse">
                Đang nhận diện mã QR Căn cước công dân...
              </p>
            </div>
          ) : (
            <>
              {/* Scan Reticle */}
              <div className="w-48 h-48 border-4 border-green-400 rounded-2xl relative flex items-center justify-center animate-pulse">
                <Camera className="w-12 h-12 text-green-400 opacity-60" />
                <div className="absolute top-0 left-0 w-full h-1 bg-green-400 shadow-[0_0_15px_#22c55e] animate-bounce"></div>
              </div>
              <p className="mt-4 text-sm sm:text-base font-bold text-slate-300">
                📸 Đã bật camera quét tự động
              </p>
            </>
          )}
        </div>

        {/* Quick Sample Selector for Elderly/Illiterate Users */}
        <div className="bg-yellow-50 rounded-2xl p-4 sm:p-5 border-2 border-yellow-300">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-6 h-6 text-amber-600" />
            <h4 className="text-lg font-black text-amber-900">
              Hoặc chọn nhanh mẫu CCCD thử nghiệm:
            </h4>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SAMPLE_CCCD_CARDS.map((card, idx) => (
              <button
                key={idx}
                onClick={() => handleSimulateScan(card)}
                className="flex items-center gap-3 p-3 bg-white hover:bg-yellow-100 rounded-xl border-2 border-amber-200 shadow-sm text-left transition transform hover:scale-[1.02]"
              >
                <span className="text-3xl">{card.avatar}</span>
                <div>
                  <p className="font-extrabold text-slate-900 text-base">{card.name}</p>
                  <p className="text-xs text-slate-600 font-semibold">
                    CCCD: {card.cccd} • Sinh năm {card.birthYear}
                  </p>
                  {card.isPriority && (
                    <span className="inline-block bg-red-100 text-red-700 text-[10px] font-extrabold px-2 py-0.5 rounded mt-1">
                      ⭐ Ưu tiên cao tuổi (70+)
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-3 bg-slate-200 hover:bg-slate-300 text-slate-800 font-extrabold rounded-xl text-lg"
          >
            Đóng Lại
          </button>
        </div>
      </div>
    </div>
  );
};
