import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { ArrowRight, BookOpen, GraduationCap, Lock, Mail, Presentation, UserRound } from 'lucide-react';
import AuthPageShell from '../../components/AuthPageShell.jsx';
import GoogleAuthButton from '../../components/GoogleAuthButton.jsx';
import AuthSuccessScreen from '../../components/AuthSuccessScreen.jsx';

const inputClass = 'block w-full rounded-xl border-2 border-white bg-white py-2.5 pl-11 pr-4 text-sm text-slate-900 shadow-[0_0_0_1px_#cbd5e1] outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:shadow-none focus:ring-4 focus:ring-indigo-500/10';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const { register, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const finishRegistration = async (user) => {
    setSuccess(`Chào mừng ${user.name}! Tài khoản của bạn đã sẵn sàng.`);
    await new Promise((resolve) => window.setTimeout(resolve, 700));
    navigate(user.role === 'teacher' ? '/teacher/courses' : '/student/my-courses');
  };

  if (success) return <AuthSuccessScreen title="Tạo tài khoản thành công" message={success} />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await finishRegistration(await register(name, email, password, role));
    } catch (err) {
      setError(err.response?.data?.message || 'Đăng ký thất bại. Vui lòng kiểm tra lại thông tin.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await finishRegistration(await loginWithGoogle(credentialResponse.credential));
    } catch (err) {
      setError(err.response?.data?.message || 'Đăng ký bằng Google thất bại. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthPageShell compact>
      <div className="mb-3 text-center sm:text-left">
        <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/20 sm:mx-0"><BookOpen className="h-4 w-4" /></div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Bắt đầu hành trình</p>
        <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-950">Tạo tài khoản</h2>
        <p className="mt-1 text-sm leading-5 text-slate-500">Tham gia lớp học, học cùng giảng viên và lưu lại tiến độ.</p>
      </div>

      {error && <div role="alert" className="mb-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-700">{error}</div>}

      <form className="mt-3 space-y-2" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="register-name" className="mb-1 block text-sm font-semibold text-slate-700">Họ và tên</label>
          <div className="relative"><UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" /><input id="register-name" type="text" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} className={inputClass} /></div>
        </div>
        <div>
          <label htmlFor="register-email" className="mb-1 block text-sm font-semibold text-slate-700">Email</label>
          <div className="relative"><Mail className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" /><input id="register-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} /></div>
        </div>
        <div>
          <label htmlFor="register-password" className="mb-1 block text-sm font-semibold text-slate-700">Mật khẩu <span className="font-normal text-slate-400">· ít nhất 6 ký tự</span></label>
          <div className="relative"><Lock className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" /><input id="register-password" type="password" autoComplete="new-password" minLength={6} required value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} /></div>
        </div>

        <fieldset>
          <legend className="mb-1 text-sm font-semibold text-slate-700">Tôi tham gia với vai trò</legend>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" aria-pressed={role === 'student'} onClick={() => setRole('student')} className={`flex items-center gap-2 rounded-xl border p-2.5 text-left text-sm transition ${role === 'student' ? 'border-indigo-500 bg-indigo-50 text-indigo-800 ring-2 ring-indigo-500/10' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}><GraduationCap className="h-5 w-5 shrink-0" /><span className="font-semibold">Sinh viên</span></button>
            <button type="button" aria-pressed={role === 'teacher'} onClick={() => setRole('teacher')} className={`flex items-center gap-2 rounded-xl border p-2.5 text-left text-sm transition ${role === 'teacher' ? 'border-indigo-500 bg-indigo-50 text-indigo-800 ring-2 ring-indigo-500/10' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}><Presentation className="h-5 w-5 shrink-0" /><span className="font-semibold">Giảng viên</span></button>
          </div>
          <p className="mt-1 text-xs text-slate-400">Đăng ký bằng Google sẽ tạo tài khoản Sinh viên.</p>
        </fieldset>

        <button type="submit" disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 disabled:cursor-wait disabled:opacity-60">
          {loading ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />Đang tạo tài khoản…</> : <>Tạo tài khoản<ArrowRight className="h-4 w-4" /></>}
        </button>
      </form>

      <div className="mt-3 space-y-3">
        <div className="relative py-0.5"><div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200" /></div><div className="relative flex justify-center"><span className="bg-white px-3 text-xs font-semibold text-slate-400">hoặc đăng ký bằng Google</span></div></div>
        <GoogleAuthButton mode="signup" onSuccess={handleGoogleSuccess} onError={(message) => setError(message || 'Google không thể xác thực lúc này. Vui lòng thử lại.')} disabled={loading} />
      </div>

      <p className="mt-3 border-t border-slate-100 pt-3 text-center text-sm text-slate-500">Đã có tài khoản? <Link to="/login" className="font-bold text-indigo-600 hover:text-indigo-700">Đăng nhập</Link></p>
    </AuthPageShell>
  );
}
