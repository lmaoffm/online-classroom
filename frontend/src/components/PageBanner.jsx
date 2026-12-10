import React from 'react';

// Banner đầu trang dùng chung cho 3 giao diện (Admin/Teacher/Student), mỗi giao diện 1 màu accent
// riêng để vẫn nhất quán với sidebar/navbar đã có, đồng thời lấp khoảng trống phía trên trang
// bằng lời chào theo thời gian trong ngày + icon minh họa lớn mờ (thay vì chỉ 1 dòng nhãn nhỏ).
const ACCENTS = {
  sky: { bg: 'bg-sky-600', shadow: 'shadow-sky-900/15' },
  emerald: { bg: 'bg-emerald-600', shadow: 'shadow-emerald-900/15' },
  indigo: { bg: 'bg-indigo-600', shadow: 'shadow-indigo-900/15' },
};

function getGreeting() {
  const h = new Date().getHours();
  if (h < 11) return 'Chào buổi sáng';
  if (h < 13) return 'Chào buổi trưa';
  if (h < 18) return 'Chào buổi chiều';
  return 'Chào buổi tối';
}

export default function PageBanner({ accent = 'sky', icon: Icon, name, title, subtitle, children }) {
  const a = ACCENTS[accent] || ACCENTS.sky;
  return (
    <div className={`relative overflow-hidden rounded-3xl ${a.bg} px-6 sm:px-8 py-7 sm:py-8 mb-6 text-white shadow-xl ${a.shadow}`}>
      {Icon && (
        <Icon
          className="pointer-events-none absolute -right-6 -bottom-10 w-48 h-48 text-white/10 -rotate-12"
          strokeWidth={1.1}
        />
      )}
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5">
        <div>
          <p className="text-white/70 text-sm font-medium">{getGreeting()}{name ? `, ${name}` : ''}</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">{title}</h1>
          {subtitle && <p className="text-white/80 text-sm mt-2 max-w-xl leading-relaxed">{subtitle}</p>}
        </div>
        {children && <div className="shrink-0 relative z-10">{children}</div>}
      </div>
    </div>
  );
}
