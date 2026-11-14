import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-indigo-600 shadow-md text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center space-x-8">
            <Link to="/" className="text-xl font-bold tracking-wider">
              📚 Online Classroom
            </Link>
            <div className="hidden md:flex space-x-4">
              <Link to="/courses" className="hover:bg-indigo-700 px-3 py-2 rounded-md text-sm font-medium">
                Khóa học
              </Link>
              {user && user.role === 'student' && (
                <Link to="/student/my-courses" className="hover:bg-indigo-700 px-3 py-2 rounded-md text-sm font-medium">
                  Khóa học của tôi
                </Link>
              )}
              {user && user.role === 'teacher' && (
                <Link to="/teacher/courses" className="hover:bg-indigo-700 px-3 py-2 rounded-md text-sm font-medium">
                  Quản lý khóa học
                </Link>
              )}
              {user && user.role === 'admin' && (
                <Link to="/admin" className="hover:bg-indigo-700 px-3 py-2 rounded-md text-sm font-medium">
                  Trang Admin
                </Link>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-4">
                <span className="text-sm font-medium">
                  {user.name} <span className="bg-indigo-800 text-xs px-2 py-0.5 rounded uppercase">{user.role}</span>
                </span>
                <button
                  onClick={handleLogout}
                  className="bg-indigo-700 hover:bg-indigo-800 px-3 py-2 rounded-md text-sm font-medium transition"
                >
                  Đăng xuất
                </button>
              </div>
            ) : (
              <div className="space-x-2">
                <Link
                  to="/login"
                  className="hover:bg-indigo-700 px-3 py-2 rounded-md text-sm font-medium transition"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  className="bg-white text-indigo-600 hover:bg-gray-100 px-3 py-2 rounded-md text-sm font-medium transition"
                >
                  Đăng ký
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
