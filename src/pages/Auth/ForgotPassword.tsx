import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authApi } from '@/api';
import AuthLayout from './sections/AuthLayout';
import AuthInput from './sections/AuthInput';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    if (!email.trim()) {
      setError('Vui lòng nhập email đã đăng ký.');
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.forgotPassword({ email: email.trim() });
      setMessage(
        res.message ||
          'Nếu email tồn tại trong hệ thống, hướng dẫn đặt lại mật khẩu đã được gửi.'
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể gửi yêu cầu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Khôi phục tài khoản"
      title="Quên mật khẩu."
      subtitle="Nhập email đăng ký để nhận hướng dẫn đặt lại mật khẩu."
      quote="Đất qua lửa sẽ bền, mật khẩu quên rồi vẫn lấy lại được."
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <AuthInput
          id="email"
          name="email"
          type="email"
          label="Email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError(null);
          }}
          disabled={loading}
          autoFocus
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
          {loading ? 'Đang gửi…' : 'Gửi hướng dẫn'}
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
