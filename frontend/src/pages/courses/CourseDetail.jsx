import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { courseApi, enrollmentApi } from '../../api/index.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { ArrowLeft, FileText, Video, File, PlayCircle, LogOut, UserPlus } from 'lucide-react';

const docIcon = { reading: FileText, video: Video, pdf: File };

export default function CourseDetail() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolled, setEnrolled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ err: '', succ: '' });
  const { user } = useAuth();
  const navigate = useNavigate();

  const load = () => {
    courseApi.getCourseById(id)
      .then((res) => setCourse(res.data.data))
      .catch(() => setMsg({ err: 'Không tải được thông tin khóa học.', succ: '' }))
      .finally(() => setLoading(false));

    if (user && user.role === 'student') {
      enrollmentApi.getMyEnrollments().then((res) => {
        setEnrolled(res.data.data.some((i) => i.course?._id === id));
      }).catch(console.error);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [id, user]);

  const handleEnroll = async () => {
    setBusy(true);
    try {
      await enrollmentApi.enroll(id);
      setEnrolled(true);
      setMsg({ err: '', succ: 'Ghi danh thành công! Bạn có thể vào học ngay.' });
    } catch (e) {
      setMsg({ err: e.response?.data?.message || 'Ghi danh thất bại.', succ: '' });
    } finally {
      setBusy(false);
    }
  };

  const handleUnenroll = async () => {
    if (!window.confirm('Hủy ghi danh khóa học này?')) return;
    setBusy(true);
    try {
      await enrollmentApi.unenroll(id);
      setEnrolled(false);
      setMsg({ err: '', succ: 'Đã hủy ghi danh.' });
    } catch (e) {
      setMsg({ err: e.response?.data?.message || 'Hủy ghi danh thất bại.', succ: '' });
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div></div>;
  if (!course) return <div className="text-center py-20"><h2 className="text-2xl font-bold text-slate-900">Không tìm thấy khóa học</h2></div>;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-4xl mx-auto px-4 py-10">
        <Link to="/courses" className="inline-flex items-center text-sm text-indigo-600 font-semibold mb-6 hover:text-indigo-700">
          <ArrowLeft className="w-4 h-4 mr-1" /> Quay lại danh sách khóa học
        </Link>

        <div className="bg-white rounded-2xl border border-slate-200 p-8 mb-6">
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-indigo-100 text-indigo-800">{course.category?.name || 'Tổng hợp'}</span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-3 mb-4">{course.title}</h1>
          <p className="text-slate-600 leading-relaxed mb-6">{course.description}</p>

          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 border-t border-slate-200 pt-6">
            <span className="text-sm text-slate-600">Giảng viên: <strong className="text-slate-900">{course.teacher?.name}</strong></span>
            {user && user.role === 'student' && (
              enrolled ? (
                <div className="flex gap-3">
                  <button onClick={() => navigate(`/student/courses/${id}/learn`)} className="inline-flex items-center px-5 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 font-semibold text-sm transition">
                    <PlayCircle className="w-4 h-4 mr-2" /> Vào học ngay
                  </button>
                  <button onClick={handleUnenroll} disabled={busy} className="inline-flex items-center px-5 py-2.5 bg-red-50 text-red-700 rounded-xl hover:bg-red-100 font-semibold text-sm transition disabled:opacity-50">
                    <LogOut className="w-4 h-4 mr-2" /> Hủy ghi danh
                  </button>
                </div>
              ) : (
                <button onClick={handleEnroll} disabled={busy} className="inline-flex items-center px-6 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 font-semibold text-sm transition disabled:opacity-50">
                  <UserPlus className="w-4 h-4 mr-2" /> {busy ? 'Đang xử lý...' : 'Ghi danh khóa học'}
                </button>
              )
            )}
          </div>

          {msg.succ && <p className="mt-4 text-sm font-medium text-emerald-700 bg-emerald-50 rounded-lg px-4 py-2">{msg.succ}</p>}
          {msg.err && <p className="mt-4 text-sm font-medium text-red-700 bg-red-50 rounded-lg px-4 py-2">{msg.err}</p>}
        </div>

        {course.documents && course.documents.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Nội dung khóa học ({course.documents.length} mục)</h2>
            <ul className="space-y-2">
              {course.documents.map((d, i) => {
                const Icon = docIcon[d.type] || FileText;
                return (
                  <li key={d._id || i} className="flex items-center text-sm text-slate-700 py-2 px-3 rounded-lg hover:bg-slate-50">
                    <Icon className="w-4 h-4 mr-3 text-indigo-500 flex-shrink-0" />
                    <span className="flex-1">{i + 1}. {d.title}</span>
                    <span className="text-xs uppercase text-slate-400 font-semibold">{d.type}</span>
                  </li>
                );
              })}
            </ul>
            {!enrolled && user?.role === 'student' && (
              <p className="text-xs text-slate-400 mt-4">Ghi danh để xem toàn bộ nội dung và nộp bài tập.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
