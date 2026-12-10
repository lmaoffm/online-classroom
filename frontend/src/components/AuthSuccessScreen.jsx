import React from 'react';
import { Check } from 'lucide-react';
import AuthPageShell from './AuthPageShell.jsx';

export default function AuthSuccessScreen({ title, message }) {
  return (
    <AuthPageShell>
      <div role="status" className="py-8 text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 ring-8 ring-emerald-50/60">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/25"><Check className="h-8 w-8" strokeWidth={3} /></div>
        </div>
        <p className="mt-8 text-xs font-bold uppercase tracking-[0.18em] text-emerald-600">Xác thực hoàn tất</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950">{title}</h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-500">{message}</p>
        <div className="mt-8 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700"><span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />Đang mở không gian học tập…</div>
      </div>
    </AuthPageShell>
  );
}
