import React, { useState, useEffect } from 'react';
import { Lock, Key, Eye, EyeOff, ShieldCheck, Settings, AlertCircle, CheckCircle2 } from 'lucide-react';

interface AuthPasswordModalProps {
  isOpen: boolean;
  targetMode: 'staff' | 'admin' | null;
  onClose: () => void;
  onSuccess: (mode: 'staff' | 'admin') => void;
}

export const DEFAULT_STAFF_PASS = '1234';
export const DEFAULT_ADMIN_PASS = '8888';

export const getStoredPassword = (mode: 'staff' | 'admin'): string => {
  const key = mode === 'staff' ? 'SOC_SON_STAFF_PASS' : 'SOC_SON_ADMIN_PASS';
  return localStorage.getItem(key) || (mode === 'staff' ? DEFAULT_STAFF_PASS : DEFAULT_ADMIN_PASS);
};

export const setStoredPassword = (mode: 'staff' | 'admin', newPass: string) => {
  const key = mode === 'staff' ? 'SOC_SON_STAFF_PASS' : 'SOC_SON_ADMIN_PASS';
  localStorage.setItem(key, newPass);
};

export const AuthPasswordModal: React.FC<AuthPasswordModalProps> = ({
  isOpen,
  targetMode,
  onClose,
  onSuccess,
}) => {
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  
  // Tab within modal: 'login' or 'change_password'
  const [activeTab, setActiveTab] = useState<'login' | 'change'>('login');

  // For changing password
  const [currentPassInput, setCurrentPassInput] = useState('');
  const [newPassInput, setNewPassInput] = useState('');
  const [confirmPassInput, setConfirmPassInput] = useState('');
  const [changeSuccessMessage, setChangeSuccessMessage] = useState('');

  useEffect(() => {
    if (isOpen) {
      setPasswordInput('');
      setErrorMessage('');
      setActiveTab('login');
      setCurrentPassInput('');
      setNewPassInput('');
      setConfirmPassInput('');
      setChangeSuccessMessage('');
      setShowPassword(false);
    }
  }, [isOpen, targetMode]);

  if (!isOpen || !targetMode) return null;

  const isStaff = targetMode === 'staff';
  const title = isStaff ? 'ĐĂNG NHẬP CÁN BỘ Y TẾ' : 'ĐĂNG NHẬP QUẢN TRỊ VIÊN';
  const description = isStaff
    ? 'Nhập mật khẩu truy cập hệ thống điều hành gọi số & quản lý khám bệnh'
    : 'Nhập mật khẩu truy cập trang cấu hình trạm & phân công bác sĩ';

  const defaultPassHint = isStaff ? DEFAULT_STAFF_PASS : DEFAULT_ADMIN_PASS;

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    const actualPass = getStoredPassword(targetMode);

    if (passwordInput.trim() === actualPass) {
      onSuccess(targetMode);
    } else {
      setErrorMessage('Mật khẩu không chính xác. Vui lòng thử lại!');
    }
  };

  const handleChangePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setChangeSuccessMessage('');

    const actualPass = getStoredPassword(targetMode);

    if (currentPassInput.trim() !== actualPass) {
      setErrorMessage('Mật khẩu hiện tại không đúng!');
      return;
    }

    if (!newPassInput.trim() || newPassInput.length < 4) {
      setErrorMessage('Mật khẩu mới phải có tối thiểu 4 ký tự!');
      return;
    }

    if (newPassInput !== confirmPassInput) {
      setErrorMessage('Xác nhận mật khẩu mới không trùng khớp!');
      return;
    }

    setStoredPassword(targetMode, newPassInput.trim());
    setChangeSuccessMessage('Đã cập nhật mật khẩu mới thành công!');
    setCurrentPassInput('');
    setNewPassInput('');
    setConfirmPassInput('');
    setTimeout(() => {
      setActiveTab('login');
      setChangeSuccessMessage('');
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className={`bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border-4 relative animate-in fade-in zoom-in-95 ${
        isStaff ? 'border-emerald-500' : 'border-purple-600'
      }`}>
        {/* Header Icon & Title */}
        <div className="text-center mb-6">
          <div className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center text-3xl shadow-lg mb-3 ${
            isStaff ? 'bg-emerald-100 text-emerald-800 border-2 border-emerald-300' : 'bg-purple-100 text-purple-900 border-2 border-purple-300'
          }`}>
            {isStaff ? '🏥' : '⚙️'}
          </div>

          <h3 className="text-2xl font-black text-slate-900">{title}</h3>
          <p className="text-xs font-bold text-slate-600 mt-1">{description}</p>
        </div>

        {/* Tab switch between Login and Change Password */}
        <div className="flex bg-slate-100 p-1 rounded-xl mb-6">
          <button
            type="button"
            onClick={() => {
              setActiveTab('login');
              setErrorMessage('');
            }}
            className={`flex-1 py-2 text-xs font-black rounded-lg transition ${
              activeTab === 'login'
                ? isStaff ? 'bg-emerald-600 text-white shadow' : 'bg-purple-600 text-white shadow'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            🔑 Nhập Mật Khẩu
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('change');
              setErrorMessage('');
            }}
            className={`flex-1 py-2 text-xs font-black rounded-lg transition ${
              activeTab === 'change'
                ? isStaff ? 'bg-emerald-600 text-white shadow' : 'bg-purple-600 text-white shadow'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            ⚙️ Tạo / Đổi Mật Khẩu
          </button>
        </div>

        {/* Error / Success Alerts */}
        {errorMessage && (
          <div className="p-3 bg-red-50 border-2 border-red-300 text-red-800 text-xs font-bold rounded-xl mb-4 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {changeSuccessMessage && (
          <div className="p-3 bg-emerald-50 border-2 border-emerald-300 text-emerald-800 text-xs font-bold rounded-xl mb-4 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{changeSuccessMessage}</span>
          </div>
        )}

        {/* Form 1: LOGIN */}
        {activeTab === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-black text-slate-800 uppercase mb-1">
                Mật Khẩu Truy Cập <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Nhập mật khẩu..."
                  autoFocus
                  required
                  className="w-full pl-10 pr-12 py-3.5 bg-slate-50 border-2 border-slate-300 rounded-xl font-bold text-slate-900 focus:border-blue-600 focus:bg-white text-base"
                />
                <Lock className="w-5 h-5 text-slate-400 absolute left-3 top-4" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5 p-1 text-slate-400 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Security Notice Box */}
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs font-extrabold text-amber-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0" />
              <span>
                Mật khẩu hệ thống được cấp riêng cho cán bộ y tế & quản trị viên trạm. Không chia sẻ mật khẩu cho người không có thẩm quyền.
              </span>
            </div>

            <div className="pt-2 flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 bg-slate-200 hover:bg-slate-300 text-slate-800 font-extrabold rounded-xl text-sm transition"
              >
                Hủy Bỏ
              </button>
              <button
                type="submit"
                className={`flex-1 py-3 font-black rounded-xl text-sm text-white shadow-lg transition flex items-center justify-center gap-2 ${
                  isStaff
                    ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200'
                    : 'bg-purple-600 hover:bg-purple-700 shadow-purple-200'
                }`}
              >
                <ShieldCheck className="w-5 h-5" />
                <span>Xác Nhận</span>
              </button>
            </div>
          </form>
        )}

        {/* Form 2: CHANGE PASSWORD */}
        {activeTab === 'change' && (
          <form onSubmit={handleChangePasswordSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-black text-slate-800 mb-1">
                Mật Khẩu Hiện Tại <span className="text-red-600">*</span>
              </label>
              <input
                type="password"
                value={currentPassInput}
                onChange={(e) => setCurrentPassInput(e.target.value)}
                placeholder="Nhập mật khẩu hiện tại"
                required
                className="w-full p-3 bg-slate-50 border-2 border-slate-300 rounded-xl font-bold text-slate-900 text-sm focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-black text-slate-800 mb-1">
                Mật Khẩu Mới <span className="text-red-600">*</span>
              </label>
              <input
                type="password"
                value={newPassInput}
                onChange={(e) => setNewPassInput(e.target.value)}
                placeholder="Tối thiểu 4 ký tự"
                required
                className="w-full p-3 bg-slate-50 border-2 border-slate-300 rounded-xl font-bold text-slate-900 text-sm focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-black text-slate-800 mb-1">
                Xác Nhận Mật Khẩu Mới <span className="text-red-600">*</span>
              </label>
              <input
                type="password"
                value={confirmPassInput}
                onChange={(e) => setConfirmPassInput(e.target.value)}
                placeholder="Nhập lại mật khẩu mới"
                required
                className="w-full p-3 bg-slate-50 border-2 border-slate-300 rounded-xl font-bold text-slate-900 text-sm focus:border-blue-600"
              />
            </div>

            <div className="pt-2 flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 bg-slate-200 hover:bg-slate-300 text-slate-800 font-extrabold rounded-xl text-sm transition"
              >
                Hủy Bỏ
              </button>
              <button
                type="submit"
                className={`flex-1 py-3 font-black rounded-xl text-sm text-white shadow-lg transition flex items-center justify-center gap-2 ${
                  isStaff ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-purple-600 hover:bg-purple-700'
                }`}
              >
                <Key className="w-5 h-5" />
                <span>Lưu Mật Khẩu Mới</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
