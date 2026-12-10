import React from 'react';
import { GoogleLogin } from '@react-oauth/google';

function GoogleMark() {
  return <svg aria-hidden="true" viewBox="0 0 48 48" className="h-5 w-5"><path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.7-.4-4H24v7.6h11a9.4 9.4 0 0 1-4.1 6.2v5h6.6c3.9-3.6 6.1-8.9 6.1-14.8Z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.6-5c-1.8 1.2-4.1 1.9-6.9 1.9-5.3 0-9.8-3.6-11.4-8.4H5.8v5.1A20 20 0 0 0 24 44Z"/><path fill="#FBBC05" d="M12.6 27.7a12 12 0 0 1 0-7.4v-5.1H5.8a20 20 0 0 0 0 17.6l6.8-5.1Z"/><path fill="#EA4335" d="M24 11.9c3 0 5.7 1 7.8 3.1l5.9-5.9C34.1 5.8 29.5 4 24 4A20 20 0 0 0 5.8 15.2l6.8 5.1c1.6-4.8 6.1-8.4 11.4-8.4Z"/></svg>;
}

const configuredClientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();
const googleEnabled = configuredClientId.length > 20 && !/your_|placeholder|change_me/i.test(configuredClientId);

export default function GoogleAuthButton({ mode = 'signin', onSuccess, onError, disabled = false }) {
  if (!googleEnabled) {
    return (
      <div className="space-y-2">
        <button type="button" onClick={() => onError?.('Google chưa được cấu hình. Hãy thêm VITE_GOOGLE_CLIENT_ID vào frontend/.env và GOOGLE_CLIENT_ID vào backend/.env để bật đăng nhập.')} className="flex w-full cursor-pointer items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50 focus:outline-none focus:ring-4 focus:ring-indigo-500/10">
          <GoogleMark /> {mode === 'signup' ? 'Đăng ký với Google' : 'Đăng nhập với Google'}
        </button>
        <p className="text-center text-xs leading-5 text-amber-700">Google đang chờ cấu hình Client ID; nhấn nút để xem hướng dẫn.</p>
      </div>
    );
  }

  return (
    <div className={`flex min-h-11 justify-center transition-opacity ${disabled ? 'pointer-events-none opacity-50' : ''}`}>
      <GoogleLogin
        onSuccess={onSuccess}
        onError={onError}
        text={mode === 'signup' ? 'signup_with' : 'signin_with'}
        shape="rect"
        size="large"
        width="360"
        locale="vi"
      />
    </div>
  );
}
