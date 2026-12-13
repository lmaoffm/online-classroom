import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { courseApi, categoryApi } from '../../api/index.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { Search, BarChart3, LayoutDashboard, CheckCircle2, CircleDashed, Plus, Pencil, X } from 'lucide-react';
import PageBanner from '../../components/PageBanner.jsx';

export default function TeacherCourses() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [error, setError] = useState('');

  // Tìm kiếm & lọc trạng thái (trước đây danh sách khóa học không có cách nào tìm nhanh khi giáo viên dạy nhiều khóa)
  const [search, setSearch] = useState('');
  // Trạng thái lọc đồng bộ 2 chiều với query ?status=... trên URL, để sidebar bên trái có thể trỏ
  // thẳng tới "Đã xuất bản" / "Chưa xuất bản" mà vẫn dùng chung select box này.
  const [searchParams, setSearchParams] = useSearchParams();
  const statusFilter = searchParams.get('status') || 'all';
  const setStatusFilter = (value) => setSearchParams(value === 'all' ? {} : { status: value });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [cRes, catRes] = await Promise.all([courseApi.getMyCourses(), categoryApi.getCategories()]);
      setCourses(cRes.data.data);
      setCategories(catRes.data.data);
      if (catRes.data.data.length > 0) setCategory(catRes.data.data[0]._id);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await courseApi.createCourse({ title, description, category });
      setTitle(''); setDescription(''); setShowModal(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Tạo thất bại.');
    }
  };

  const removeCourse = async (course) => {
    if (!window.confirm(`Xóa khóa học "${course.title}"? Bài tập, bài nộp và điểm cũng bị xóa. Thao tác này không thể hoàn tác.`)) return;
    try {
      await courseApi.deleteCourse(course._id);
      setError('');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể xóa khóa học.');
    }
  };

  const filteredCourses = useMemo(() => {
    return courses.filter((c) => {
      const matchSearch = !search || c.title.toLowerCase().includes(search.toLowerCase());
      const matchStatus =
        statusFilter === 'all' ||
        (statusFilter === 'published' && c.isPublished) ||
        (statusFilter === 'unpublished' && !c.isPublished);
      return matchSearch && matchStatus;
    });
  }, [courses, search, statusFilter]);

  // Dải thống kê ngắn để trang không chỉ có mỗi lưới card trống trải khi vừa đăng nhập vào.
  const courseStats = useMemo(() => ({
    total: courses.length,
    published: courses.filter((c) => c.isPublished).length,
    unpublished: courses.filter((c) => !c.isPublished).length,
  }), [courses]);

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-600"></div></div>;

  return (
    <div className="max-w-7xl mx-auto">
      <PageBanner
        accent="emerald"
        icon={BarChart3}
        name={user?.name}
        title="Quản lý khóa học của tôi"
        subtitle="Theo dõi tiến độ xuất bản và nội dung các khóa học bạn đang giảng dạy."
      >
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-emerald-700 rounded-xl hover:bg-emerald-50 font-semibold text-sm shadow-lg shadow-emerald-900/10 transition"
        >
          <Plus className="w-4 h-4" /> Tạo khóa học mới
        </button>
      </PageBanner>

      {error && !showModal && <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 border-l-4 border-l-emerald-500 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0"><LayoutDashboard className="w-5 h-5 text-emerald-600" /></div>
          <div><p className="text-slate-500 text-xs font-medium">Tổng khóa học</p><p className="text-xl sm:text-2xl font-extrabold text-slate-900">{courseStats.total}</p></div>
        </div>
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 border-l-4 border-l-green-500 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center shrink-0"><CheckCircle2 className="w-5 h-5 text-green-600" /></div>
          <div><p className="text-slate-500 text-xs font-medium">Đã xuất bản</p><p className="text-xl sm:text-2xl font-extrabold text-slate-900">{courseStats.published}</p></div>
        </div>
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 border-l-4 border-l-slate-400 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center shrink-0"><CircleDashed className="w-5 h-5 text-slate-500" /></div>
          <div><p className="text-slate-500 text-xs font-medium">Chưa xuất bản</p><p className="text-xl sm:text-2xl font-extrabold text-slate-900">{courseStats.unpublished}</p></div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Tìm theo tên khóa học..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-md bg-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 border border-slate-200 rounded-md bg-white text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
        >
          <option value="all">Tất cả trạng thái</option>
          <option value="published">Đã xuất bản</option>
          <option value="unpublished">Chưa xuất bản</option>
        </select>
      </div>

      {filteredCourses.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-slate-200">
          <LayoutDashboard className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-gray-500 font-medium mb-4">{courses.length === 0 ? 'Bạn chưa tạo khóa học nào.' : 'Không tìm thấy khóa học phù hợp.'}</p>
          {courses.length === 0 && (
            <button onClick={() => setShowModal(true)} className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-semibold text-sm">
              <Plus className="w-4 h-4" /> Tạo khóa học đầu tiên
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => (
            <div key={course._id} className="bg-white rounded-2xl border border-slate-200 flex flex-col justify-between overflow-hidden hover:shadow-md hover:border-emerald-200 transition">
              <div className="p-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-800">{course.category?.name}</span>
                  <span className={`text-xs px-2 py-0.5 rounded font-semibold ${course.isPublished ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>{course.isPublished ? 'Published' : 'Unpublished'}</span>
                </div>
                <h3 className="text-xl font-bold mt-2 mb-2">{course.title}</h3>
                <p className="text-gray-600 text-sm line-clamp-3 mb-4">{course.description}</p>
              </div>
              <div className="px-6 py-4 bg-gray-50 border-t flex justify-between items-center">
                <div className="space-x-3">
                  <Link to={`/teacher/courses/${course._id}/manage`} className="text-emerald-600 hover:underline font-medium text-sm">Quản lý nội dung →</Link>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => courseApi.togglePublish(course._id).then(fetchData)} className="text-xs text-gray-600 font-medium">{course.isPublished ? 'Ẩn' : 'Hiện'}</button>
                  <button type="button" onClick={() => navigate(`/teacher/courses/${course._id}/manage`, { state: { editCourse: true } })} title="Chỉnh sửa khóa học" aria-label={`Chỉnh sửa khóa học ${course.title}`} className="rounded-lg p-2 text-emerald-700 hover:bg-emerald-50">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => removeCourse(course)} title="Xóa khóa học" aria-label={`Xóa khóa học ${course.title}`} className="rounded-lg p-2 text-red-600 hover:bg-red-50">
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-lg w-full p-6 shadow-xl">
            <h2 className="text-xl font-bold mb-4">Tạo khóa học mới</h2>
            {error && <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded">{error}</div>}
            <form onSubmit={handleCreate} className="space-y-4">
              <div><label className="block text-sm font-medium text-gray-700">Tiêu đề</label><input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full px-3 py-2 border rounded-md" /></div>
              <div><label className="block text-sm font-medium text-gray-700">Mô tả</label><textarea rows={3} required value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 w-full px-3 py-2 border rounded-md"></textarea></div>
              <div><label className="block text-sm font-medium text-gray-700">Danh mục</label><select value={category} onChange={(e) => setCategory(e.target.value)} className="mt-1 w-full px-3 py-2 border rounded-md bg-white">{categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select></div>
              <div className="flex justify-end space-x-3 pt-4 border-t">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-md text-gray-700">Hủy</button>
                <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700">Tạo mới</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
