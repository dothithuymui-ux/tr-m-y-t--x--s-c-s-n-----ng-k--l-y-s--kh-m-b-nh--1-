import React, { useState } from 'react';
import { Header } from './components/Header';
import { CitizenHome } from './components/CitizenHome';
import { BookingWizard } from './components/BookingWizard';
import { LookupTicket } from './components/LookupTicket';
import { TicketDetailModal } from './components/TicketDetailModal';
import { SupportModal } from './components/SupportModal';
import { StaffDashboard } from './components/StaffDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { AuthPasswordModal } from './components/AuthPasswordModal';
import { Department, QueueTicket } from './types';
import { SOC_SON_HEALTH_CENTER } from './data/mockData';

export default function App() {
  const [viewMode, setViewMode] = useState<'citizen' | 'staff' | 'admin'>('citizen');
  const [activeCitizenView, setActiveCitizenView] = useState<'home' | 'booking' | 'lookup'>('home');
  const [createdTicket, setCreatedTicket] = useState<QueueTicket | null>(null);
  const [isSupportModalOpen, setIsSupportModalOpen] = useState<boolean>(false);
  const [isAudioGuideActive, setIsAudioGuideActive] = useState<boolean>(true);
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'xlarge'>('normal');
  const [isKioskMode, setIsKioskMode] = useState<boolean>(false);

  // Authentication State for Staff and Admin
  const [isStaffAuthenticated, setIsStaffAuthenticated] = useState<boolean>(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);
  const [authModalTarget, setAuthModalTarget] = useState<'staff' | 'admin' | null>(null);

  const handleRequestViewMode = (mode: 'citizen' | 'staff' | 'admin') => {
    if (mode === 'citizen') {
      setViewMode('citizen');
    } else if (mode === 'staff') {
      if (isStaffAuthenticated) {
        setViewMode('staff');
      } else {
        setAuthModalTarget('staff');
      }
    } else if (mode === 'admin') {
      if (isAdminAuthenticated) {
        setViewMode('admin');
      } else {
        setAuthModalTarget('admin');
      }
    }
  };

  const handleAuthSuccess = (mode: 'staff' | 'admin') => {
    if (mode === 'staff') {
      setIsStaffAuthenticated(true);
      setViewMode('staff');
    } else if (mode === 'admin') {
      setIsAdminAuthenticated(true);
      setViewMode('admin');
    }
    setAuthModalTarget(null);
  };

  const handleLogout = (mode: 'staff' | 'admin') => {
    if (mode === 'staff') {
      setIsStaffAuthenticated(false);
    } else {
      setIsAdminAuthenticated(false);
    }
    setViewMode('citizen');
  };

  // Font size multiplier wrapper class
  const getFontSizeClass = () => {
    if (fontSize === 'large') return 'text-[115%]';
    if (fontSize === 'xlarge') return 'text-[130%]';
    return 'text-[100%]';
  };

  const handleStartBooking = () => {
    setActiveCitizenView('booking');
  };

  const handleOpenLookup = () => {
    setActiveCitizenView('lookup');
  };

  const handleSelectDepartmentDirect = (dept: Department) => {
    setActiveCitizenView('booking');
  };

  const handleTicketCreated = (ticket: QueueTicket) => {
    setCreatedTicket(ticket);
    setActiveCitizenView('home');
  };

  return (
    <div className={`min-h-screen bg-slate-100 font-sans text-slate-900 transition-all ${getFontSizeClass()}`}>
      {/* Top Main Navigation Header */}
      <Header
        viewMode={viewMode}
        setViewMode={handleRequestViewMode}
        isAudioGuideActive={isAudioGuideActive}
        setIsAudioGuideActive={setIsAudioGuideActive}
        fontSize={fontSize}
        setFontSize={setFontSize}
        onOpenSupport={() => setIsSupportModalOpen(true)}
        isKioskMode={isKioskMode}
        setIsKioskMode={setIsKioskMode}
      />

      {/* Main Container */}
      <main className="pb-16">
        {viewMode === 'staff' ? (
          <StaffDashboard onBackToCitizen={() => setViewMode('citizen')} />
        ) : viewMode === 'admin' ? (
          <AdminDashboard onBackToCitizen={() => setViewMode('citizen')} />
        ) : (
          <>
            {activeCitizenView === 'home' && (
              <CitizenHome
                onStartBooking={handleStartBooking}
                onOpenLookup={handleOpenLookup}
                onOpenSupport={() => setIsSupportModalOpen(true)}
                onSelectDepartmentDirect={handleSelectDepartmentDirect}
                onQuickKioskTicketCreated={handleTicketCreated}
                isAudioGuideActive={isAudioGuideActive}
              />
            )}

            {activeCitizenView === 'booking' && (
              <BookingWizard
                onTicketCreated={handleTicketCreated}
                onCancel={() => setActiveCitizenView('home')}
                isAudioGuideActive={isAudioGuideActive}
              />
            )}

            {activeCitizenView === 'lookup' && (
              <LookupTicket
                onBack={() => setActiveCitizenView('home')}
                onSelectTicket={(ticket) => setCreatedTicket(ticket)}
                isAudioGuideActive={isAudioGuideActive}
              />
            )}
          </>
        )}
      </main>

      {/* Password Authentication Modal */}
      <AuthPasswordModal
        isOpen={authModalTarget !== null}
        targetMode={authModalTarget}
        onClose={() => setAuthModalTarget(null)}
        onSuccess={handleAuthSuccess}
      />

      {/* Created Ticket Detail & Print Modal */}
      <TicketDetailModal
        ticket={createdTicket}
        onClose={() => setCreatedTicket(null)}
        isAudioGuideActive={isAudioGuideActive}
      />

      {/* Support & Hotline Assistance Modal */}
      <SupportModal
        isOpen={isSupportModalOpen}
        onClose={() => setIsSupportModalOpen(false)}
        isAudioGuideActive={isAudioGuideActive}
      />

      {/* Fixed Footer info */}
      <footer className="bg-slate-900 text-slate-400 text-xs sm:text-sm py-4 border-t border-slate-800 text-center">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            © 2026 {SOC_SON_HEALTH_CENTER.name} - Chuyển đổi số Y tế Cộng đồng.
          </span>
          <span>Hotline hỗ trợ: <strong className="text-yellow-400">{SOC_SON_HEALTH_CENTER.hotline}</strong></span>
        </div>
      </footer>
    </div>
  );
}
