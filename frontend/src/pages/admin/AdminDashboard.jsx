import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { adminApi, assignmentApi, categoryApi, courseApi } from '../../api';
import { useAuth } from '../../context/AuthContext.jsx';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { Search, Users, GraduationCap, BookOpen, FolderTree, ShieldCheck, BookMarked, ChevronRight, Pencil, Trash2, ClipboardCheck, Download, X } from 'lucide-react';
import PageBanner from '../../components/PageBanner.jsx';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ users: 0, students: 0, teachers: 0, courses: 0 });
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [progressRows, setProgressRows] = useState([]);
  const [progressLoading, setProgressLoading] = useState(false);
  const [expandedProgressId, setExpandedProgressId] = useState(null);
  // Tab điều khiển từ URL (?tab=...), điều hướng hoàn toàn qua sidebar bên trái
  // (đã bỏ thanh tab ngang trên trang vì trùng chức năng với sidebar).
  const [searchParams] = useSearchParams();
  const tab = searchParams.get('tab') || 'overview';
  const [loading, setLoading] = useState(true);

  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [editingCatId, setEditingCatId] = useState(null);
  const [courseBeingEdited, setCourseBeingEdited] = useState(null);
  const [courseEditForm, setCourseEditForm] = useState({ title: '', description: '', category: '', isPublished: true });
  const [msg, setMsg] = useState({ err: '', succ: '' });

  // Tìm kiếm người dùng / khóa học (trước đây danh sách dài không có cách nào lọc nhanh)
  const [userSearch, setUserSearch] = useState('');
  const [courseSearch, setCourseSearch] = useState('');
  const [progressSearch, setProgressSearch] = useState('');

  const loadAll = async () => {
    try {
      setLoading(true);
      // limit=100: trước đây gọi không truyền limit nên API trả mặc định chỉ 10 user/khóa học,
      // không có control phân trang nào ở UI để xem phần còn lại.
      const [uRes, cRes, catRes] = await Promise.all([
        adminApi.getUsers({ limit: 100 }),
        adminApi.getCourses({ limit: 100 }),
        categoryApi.getCategories()
      ]);
      const uList = uRes.data.data || [];
      const cList = cRes.data.data || [];
      setUsers(uList);
      setCourses(cList);
      setCategories(catRes.data.data || []);
      setStats({
        users: uRes.data.pagination?.total ?? uList.length,
        students: uList.filter(u => u.role === 'student').length,
        teachers: uList.filter(u => u.role === 'teacher').length,
        courses: cRes.data.pagination?.total ?? cList.length
      });
    } catch (e) {
      setMsg({ err: 'Lỗi tải.', succ: '' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAll(); }, []);

  const loadProgress = async () => {
    try {
      setProgressLoading(true);
      const response = await adminApi.getAssignmentProgress();
      setProgressRows(response.data.data || []);
    } catch (e) {
      setMsg({ err: e.response?.data?.message || 'Không tải được tiến độ bài tập.', succ: '' });
    } finally {
      setProgressLoading(false);
    }
  };

  useEffect(() => {
    if (tab === 'progress') loadProgress();
  }, [tab]);

  const createCat = async (e) => {
    e.preventDefault();
    try {
      if (editingCatId) {
        await categoryApi.updateCategory(editingCatId, { name: catName, description: catDesc });
        setMsg({ err: '', succ: 'Cập nhật danh mục thành công.' });
      } else {
        await categoryApi.createCategory({ name: catName, description: catDesc });
        setMsg({ err: '', succ: 'Tạo danh mục thành công.' });
      }
      setCatName('');
      setCatDesc('');
      setEditingCatId(null);
      loadAll();
    } catch (e) {
      setMsg({ err: e.response?.data?.message || 'Không thể lưu danh mục.', succ: '' });
    }
  };

  const editCategory = (category) => {
    setEditingCatId(category._id);
    setCatName(category.name);
    setCatDesc(category.description || '');
    setMsg({ err: '', succ: '' });
  };

  const cancelCategoryEdit = () => {
    setEditingCatId(null);
    setCatName('');
    setCatDesc('');
  };

  const removeCategory = async (category) => {
    if (!window.confirm(`Xóa danh mục "${category.name}"?`)) return;
    try {
      await categoryApi.deleteCategory(category._id);
      setMsg({ err: '', succ: `Đã xóa danh mục "${category.name}".` });
      if (editingCatId === category._id) cancelCategoryEdit();
      loadAll();
    } catch (e) {
      setMsg({ err: e.response?.data?.message || 'Không thể xóa danh mục.', succ: '' });
    }
  };

  // Trước đây adminApi.toggleUserStatus đã có sẵn ở tầng API nhưng chưa từng được gọi từ UI nào.
  const toggleStatus = async (u) => {
    if (!window.confirm(`${u.isActive ? 'Khóa' : 'Mở khóa'} tài khoản "${u.name}"?`)) return;
    try {
      await adminApi.toggleUserStatus(u._id);
      setMsg({ err: '', succ: `Đã ${u.isActive ? 'khóa' : 'mở khóa'} tài khoản "${u.name}".` });
      loadAll();
    } catch (e) {
      setMsg({ err: e.response?.data?.message || 'Lỗi.', succ: '' });
    }
  };

  const editCourse = (course) => {
    setCourseBeingEdited(course);
    setCourseEditForm({
      title: course.title || '',
      description: course.description || '',
      category: course.category?._id || course.category || '',
      isPublished: Boolean(course.isPublished)
    });
    setMsg({ err: '', succ: '' });
  };

  const saveCourseEdit = async (e) => {
    e.preventDefault();
    if (!courseBeingEdited) return;
    try {
      await courseApi.updateCourse(courseBeingEdited._id, courseEditForm);
      setCourseBeingEdited(null);
      setMsg({ err: '', succ: 'Đã cập nhật khóa học.' });
      loadAll();
    } catch (e) {
      setMsg({ err: e.response?.data?.message || 'Không thể cập nhật khóa học.', succ: '' });
    }
  };

  const deleteAdminCourse = async (course) => {
    if (!window.confirm(`Xóa khóa học "${course.title}"? Bài tập, bài nộp và điểm cũng bị xóa. Thao tác này không thể hoàn tác.`)) return;
    try {
      await courseApi.deleteCourse(course._id);
      setMsg({ err: '', succ: `Đã xóa khóa học "${course.title}".` });
      loadAll();
    } catch (e) {
      setMsg({ err: e.response?.data?.message || 'Không thể xóa khóa học.', succ: '' });
    }
  };

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
  }, [users, userSearch]);

  const filteredCourses = useMemo(() => {
    const q = courseSearch.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter((c) => c.title.toLowerCase().includes(q) || (c.teacher?.name || '').toLowerCase().includes(q));
  }, [courses, courseSearch]);

  const filteredProgress = useMemo(() => {
    const q = progressSearch.trim().toLowerCase();
    if (!q) return progressRows;
    return progressRows.filter((row) => [
      row.studentName, row.studentEmail, row.courseTitle, row.assignmentTitle, row.teacherName
    ].some((value) => (value || '').toLowerCase().includes(q)));
  }, [progressRows, progressSearch]);

  const progressStats = useMemo(() => ({
    total: progressRows.length,
    submitted: progressRows.filter(row => row.status !== 'not_submitted').length,
    graded: progressRows.filter(row => row.status === 'graded').length,
    pending: progressRows.filter(row => row.status === 'not_submitted').length
  }), [progressRows]);

  const downloadStudentSubmission = async (row) => {
    try {
      const response = await assignmentApi.downloadSubmissionFile(row.submissionId);
      const url = window.URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = row.fileName || 'bai-nop';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    } catch (e) {
      setMsg({ err: e.response?.data?.message || 'Không tải được tệp bài nộp.', succ: '' });
    }
  };

  // Danh sách mới nhất để lấp khoảng trống trống trải dưới biểu đồ bằng dữ liệu thật
  // (sắp xếp theo createdAt giảm dần) thay vì chỉ để trống hoặc thêm hình trang trí vô nghĩa.
  const recentUsers = useMemo(() => (
    [...users].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)).slice(0, 5)
  ), [users]);
  const recentCourses = useMemo(() => (
    [...courses].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)).slice(0, 5)
  ), [courses]);

  const chartData = [
    { name: 'Sinh viên', value: stats.students, fill: '#2563eb' },
    { name: 'Giáo viên', value: stats.teachers, fill: '#059669' }
  ];

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-sky-600"></div></div>;

  return (
    <div className="max-w-7xl mx-auto">
      <PageBanner
        accent="sky"
        icon={ShieldCheck}
        name={user?.name}
        title="Bảng điều khiển Admin"
        subtitle="Theo dõi người dùng, khóa học và danh mục của toàn hệ thống trong một màn hình duy nhất."
      />

      {msg.succ && <div className="bg-emerald-50 border border-emerald-200 p-3 mb-4 text-emerald-700 rounded-lg text-sm">{msg.succ}</div>}
      {msg.err && <div className="bg-red-50 border border-red-200 p-3 mb-4 text-red-700 rounded-lg text-sm">{msg.err}</div>}

      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 border-l-4 border-l-sky-500 flex items-center gap-3 hover:shadow-md transition-shadow">
              <div className="w-11 h-11 rounded-xl bg-sky-50 flex items-center justify-center shrink-0"><Users className="w-5 h-5 text-sky-600" /></div>
              <div><p className="text-slate-500 text-xs font-medium">Người dùng</p><p className="text-2xl font-extrabold text-slate-900">{stats.users}</p></div>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 border-l-4 border-l-blue-500 flex items-center gap-3 hover:shadow-md transition-shadow">
              <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center shrink-0"><GraduationCap className="w-5 h-5 text-blue-600" /></div>
              <div><p className="text-slate-500 text-xs font-medium">Sinh viên</p><p className="text-2xl font-extrabold text-slate-900">{stats.students}</p></div>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 border-l-4 border-l-emerald-500 flex items-center gap-3 hover:shadow-md transition-shadow">
              <div className="w-11 h-11 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0"><BookOpen className="w-5 h-5 text-emerald-600" /></div>
              <div><p className="text-slate-500 text-xs font-medium">Giáo viên</p><p className="text-2xl font-extrabold text-slate-900">{stats.teachers}</p></div>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 border-l-4 border-l-amber-500 flex items-center gap-3 hover:shadow-md transition-shadow">
              <div className="w-11 h-11 rounded-xl bg-amber-50 flex items-center justify-center shrink-0"><FolderTree className="w-5 h-5 text-amber-600" /></div>
              <div><p className="text-slate-500 text-xs font-medium">Khóa học</p><p className="text-2xl font-extrabold text-slate-900">{stats.courses}</p></div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200">
              <h3 className="font-bold text-slate-900 mb-4">Phân bố người dùng theo vai trò</h3>
              <div style={{ width: '100%', height: 220 }}>
                <ResponsiveContainer>
                  <BarChart data={chartData} barSize={60}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 13 }} axisLine={{ stroke: '#e2e8f0' }} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: 8, borderColor: '#e2e8f0' }} />
                    <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                      {chartData.map((entry, idx) => <Cell key={idx} fill={entry.fill} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 flex flex-col">
              <h3 className="font-bold text-slate-900 mb-4">Thao tác nhanh</h3>
              <div className="space-y-2 flex-1">
                <Link to="/admin?tab=users" className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:border-sky-200 hover:bg-sky-50 transition group">
                  <div className="w-9 h-9 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center shrink-0"><Users className="w-4 h-4" /></div>
                  <div className="flex-1 min-w-0"><p className="text-sm font-semibold text-slate-800">Quản lý người dùng</p><p className="text-xs text-slate-400">Khóa/mở khóa tài khoản</p></div>
                  <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-sky-500 shrink-0" />
                </Link>
                <Link to="/admin?tab=courses" className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:border-sky-200 hover:bg-sky-50 transition group">
                  <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0"><BookMarked className="w-4 h-4" /></div>
                  <div className="flex-1 min-w-0"><p className="text-sm font-semibold text-slate-800">Xem khóa học</p><p className="text-xs text-slate-400">Theo dõi toàn bộ khóa học</p></div>
                  <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-sky-500 shrink-0" />
                </Link>
                <Link to="/admin?tab=categories" className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:border-sky-200 hover:bg-sky-50 transition group">
                  <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0"><FolderTree className="w-4 h-4" /></div>
                  <div className="flex-1 min-w-0"><p className="text-sm font-semibold text-slate-800">Thêm danh mục</p><p className="text-xs text-slate-400">Mở rộng phân loại khóa học</p></div>
                  <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-sky-500 shrink-0" />
                </Link>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-900">Người dùng mới tham gia</h3>
                <Link to="/admin?tab=users" className="text-xs font-semibold text-sky-600 hover:text-sky-800">Xem tất cả →</Link>
              </div>
              <div>
                {recentUsers.map((u) => (
                  <div key={u._id} className="flex items-center gap-3 py-2.5 border-b border-slate-50 last:border-0">
                    <div className="w-9 h-9 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center text-xs font-bold uppercase shrink-0">{u.name ? u.name.charAt(0) : '?'}</div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-800 truncate">{u.name}</p>
                      <p className="text-xs text-slate-400 truncate">{u.email}</p>
                    </div>
                    <span className="text-[10px] font-bold uppercase text-slate-400 shrink-0">{u.role}</span>
                  </div>
                ))}
                {recentUsers.length === 0 && <p className="text-sm text-slate-400 py-6 text-center">Chưa có người dùng nào.</p>}
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-900">Khóa học mới tạo</h3>
                <Link to="/admin?tab=courses" className="text-xs font-semibold text-sky-600 hover:text-sky-800">Xem tất cả →</Link>
              </div>
              <div>
                {recentCourses.map((c) => (
                  <div key={c._id} className="flex items-center gap-3 py-2.5 border-b border-slate-50 last:border-0">
                    <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0"><BookMarked className="w-4 h-4" /></div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-800 truncate">{c.title}</p>
                      <p className="text-xs text-slate-400 truncate">{c.teacher?.name || 'Chưa gán giáo viên'}</p>
                    </div>
                  </div>
                ))}
                {recentCourses.length === 0 && <p className="text-sm text-slate-400 py-6 text-center">Chưa có khóa học nào.</p>}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="space-y-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm theo tên hoặc email..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg bg-white text-sm focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none"
            />
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500 uppercase">
                  <th className="p-3">Tên</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Vai trò</th>
                  <th className="p-3">Trạng thái</th>
                  <th className="p-3">Hành động</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map(u => (
                  <tr key={u._id} className="border-b border-slate-100">
                    <td className="p-3 font-medium text-slate-800">{u.name}</td>
                    <td className="p-3 text-slate-500">{u.email}</td>
                    <td className="p-3 uppercase text-xs font-bold text-sky-600">{u.role}</td>
                    <td className="p-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-semibold ${u.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                        {u.isActive ? 'Hoạt động' : 'Đã khóa'}
                      </span>
                    </td>
                    <td className="p-3">
                      {u.role === 'admin' ? (
                        <span className="text-xs text-slate-400">—</span>
                      ) : (
                        <button
                          onClick={() => toggleStatus(u)}
                          className={`text-xs font-semibold ${u.isActive ? 'text-red-600 hover:text-red-800' : 'text-emerald-600 hover:text-emerald-800'}`}
                        >
                          {u.isActive ? 'Khóa' : 'Mở khóa'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredUsers.length === 0 && (
                  <tr><td colSpan={5} className="p-6 text-center text-slate-400 text-sm">Không tìm thấy người dùng phù hợp.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'progress' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700"><ClipboardCheck className="h-5 w-5" /></div>
            <div>
              <h2 className="font-bold text-slate-900">Tiến độ bài tập</h2>
              <p className="text-sm text-slate-500">Theo dõi sinh viên, bài tập và tình trạng nộp bài trên toàn hệ thống.</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 border-l-4 border-l-sky-500 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Lượt sinh viên - bài tập</p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">{progressStats.total}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 border-l-4 border-l-emerald-500 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Đã nộp</p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">{progressStats.submitted}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 border-l-4 border-l-green-500 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Đã chấm</p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">{progressStats.graded}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 border-l-4 border-l-amber-500 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Chưa nộp</p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">{progressStats.pending}</p>
            </div>
          </div>

          <div className="relative max-w-lg">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={progressSearch}
              onChange={e => setProgressSearch(e.target.value)}
              placeholder="Tìm sinh viên, khóa học hoặc bài tập..."
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            {progressLoading ? (
              <div className="flex justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-b-2 border-sky-600" /></div>
            ) : (
              <table className="w-full min-w-[1050px] text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                    <th className="p-3">Sinh viên</th>
                    <th className="p-3">Khóa học / Bài tập</th>
                    <th className="p-3">Hạn nộp</th>
                    <th className="p-3">Trạng thái</th>
                    <th className="p-3">Thời gian nộp</th>
                    <th className="p-3">Bài nộp</th>
                    <th className="p-3">Điểm</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProgress.map(row => (
                    <React.Fragment key={`${row.assignmentId}-${row.studentId}`}>
                    <tr className="border-b border-slate-100 last:border-0">
                      <td className="p-3">
                        <p className="font-semibold text-slate-800">{row.studentName}</p>
                        <p className="text-xs text-slate-500">{row.studentEmail}</p>
                      </td>
                      <td className="p-3">
                        <p className="text-xs text-slate-500">{row.courseTitle}</p>
                        <p className="font-medium text-slate-800">{row.assignmentTitle}</p>
                      </td>
                      <td className="p-3 text-sm text-slate-600">{new Date(row.dueDate).toLocaleString('vi-VN')}</td>
                      <td className="p-3">
                        <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${
                          row.status === 'graded' ? 'bg-emerald-100 text-emerald-700' :
                          row.status === 'submitted' ? 'bg-sky-100 text-sky-700' :
                          new Date(row.dueDate) < new Date() ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                        }`}>
                          {row.status === 'graded' ? 'Đã chấm' : row.status === 'submitted' ? 'Đã nộp · Chờ chấm' : new Date(row.dueDate) < new Date() ? 'Quá hạn · Chưa nộp' : 'Chưa nộp'}
                        </span>
                      </td>
                      <td className="p-3 text-sm text-slate-600">{row.submittedAt ? new Date(row.submittedAt).toLocaleString('vi-VN') : '—'}</td>
                      <td className="p-3 text-sm">
                        {row.fileName || row.hasFile ? (
                          <button onClick={() => downloadStudentSubmission(row)} className="inline-flex max-w-52 items-center gap-1.5 break-all font-semibold text-sky-700 hover:text-sky-900" title={`Tải ${row.fileName || 'tệp bài nộp'}`}>
                            <Download className="h-4 w-4 shrink-0" /> {row.fileName || 'Tải tệp bài nộp'}
                          </button>
                        ) : null}
                        {row.hasTextAnswer && (
                          <button onClick={() => setExpandedProgressId(expandedProgressId === row.submissionId ? null : row.submissionId)} className="block font-semibold text-sky-700 hover:text-sky-900">
                            {expandedProgressId === row.submissionId ? 'Ẩn nội dung' : 'Xem nội dung văn bản'}
                          </button>
                        )}
                        {!row.hasFile && !row.hasTextAnswer && row.status !== 'not_submitted' && <span className="text-slate-500">Đã nộp</span>}
                        {row.status === 'not_submitted' && '—'}
                      </td>
                      <td className="p-3 text-sm font-semibold text-slate-700">{row.status === 'graded' ? `${row.score}/${row.maxScore}` : `— / ${row.maxScore}`}</td>
                    </tr>
                    {expandedProgressId === row.submissionId && row.hasTextAnswer && (
                      <tr className="border-b border-slate-100 bg-sky-50/60">
                        <td colSpan={7} className="whitespace-pre-wrap p-4 text-sm text-slate-700">{row.textContent}</td>
                      </tr>
                    )}
                    </React.Fragment>
                  ))}
                  {!progressLoading && filteredProgress.length === 0 && (
                    <tr><td colSpan={7} className="p-8 text-center text-sm text-slate-400">{progressRows.length ? 'Không tìm thấy kết quả phù hợp.' : 'Chưa có bài tập hoặc sinh viên ghi danh.'}</td></tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {tab === 'courses' && (
        <div className="space-y-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm theo tên khóa học hoặc giáo viên..."
              value={courseSearch}
              onChange={(e) => setCourseSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg bg-white text-sm focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none"
            />
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <table className="w-full text-left">
              <thead><tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500 uppercase"><th className="p-3">Khóa học</th><th className="p-3">Giáo viên</th><th className="p-3 text-right">Hành động</th></tr></thead>
              <tbody>
                {filteredCourses.map(c => (
                  <tr key={c._id} className="border-b border-slate-100">
                    <td className="p-3 font-medium text-slate-800">{c.title}</td>
                    <td className="p-3 text-slate-500">{c.teacher?.name || 'N/A'}</td>
                    <td className="p-2">
                      <div className="flex justify-end gap-1">
                        <button type="button" onClick={() => editCourse(c)} title="Chỉnh sửa khóa học" aria-label={`Chỉnh sửa khóa học ${c.title}`} className="rounded-lg p-2 text-sky-700 hover:bg-sky-50"><Pencil className="h-4 w-4" /></button>
                        <button type="button" onClick={() => deleteAdminCourse(c)} title="Xóa khóa học" aria-label={`Xóa khóa học ${c.title}`} className="rounded-lg p-2 text-red-600 hover:bg-red-50"><X className="h-5 w-5" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredCourses.length === 0 && (
                  <tr><td colSpan={3} className="p-6 text-center text-slate-400 text-sm">Không tìm thấy khóa học phù hợp.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'categories' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4 h-fit">
            <h3 className="font-bold text-slate-900">{editingCatId ? 'Chỉnh sửa danh mục' : 'Thêm danh mục'}</h3>
            <form onSubmit={createCat} className="space-y-4">
              <input type="text" placeholder="Tên" value={catName} onChange={e => setCatName(e.target.value)} required className="w-full border border-slate-200 p-2 rounded-lg" />
              <textarea rows={3} placeholder="Mô tả" value={catDesc} onChange={e => setCatDesc(e.target.value)} className="w-full border border-slate-200 p-2 rounded-lg"></textarea>
              <button type="submit" className="w-full py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-lg font-semibold">{editingCatId ? 'Lưu thay đổi' : 'Tạo danh mục'}</button>
              {editingCatId && <button type="button" onClick={cancelCategoryEdit} className="w-full py-2 border border-slate-200 hover:bg-slate-50 rounded-lg font-semibold">Hủy chỉnh sửa</button>}
            </form>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-200 md:col-span-2 space-y-3">
            <h3 className="font-bold text-slate-900">Danh sách</h3>
            {categories.map(cat => <div key={cat._id} className="p-3 border border-slate-100 rounded-lg flex items-start justify-between gap-3"><div><strong className="text-slate-800">{cat.name}</strong><p className="text-sm text-slate-500">{cat.description || 'Chưa có mô tả.'}</p></div><div className="flex gap-2 shrink-0"><button type="button" onClick={() => editCategory(cat)} aria-label={`Sửa ${cat.name}`} className="p-2 rounded-lg text-sky-700 hover:bg-sky-50"><Pencil className="w-4 h-4" /></button><button type="button" onClick={() => removeCategory(cat)} aria-label={`Xóa ${cat.name}`} className="p-2 rounded-lg text-red-600 hover:bg-red-50"><Trash2 className="w-4 h-4" /></button></div></div>)}
            {categories.length === 0 && <p className="text-sm text-slate-400">Chưa có danh mục nào.</p>}
          </div>
        </div>
      )}

      {courseBeingEdited && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <section role="dialog" aria-modal="true" aria-label="Chỉnh sửa khóa học" className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl">
            <h2 className="mb-4 text-lg font-bold text-slate-900">Chỉnh sửa khóa học</h2>
            {msg.err && <div role="alert" className="mb-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{msg.err}</div>}
            <form onSubmit={saveCourseEdit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">Tên khóa học</label>
                <input value={courseEditForm.title} onChange={e => setCourseEditForm(current => ({ ...current, title: e.target.value }))} required className="w-full rounded-lg border border-slate-200 p-2.5" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">Mô tả</label>
                <textarea rows={4} value={courseEditForm.description} onChange={e => setCourseEditForm(current => ({ ...current, description: e.target.value }))} required className="w-full rounded-lg border border-slate-200 p-2.5" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">Danh mục</label>
                <select value={courseEditForm.category} onChange={e => setCourseEditForm(current => ({ ...current, category: e.target.value }))} required className="w-full rounded-lg border border-slate-200 bg-white p-2.5">
                  <option value="" disabled>Chọn danh mục</option>
                  {categories.map(category => <option key={category._id} value={category._id}>{category.name}</option>)}
                </select>
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input type="checkbox" checked={courseEditForm.isPublished} onChange={e => setCourseEditForm(current => ({ ...current, isPublished: e.target.checked }))} />
                Đang xuất bản
              </label>
              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button type="button" onClick={() => setCourseBeingEdited(null)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700">Hủy</button>
                <button type="submit" className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700">Lưu thay đổi</button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
