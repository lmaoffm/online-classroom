import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { courseApi, categoryApi, enrollmentApi } from '../../api/index.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { Search, ArrowRight, ChevronLeft, ChevronRight, BookOpen } from 'lucide-react';

export default function CourseList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [myEnrollments, setMyEnrollments] = useState([]);

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const page = parseInt(searchParams.get('page') || '1', 10);
  const { user } = useAuth();

  useEffect(() => {
    categoryApi.getCategories().then((res) => setCategories(res.data.data)).catch(console.error);
  }, []);

  useEffect(() => {
    setLoading(true);
    courseApi.getCourses({ search, category, page, limit: 9 })
      .then((res) => {
        setCourses(res.data.data);
        setPagination(res.data.pagination);
      })
      .catch(console.error)
      .finally(() => setLoading(false));

    if (user && user.role === 'student') {
      enrollmentApi.getMyEnrollments().then((res) => {
        setMyEnrollments(res.data.data.map((i) => i.course?._id).filter(Boolean));
      }).catch(console.error);
    }
  }, [search, category, page, user]);

  const goToPage = (p) => {
    const sp = new URLSearchParams(searchParams);
    sp.set('page', String(p));
    setSearchParams(sp);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">Thư viện khóa học</span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-2">Khóa học trực tuyến</h1>
        </div>

        <div className="flex flex-col md:flex-row gap-4 mb-10">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm kiếm khóa học..."
              defaultValue={search}
              onChange={(e) => {
                const p = new URLSearchParams(searchParams);
                if (e.target.value) p.set('search', e.target.value); else p.delete('search');
                p.set('page', '1');
                setSearchParams(p);
              }}
              className="w-full pl-11 pr-4 py-2.5 border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
            />
          </div>
          <select
            value={category}
            onChange={(e) => {
              const p = new URLSearchParams(searchParams);
              if (e.target.value) p.set('category', e.target.value); else p.delete('category');
              p.set('page', '1');
              setSearchParams(p);
            }}
            className="w-full md:w-64 px-4 py-2.5 border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
          >
            <option value="">Tất cả danh mục</option>
            {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div></div>
        ) : courses.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-slate-200">
            <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 font-medium">Không tìm thấy khóa học.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {courses.map((course) => (
                <div key={course._id} className="bg-slate-50 rounded-2xl border border-slate-200 hover:border-indigo-500 hover:shadow-lg transition flex flex-col justify-between overflow-hidden">
                  <div className="p-6">
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-indigo-100 text-indigo-800">{course.category?.name || 'Tổng hợp'}</span>
                    <h3 className="text-xl font-bold text-slate-900 mt-3 mb-2 line-clamp-1">{course.title}</h3>
                    <p className="text-slate-600 text-sm line-clamp-3 leading-relaxed">{course.description}</p>
                  </div>
                  <div className="px-6 py-4 bg-white border-t border-slate-200 flex justify-between items-center">
                    <Link to={`/courses/${course._id}`} className="text-indigo-600 font-bold text-sm flex items-center space-x-1"><span>Xem chi tiết</span><ArrowRight className="w-4 h-4" /></Link>
                    {user && user.role === 'student' && myEnrollments.includes(course._id) && (
                      <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md">Đã ghi danh</span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {pagination.pages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-12">
                <button
                  onClick={() => goToPage(page - 1)}
                  disabled={page <= 1}
                  className="p-2 rounded-lg border border-slate-200 bg-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => goToPage(p)}
                    className={`w-9 h-9 rounded-lg text-sm font-semibold ${p === page ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 hover:bg-slate-100 text-slate-700'}`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  onClick={() => goToPage(page + 1)}
                  disabled={page >= pagination.pages}
                  className="p-2 rounded-lg border border-slate-200 bg-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
