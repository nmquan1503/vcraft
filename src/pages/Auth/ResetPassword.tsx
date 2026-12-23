import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { authApi } from '@/api';
import AuthLayout from './sections/AuthLayout';
import AuthInput from './sections/AuthInput';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const [token, setToken] = useState(searchParams.get('token') ?? '');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    if (!token.trim() || newPassword.length < 6) {
      setError('Vui lòng nhập mã token và mật khẩu mới tối thiểu 6 ký tự.');
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.resetPassword({
        token: token.trim(),
        newPassword,
      });
      setMessage(res.message || 'Đặt lại mật khẩu thành công.');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Mã token không hợp lệ hoặc đã hết hạn.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Khôi phục tài khoản"
      title="Đặt lại mật khẩu."
      subtitle="Nhập mã xác nhận từ email và mật khẩu mới của bạn."
      quote="Mỗi mẻ gốm mới bắt đầu từ sự cẩn trọng."
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <AuthInput
          id="token"
          name="token"
          type="text"
          label="Mã xác nhận (Token)"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          disabled={loading}
        />

        <AuthInput
          id="newPassword"
          name="newPassword"
          type="password"
          label="Mật khẩu mới"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          disabled={loading}
        />

        {error && (
          <p className="text-xs text-red-700 bg-red-600/5 border border-red-600/20 px-3 py-2">
            {error}
          </p>
        )}
        {message && (
          <p className="text-xs text-green-800 bg-green-700/10 border border-green-700/20 px-3 py-2">
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#1f1b18] text-[#f6f1ea] rounded-full py-3 text-[11px] uppercase tracking-widest hover:bg-[#b45f3c] disabled:opacity-50 transition-colors"
        >
          {loading ? 'Đang cập nhật…' : 'Cập nhật mật khẩu'}
        </button>

        <p className="text-center text-xs text-[#1f1b18]/55 pt-2">
          <Link to="/login" className="text-[#b45f3c] hover:underline">
            ← Quay lại đăng nhập
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
