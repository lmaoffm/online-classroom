import React from 'react';
import { BookOpen, BookOpenCheck, ShieldCheck, Sparkles } from 'lucide-react';

export default function AuthPageShell({ children, compact = false }) {
  return (
    <main className={`min-h-[calc(100vh-4rem)] bg-[#f5f7fc] px-4 sm:px-6 lg:flex lg:items-center ${compact ? 'py-3 lg:py-3' : 'py-8 lg:py-12'}`}>
      <div className="mx-auto grid w-full max-w-6xl items-stretch gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
        <aside className="relative hidden min-h-[650px] overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-700 p-10 text-white shadow-2xl shadow-indigo-900/15 lg:flex lg:flex-col lg:justify-between">
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border-[42px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-violet-400/20 blur-2xl" />
          <div className="relative flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/20"><BookOpen className="h-6 w-6" /></div>
            <span className="text-lg font-extrabold tracking-tight">Online <span className="text-indigo-200">Classroom</span></span>
          </div>
          <div className="relative max-w-lg">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-indigo-100 ring-1 ring-white/15"><Sparkles className="h-3.5 w-3.5" /> Không gian học tập của bạn</p>
            <h1 className="text-4xl font-black leading-tight tracking-tight xl:text-5xl">Học theo cách của bạn. Tiến xa mỗi ngày.</h1>
            <p className="mt-5 max-w-md text-base leading-7 text-indigo-100">Một nơi để khám phá khóa học, kết nối với giảng viên và theo dõi từng bước tiến bộ.</p>
            <div className="mt-10 space-y-3">
              <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm"><BookOpenCheck className="h-5 w-5 shrink-0 text-indigo-100" /><span className="text-sm font-medium">Tài liệu, bài tập và kết quả ở cùng một nơi</span></div>
              <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm"><ShieldCheck className="h-5 w-5 shrink-0 text-indigo-100" /><span className="text-sm font-medium">Tài khoản và quyền truy cập được bảo vệ</span></div>
            </div>
          </div>
          <p className="relative text-xs font-medium text-indigo-200">© 2026 Online Classroom · Cùng bạn xây dựng tri thức</p>
        </aside>
        <section className="flex items-center justify-center">
          <div className={`w-full max-w-xl rounded-[2rem] border border-slate-200/80 bg-white shadow-xl shadow-slate-900/[0.06] ${compact ? 'p-4 sm:p-6 lg:p-6' : 'p-6 sm:p-9 lg:p-10'}`}>{children}</div>
        </section>
      </div>
    </main>
  );
}
