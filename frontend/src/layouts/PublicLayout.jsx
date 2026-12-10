import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';


export default function PublicLayout() {
  const { pathname } = useLocation();
  const isAuthPage = pathname === '/login' || pathname === '/register';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900">
      <Navbar />
      <main className="flex-grow">
        <Outlet />
      </main>
      {!isAuthPage && <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center text-center sm:text-left">
          <div className="flex items-center space-x-2 text-white font-bold text-lg mb-4 sm:mb-0">
            <span>📚 Online Classroom MERN</span>
          </div>
          <p className="text-sm">© 2026 Online Classroom Platform. Nền tảng học tập trực tuyến cao cấp.</p>
        </div>
      </footer>}
    </div>
  );
}
