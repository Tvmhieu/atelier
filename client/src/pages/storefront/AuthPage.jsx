import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const AuthPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, register, user } = useAuth();

  const [isLoginTab, setIsLoginTab] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [isForgotMode, setIsForgotMode] = useState(false);
  const [forgotStep, setForgotStep] = useState('email'); // 'email' (nhập email) | 'otp' (nhập mã OTP)
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    try {
      setLoading(true);
      const res = await api.post('/auth/forgot-password', { email });
      setNotice(res.message);
      setForgotStep('otp');
    } catch (err) {
      setError(err.message || 'Không thể gửi mã OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    try {
      setLoading(true);
      const res = await api.post('/auth/reset-password', { email, otp, newPassword });
      setNotice(res.message);
      setIsForgotMode(false);
      setForgotStep('email');
      setOtp('');
      setNewPassword('');
      setIsLoginTab(true);
    } catch (err) {
      setError(err.message || 'Không thể đặt lại mật khẩu.');
    } finally {
      setLoading(false);
    }
  };

  // Trạng thái biểu mẫu
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  // Nếu đã đăng nhập, chuyển hướng ngay
  if (user) {
    if (user.role === 'admin' || user.role === 'staff') {
      navigate('/admin');
    } else {
      navigate('/account');
    }
  }

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await login(email, password);
      if (res.success) {
        if (res.user.role === 'admin' || res.user.role === 'staff') {
          navigate('/admin');
        } else {
          const redirectPath = location.state?.from || '/account';
          navigate(redirectPath);
        }
      }
    } catch (err) {
      setError(err.message || 'Đăng nhập không thành công.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await register({ name, email, password, phone });
      if (res.success) {
        navigate('/account');
      }
    } catch (err) {
      setError(err.message || 'Đăng ký tài khoản không thành công.');
    } finally {
      setLoading(false);
    }
  };

  // Điền nhanh thông tin tài khoản demo
  const fillCredentials = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setIsLoginTab(true);
  };

  const quickLoginAs = async (demoEmail, demoPassword) => {
    setError(null);
    setLoading(true);
    try {
      const res = await login(demoEmail, demoPassword);
      if (res.success) {
        if (res.user.role === 'admin' || res.user.role === 'staff') {
          navigate('/admin');
        } else {
          navigate('/account');
        }
      }
    } catch (err) {
      setError(err.message || 'Đăng nhập không thành công.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="bg-surface-container-lowest border border-surface-container rounded-sm p-6 sm:p-8 shadow-sm space-y-6">
        {/* Phần đầu thương hiệu */}
        <div className="text-center space-y-2">
          <span className="font-label-caps text-label-caps uppercase text-secondary tracking-[0.25em] font-semibold">
            ATELIER PRIVATE ACCESS
          </span>
          <h1 className="font-editorial-serif text-3xl uppercase tracking-tight text-on-surface">
            {isLoginTab ? 'Đăng Nhập Thành Viên' : 'Đăng Ký Tài Khoản'}
          </h1>
          <p className="text-body-sm text-on-surface-variant">
            {isLoginTab
              ? 'Truy cập để quản lý đơn may đo và tích lũy ưu đãi VIP.'
              : 'Gia nhập để nhận đặc quyền riêng từ các Giám đốc Nghệ thuật.'}
          </p>
        </div>

        {/* Thanh chuyển đổi tab */}
        <div className="flex border-b border-surface-container">
          <button
            type="button"
            onClick={() => { setIsLoginTab(true); setError(null); }}
            className={`flex-1 pb-3 font-label-caps text-body-sm uppercase tracking-wider transition-colors text-center ${
              isLoginTab
                ? 'text-primary font-bold border-b-2 border-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Đăng Nhập
          </button>
          <button
            type="button"
            onClick={() => { setIsLoginTab(false); setError(null); }}
            className={`flex-1 pb-3 font-label-caps text-body-sm uppercase tracking-wider transition-colors text-center ${
              !isLoginTab
                ? 'text-primary font-bold border-b-2 border-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Đăng Ký Mới
          </button>
        </div>

        {error && (
          <div className="p-3 bg-error-container text-on-error-container rounded text-body-sm flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]">error</span>
            <span>{error}</span>
          </div>
        )}

        {notice && (
          <div className="p-3 bg-emerald-500/15 text-emerald-900 rounded text-body-sm flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]">check_circle</span>
            <span>{notice}</span>
          </div>
        )}

        {/* Luồng quên mật khẩu */}
        {isForgotMode ? (
          forgotStep === 'email' ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <p className="text-body-sm text-on-surface-variant">
                Nhập email tài khoản của bạn để nhận mã OTP 6 số khôi phục mật khẩu.
              </p>
              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                  Địa Chỉ Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="name@example.com"
                  className="w-full bg-surface-container px-3.5 py-2.5 rounded text-body-sm text-on-surface focus:outline-none border border-transparent focus:border-outline"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full btn-atelier-primary py-3.5 text-center text-xs font-bold"
              >
                {loading ? 'Đang Gửi OTP...' : 'GỬI MÃ OTP QUA EMAIL'}
              </button>
              <button
                type="button"
                onClick={() => { setIsForgotMode(false); setError(null); setNotice(null); }}
                className="w-full text-center text-body-sm text-on-surface-variant hover:text-on-surface underline"
              >
                Quay lại Đăng nhập
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                  Mã OTP (6 chữ số)
                </label>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  required
                  maxLength={6}
                  placeholder="123456"
                  className="w-full bg-surface-container px-3.5 py-2.5 rounded text-body-sm text-on-surface tracking-widest font-bold focus:outline-none border border-transparent focus:border-outline"
                />
              </div>
              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                  Mật Khẩu Mới
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={6}
                  placeholder="Ít nhất 6 ký tự"
                  className="w-full bg-surface-container px-3.5 py-2.5 rounded text-body-sm text-on-surface focus:outline-none border border-transparent focus:border-outline"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full btn-atelier-primary py-3.5 text-center text-xs font-bold"
              >
                {loading ? 'Đang Cập Nhật...' : 'XÁC NHẬN ĐỔI MẬT KHẨU'}
              </button>
              <button
                type="button"
                onClick={() => { setForgotStep('email'); setError(null); }}
                className="w-full text-center text-body-sm text-on-surface-variant hover:text-on-surface underline"
              >
                Gửi lại mã OTP
              </button>
            </form>
          )
        ) : isLoginTab ? (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                Địa Chỉ Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="name@example.com"
                className="w-full bg-surface-container px-3.5 py-2.5 rounded text-body-sm text-on-surface focus:outline-none border border-transparent focus:border-outline"
              />
            </div>

            <div>
              <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                Mật Khẩu
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full bg-surface-container px-3.5 py-2.5 rounded text-body-sm text-on-surface focus:outline-none border border-transparent focus:border-outline"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => { setIsForgotMode(true); setForgotStep('email'); setError(null); setNotice(null); }}
                className="text-[12px] text-secondary hover:underline font-medium"
              >
                Quên mật khẩu?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-atelier-primary py-3.5 text-center text-xs font-bold"
            >
              {loading ? 'Đang Đăng Nhập...' : 'ĐĂNG NHẬP VÀO ATELIER'}
            </button>
          </form>
        ) : (
          /* Biểu mẫu đăng ký */
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            <div>
              <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                Họ và Tên
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Ví dụ: Trần Khánh Linh"
                className="w-full bg-surface-container px-3.5 py-2.5 rounded text-body-sm text-on-surface focus:outline-none border border-transparent focus:border-outline"
              />
            </div>

            <div>
              <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                Địa Chỉ Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="name@example.com"
                className="w-full bg-surface-container px-3.5 py-2.5 rounded text-body-sm text-on-surface focus:outline-none border border-transparent focus:border-outline"
              />
            </div>

            <div>
              <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                Số Điện Thoại
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0912 345 678"
                className="w-full bg-surface-container px-3.5 py-2.5 rounded text-body-sm text-on-surface focus:outline-none border border-transparent focus:border-outline"
              />
            </div>

            <div>
              <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                Mật Khẩu (Tối thiểu 6 ký tự)
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                placeholder="••••••••"
                className="w-full bg-surface-container px-3.5 py-2.5 rounded text-body-sm text-on-surface focus:outline-none border border-transparent focus:border-outline"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-atelier-primary py-3.5 text-center text-xs font-bold"
            >
              {loading ? 'Đang Tạo Tài Khoản...' : 'HOÀN TẤT ĐĂNG KÝ'}
            </button>
          </form>
        )}

        {/* Chuyển nhanh tài khoản demo */}
        <div className="pt-4 border-t border-surface-container space-y-3">
          <div className="flex items-center gap-2 justify-center">
            <span className="w-2 h-2 rounded-full bg-secondary animate-pulse"></span>
            <span className="font-label-caps text-[10px] text-secondary uppercase tracking-widest font-bold">
              Đăng Nhập Thử Nghiệm Nhanh (1-Click)
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px] font-label-caps">
            <button
              type="button"
              onClick={() => quickLoginAs('admin@atelier.vn', 'admin123456')}
              className="p-2.5 bg-primary text-on-primary hover:bg-secondary rounded text-center transition-colors shadow-sm flex flex-col items-center justify-center gap-0.5"
            >
              <span className="font-bold">👑 Admin Back-Office</span>
              <span className="text-[9px] opacity-80">Quản trị toàn hệ thống</span>
            </button>
            <button
              type="button"
              onClick={() => quickLoginAs('linh.tran@gmail.com', 'customer123456')}
              className="p-2.5 bg-surface-container hover:bg-surface-container-high rounded text-on-surface text-center transition-colors border border-surface-container-high flex flex-col items-center justify-center gap-0.5"
            >
              <span className="font-bold">🛍️ Khách Hàng VIP</span>
              <span className="text-[9px] text-on-surface-variant">Xem hồ sơ & đơn hàng</span>
            </button>
          </div>

          <p className="text-[10px] text-center text-outline font-label-caps">
            Hoặc nhập tài khoản thành viên của bạn vào biểu mẫu ở trên và bấm &ldquo;ĐĂNG NHẬP VÀO ATELIER&rdquo;.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
