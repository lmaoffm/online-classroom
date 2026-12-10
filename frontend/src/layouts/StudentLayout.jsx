import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { 
  BookOpen, Compass, GraduationCap, FileText, Award, 
  LogOut, Menu, X, ChevronRight, Sparkles, ChevronsLeft, ChevronsRight
} from 'lucide-react';
import NotificationBell from '../components/NotificationBell.jsx';


export default function StudentLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Bật/tắt sidebar trên desktop: khi tắt thì ẩn hẳn toàn bộ menu (không còn icon nào lộ ra),
  // chỉ còn 1 nút mũi tên nhỏ để mở lại. Nhớ lựa chọn qua các lần tải lại trang.
  const [collapsed, setCollapsed] = useState(() => {
    try { return localStorage.getItem('oc_sidebar_collapsed') === '1'; } catch { return false; }
  });
  useEffect(() => {
    try { localStorage.setItem('oc_sidebar_collapsed', collapsed ? '1' : '0'); } catch {}
  }, [collapsed]);

  const handleLogout = () => { logout(); navigate('/login'); };

  const navItems = [
    { label: 'Khám phá khóa học', path: '/courses', icon: Compass },
    { label: 'Khóa học của tôi', path: '/student/my-courses', icon: GraduationCap },
    { label: 'Bài tập & Nộp bài', path: '/student/assignments', icon: FileText },
    { label: 'Kết quả học tập', path: '/student/results', icon: Award },
  ];

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(`${path}/`);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 h-16 flex items-center justify-between px-4 sm:px-8 shadow-xs">
        <div className="flex items-center space-x-4">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100">
            {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
          <Link to="/student/my-courses" className="flex items-center space-x-3 group">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-md">
              <BookOpen className="w-5 h-5" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-slate-900 hidden sm:inline">
              Online <span className="text-indigo-600">Classroom</span>
            </span>
            <span className="text-xs bg-indigo-50 text-indigo-700 font-bold px-2 py-0.5 rounded-full border border-indigo-200">
              Học viên
            </span>
          </Link>
        </div>
        <div className="flex items-center space-x-4">
          <NotificationBell />
          <div className="flex items-center space-x-3 bg-slate-100 px-3.5 py-1.5 rounded-full border border-slate-200">
            <div className="w-7 h-7 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-bold uppercase">
              {user?.name ? user.name.charAt(0) : 'S'}
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-xs font-bold text-slate-800 leading-none">{user?.name || 'Học viên'}</p>
              <p className="text-[10px] text-indigo-600 uppercase font-semibold mt-0.5">Sinh viên</p>
            </div>
          </div>
          <button onClick={handleLogout} className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition" title="Đăng xuất">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>
      <div className="flex-1 flex overflow-hidden">
        <aside className={`hidden md:flex ${collapsed ? 'w-12' : 'w-64'} bg-white border-r border-slate-200 flex-col shrink-0 transition-all duration-200`}>
          <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-end'} px-2 pt-3`}>
            <button
              onClick={() => setCollapsed((c) => !c)}
              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
              title={collapsed ? 'Mở rộng menu' : 'Ẩn menu'}
            >
              {collapsed ? <ChevronsRight className="w-4 h-4" /> : <ChevronsLeft className="w-4 h-4" />}
            </button>
          </div>
          {!collapsed && (
            <div className="p-4 pt-1 space-y-1.5 flex-1">
              <div className="px-3 py-2 text-[11px] font-bold tracking-wider text-slate-400 uppercase">Menu học tập</div>
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${active ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}
                  >
                    <div className="flex items-center space-x-3">
                      <Icon className={`w-5 h-5 shrink-0 ${active ? 'text-white' : 'text-slate-500'}`} />
                      <span>{item.label}</span>
                    </div>
                    {active && <ChevronRight className="w-4 h-4 text-indigo-200" />}
                  </Link>
                );
              })}
            </div>
          )}
        </aside>
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <div className="fixed inset-0 bg-slate-900/50" onClick={() => setSidebarOpen(false)}></div>
            <div className="relative w-72 bg-white h-full shadow-2xl flex flex-col z-10">
              <div className="p-4 border-b flex justify-between items-center"><span className="font-bold">Menu học tập</span><button onClick={() => setSidebarOpen(false)}><X className="w-5 h-5" /></button></div>
              <div className="p-4 space-y-2">
                {navItems.map((item) => (
                  <Link key={item.path} to={item.path} onClick={() => setSidebarOpen(false)} className="flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-100">
                    <item.icon className="w-5 h-5" /><span>{item.label}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
        <main className="flex-1 overflow-y-auto bg-slate-50 p-4 sm:p-8"><Outlet /></main>
      </div>
    </div>
  );
}
