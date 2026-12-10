import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { ArrowRight, BookOpen, Lock, Mail } from 'lucide-react';
import AuthPageShell from '../../components/AuthPageShell.jsx';
import GoogleAuthButton from '../../components/GoogleAuthButton.jsx';
import AuthSuccessScreen from '../../components/AuthSuccessScreen.jsx';

const inputClass = 'block w-full rounded-xl border-2 border-white bg-white py-3.5 pl-11 pr-4 text-sm text-slate-900 shadow-[0_0_0_1px_#cbd5e1] outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:shadow-none focus:ring-4 focus:ring-indigo-500/10';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const goByRole = (user) => {
    if (user.role === 'admin') navigate('/admin');
    else if (user.role === 'teacher') navigate('/teacher/courses');
    else navigate('/student/my-courses');
  };

  const finishLogin = async (user) => {
    setSuccess(`Xin chào ${user.name}! Bạn đã đăng nhập thành công.`);
    await new Promise((resolve) => window.setTimeout(resolve, 700));
    goByRole(user);
  };

  if (success) return <AuthSuccessScreen title="Đăng nhập thành công" message={success} />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await finishLogin(await login(email, password));
    } catch (err) {
      setError(err.response?.data?.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await finishLogin(await loginWithGoogle(credentialResponse.credential));
    } catch (err) {
      setError(err.response?.data?.message || 'Đăng nhập bằng Google thất bại. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthPageShell>
      <div className="mb-7 text-center sm:text-left">
        <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/20 sm:mx-0"><BookOpen className="h-6 w-6" /></div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Chào mừng trở lại</p>
        <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-950">Đăng nhập tài khoản</h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">Tiếp tục học tập và theo dõi tiến độ của bạn.</p>
      </div>

      {error && <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</div>}

      <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="login-email" className="mb-1.5 block text-sm font-semibold text-slate-700">Email</label>
          <div className="relative"><Mail className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" /><input id="login-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} /></div>
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between"><label htmlFor="login-password" className="text-sm font-semibold text-slate-700">Mật khẩu</label></div>
          <div className="relative"><Lock className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" /><input id="login-password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} /></div>
        </div>
        <button type="submit" disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 disabled:cursor-wait disabled:opacity-60">
          {loading ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />Đang xác thực…</> : <>Đăng nhập<ArrowRight className="h-4 w-4" /></>}
        </button>
      </form>

      <div className="mt-5 space-y-4">
        <div className="relative py-1"><div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200" /></div><div className="relative flex justify-center"><span className="bg-white px-3 text-xs font-semibold text-slate-400">hoặc đăng nhập bằng Google</span></div></div>
        <GoogleAuthButton mode="signin" onSuccess={handleGoogleSuccess} onError={(message) => setError(message || 'Google không thể xác thực lúc này. Vui lòng thử lại.')} disabled={loading} />
      </div>

      <p className="mt-7 border-t border-slate-100 pt-5 text-center text-sm text-slate-500">Chưa có tài khoản? <Link to="/register" className="font-bold text-indigo-600 hover:text-indigo-700">Tạo tài khoản miễn phí</Link></p>
    </AuthPageShell>
  );
}
