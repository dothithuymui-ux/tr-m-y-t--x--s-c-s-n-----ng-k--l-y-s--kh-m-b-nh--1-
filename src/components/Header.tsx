import React from 'react';
import { Volume2, VolumeX, UserCheck, Smartphone, ShieldCheck, HelpCircle, Lock } from 'lucide-react';
import { SOC_SON_HEALTH_CENTER } from '../data/mockData';
import { speakVietnamese, stopSpeech } from '../utils/speech';

interface HeaderProps {
  viewMode: 'citizen' | 'staff' | 'admin';
  setViewMode: (mode: 'citizen' | 'staff' | 'admin') => void;
  isAudioGuideActive: boolean;
  setIsAudioGuideActive: (active: boolean) => void;
  fontSize: 'normal' | 'large' | 'xlarge';
  setFontSize: (size: 'normal' | 'large' | 'xlarge') => void;
  onOpenSupport: () => void;
  isKioskMode: boolean;
  setIsKioskMode: (kiosk: boolean) => void;
}

export const Header: React.FC<HeaderProps> = ({
  viewMode,
  setViewMode,
  isAudioGuideActive,
  setIsAudioGuideActive,
  fontSize,
  setFontSize,
  onOpenSupport,
  isKioskMode,
  setIsKioskMode,
}) => {
  const toggleVoiceGuide = () => {
    if (isAudioGuideActive) {
      stopSpeech();
      setIsAudioGuideActive(false);
    } else {
      setIsAudioGuideActive(true);
      speakVietnamese(
        'Xin chào quý khách. Đã bật hướng dẫn bằng giọng nói. Quý khách chạm vào bất kỳ nút nào để nghe hướng dẫn.'
      );
    }
  };

  return (
    <header className="bg-gradient-to-r from-blue-700 via-blue-800 to-indigo-900 text-white shadow-lg sticky top-0 z-40">
      {/* Top Banner Notice */}
      <div className="bg-red-600 text-white px-4 py-1.5 text-center font-bold text-xs sm:text-sm flex items-center justify-center gap-2">
        <span>🔴</span>
        <span>HỆ THỐNG ĐĂNG KÝ KHÁM CHỮA BỆNH TỰ ĐỘNG - {SOC_SON_HEALTH_CENTER.name.toUpperCase()}</span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* Logo & Health Center Title */}
        <div
          className="flex items-center gap-3 cursor-pointer group"
          onClick={() => setViewMode('citizen')}
        >
          <div className="w-12 h-12 sm:w-14 sm:h-14 bg-white rounded-full flex items-center justify-center text-3xl shadow-md border-2 border-red-500 group-hover:scale-105 transition-transform">
            🏥
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-wide leading-tight text-yellow-300 drop-shadow">
              TRẠM Y TẾ XÃ SÓC SƠN
            </h1>
            <p className="text-xs sm:text-sm text-blue-100 font-medium">
              Đăng ký lấy số khám trước • Thân thiện cho mọi người dân
            </p>
          </div>
        </div>

        {/* Accessibility & Navigation Tools */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {/* Voice Assistance Button */}
          <button
            id="header-voice-btn"
            onClick={toggleVoiceGuide}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold shadow transition-all ${
              isAudioGuideActive
                ? 'bg-yellow-400 text-blue-950 animate-pulse border-2 border-yellow-200 ring-2 ring-yellow-300'
                : 'bg-blue-600 hover:bg-blue-500 text-white border border-blue-400'
            }`}
            title="Bật/Tắt Hướng dẫn giọng nói"
          >
            {isAudioGuideActive ? (
              <>
                <Volume2 className="w-5 h-5 text-red-600 animate-bounce" />
                <span>🔊 Giọng Nói: ĐANG BẬT</span>
              </>
            ) : (
              <>
                <VolumeX className="w-5 h-5" />
                <span>🔈 Nghe Hướng Dẫn</span>
              </>
            )}
          </button>

          {/* Font Size Adjuster */}
          <div className="hidden sm:flex items-center bg-blue-950/60 rounded-xl p-1 border border-blue-400/40">
            <button
              onClick={() => setFontSize('normal')}
              className={`px-2 py-1 rounded-lg text-xs font-bold ${
                fontSize === 'normal' ? 'bg-white text-blue-900 shadow' : 'text-blue-200 hover:text-white'
              }`}
            >
              A
            </button>
            <button
              onClick={() => setFontSize('large')}
              className={`px-2 py-1 rounded-lg text-sm font-black ${
                fontSize === 'large' ? 'bg-white text-blue-900 shadow' : 'text-blue-200 hover:text-white'
              }`}
            >
              A+
            </button>
            <button
              onClick={() => setFontSize('xlarge')}
              className={`px-2 py-1 rounded-lg text-base font-black ${
                fontSize === 'xlarge' ? 'bg-white text-blue-900 shadow' : 'text-blue-200 hover:text-white'
              }`}
            >
              A++
            </button>
          </div>

          {/* Support Hotline Modal Trigger */}
          <button
            id="header-support-btn"
            onClick={onOpenSupport}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 shadow border border-amber-300"
          >
            <HelpCircle className="w-4 h-4 text-slate-950" />
            <span>Trợ Giúp</span>
          </button>

          {/* Kiosk Mode Toggle */}
          <button
            id="header-kiosk-btn"
            onClick={() => {
              setIsKioskMode(!isKioskMode);
              if (!isKioskMode) setViewMode('citizen');
            }}
            className={`hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold border transition ${
              isKioskMode
                ? 'bg-emerald-500 text-white border-emerald-300 ring-2 ring-emerald-400'
                : 'bg-blue-950/40 text-blue-200 border-blue-400/50 hover:bg-blue-900'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span>{isKioskMode ? '🖥️ Cây Cây Lấy Số (Kiosk)' : '📱 Giao Diện Di Động'}</span>
          </button>

          {/* View Mode Switching Tabs */}
          <div className="flex items-center bg-blue-950/70 p-1 rounded-2xl border border-blue-400/40">
            <button
              id="header-citizen-portal-btn"
              onClick={() => setViewMode('citizen')}
              className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-1.5 ${
                viewMode === 'citizen'
                  ? 'bg-yellow-400 text-blue-950 shadow'
                  : 'text-blue-100 hover:text-white'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span>Người Dân</span>
            </button>

            <button
              id="header-staff-portal-btn"
              onClick={() => setViewMode('staff')}
              className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-1.5 ${
                viewMode === 'staff'
                  ? 'bg-emerald-500 text-white shadow'
                  : 'text-blue-100 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Cán Bộ Y Tế</span>
              <Lock className="w-3 h-3 text-amber-300 opacity-80" />
            </button>

            <button
              id="header-admin-portal-btn"
              onClick={() => setViewMode('admin')}
              className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-1.5 ${
                viewMode === 'admin'
                  ? 'bg-purple-500 text-white shadow'
                  : 'text-blue-100 hover:text-white'
              }`}
            >
              <span>⚙️ Quản Trị Viên</span>
              <Lock className="w-3 h-3 text-amber-300 opacity-80" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
