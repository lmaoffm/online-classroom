import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { courseApi, categoryApi } from '../api/index.js';
import { BookOpen, GraduationCap, ShieldCheck, ArrowRight, Sparkles, Compass } from 'lucide-react';

export default function Home() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      courseApi.getCourses({ limit: 6 }).catch(() => ({ data: { data: [] } })),
      categoryApi.getCategories().catch(() => ({ data: { data: [] } }))
    ]).then(([cRes, catRes]) => {
      setCourses(cRes.data.data || []);
      setCategories(catRes.data.data || []);
    }).finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900">
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 text-white py-24 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center space-x-2 bg-indigo-500/20 border border-indigo-400/30 px-4 py-1.5 rounded-full text-indigo-300 text-sm font-medium mb-8">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>Nền tảng Lớp học Trực tuyến Thông minh & Toàn diện</span>
          </div>
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight max-w-5xl mx-auto leading-tight">
            Nâng tầm tri thức cùng <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-sky-300 to-emerald-400">Online Classroom</span>
          </h1>
          <p className="mt-6 max-w-3xl mx-auto text-lg sm:text-xl text-slate-300 font-normal leading-relaxed">
            Môi trường học tập số toàn diện dành cho sinh viên, giảng viên và quản trị viên. Kết nối bài giảng, tài liệu, nộp bài tập và chấm điểm minh bạch.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-4">
            <Link to="/courses" className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 text-base font-semibold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg transition">
              <Compass className="mr-2 w-5 h-5" /><span>Khám phá khóa học</span><ArrowRight className="ml-2 w-5 h-5" />
            </Link>
            {!user ? (
              <Link to="/register" className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 border border-slate-700 text-base font-semibold rounded-xl text-slate-200 bg-slate-800/80 hover:bg-slate-800 hover:text-white transition">
                Đăng ký tài khoản ngay
              </Link>
            ) : (
              <Link to={user.role === 'student' ? '/student/my-courses' : user.role === 'teacher' ? '/teacher/courses' : '/admin'} className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 border border-slate-700 text-base font-semibold rounded-xl text-slate-200 bg-slate-800/80 hover:bg-slate-800 hover:text-white transition">
                Vào bảng điều khiển của tôi
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">Đào tạo chất lượng cao</span>
              <h2 className="text-3xl font-extrabold text-slate-900 mt-2">Khóa học nổi bật</h2>
            </div>
            <Link to="/courses" className="text-indigo-600 hover:text-indigo-700 font-bold flex items-center space-x-1 text-sm">
              <span>Xem tất cả</span><ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          {loading ? (
            <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div></div>
          ) : courses.length === 0 ? (
            <div className="text-center py-16 bg-slate-50 rounded-2xl border border-slate-200"><p className="text-slate-500 font-medium">Hiện chưa có khóa học nào.</p></div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {courses.map((course) => (
                <div key={course._id} className="bg-slate-50 rounded-2xl border border-slate-200 hover:border-indigo-500 hover:shadow-lg transition flex flex-col justify-between overflow-hidden">
                  <div className="p-6">
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-indigo-100 text-indigo-800">{course.category?.name || 'Tổng hợp'}</span>
                    <h3 className="text-xl font-bold text-slate-900 mt-3 mb-2 line-clamp-1">{course.title}</h3>
                    <p className="text-slate-600 text-sm line-clamp-3 mb-4 leading-relaxed">{course.description}</p>
                  </div>
                  <div className="px-6 py-4 bg-white border-t border-slate-200 flex justify-between items-center">
                    <Link to={`/courses/${course._id}`} className="text-indigo-600 font-bold text-sm flex items-center space-x-1"><span>Xem chi tiết</span><ArrowRight className="w-4 h-4" /></Link>
                    <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-md">Đang mở</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

