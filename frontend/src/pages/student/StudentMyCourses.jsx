import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { enrollmentApi, courseApi } from '../../api/index.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { ArrowRight, GraduationCap, Compass, Award, Loader2, BookOpenCheck } from 'lucide-react';
import PageBanner from '../../components/PageBanner.jsx';

export default function StudentMyCourses() {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);
  const [certError, setCertError] = useState('');

  useEffect(() => {
    enrollmentApi.getMyEnrollments()
      .then((res) => setEnrollments(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // Tải chứng chỉ PDF khi sinh viên đã hoàn thành 100% bài tập (trước đây chưa có tính năng này)
  const handleDownloadCertificate = async (courseId) => {
    setCertError('');
    setDownloadingId(courseId);
    try {
      const res = await courseApi.getCertificate(courseId);
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'chung-chi-hoan-thanh.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      setCertError('Không thể tạo chứng chỉ lúc này. Vui lòng thử lại sau.');
    } finally {
      setDownloadingId(null);
    }
  };

  // Dải thống kê ngắn để trang không chỉ có mỗi lưới card (hoặc 1 dòng trống) khi vừa vào học.
  const learnStats = useMemo(() => {
    const total = enrollments.length;
    const completed = enrollments.filter((item) => {
      const p = item.progress || { percent: 0, totalAssignments: 0 };
      return p.totalAssignments > 0 && p.percent >= 100;
    }).length;
    return { total, completed, inProgress: total - completed };
  }, [enrollments]);

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div></div>;

  return (
    <div className="max-w-7xl mx-auto">
      <PageBanner
        accent="indigo"
        icon={GraduationCap}
        name={user?.name}
        title="Khóa học của tôi"
        subtitle="Tiếp tục lộ trình học tập, theo dõi tiến độ nộp bài và nhận chứng chỉ khi hoàn thành."
      >
        <Link
          to="/courses"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-indigo-700 rounded-xl hover:bg-indigo-50 font-semibold text-sm shadow-lg shadow-indigo-900/10 transition"
        >
          <Compass className="w-4 h-4" /> Khám phá thêm
        </Link>
      </PageBanner>

      {enrollments.length > 0 && (
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 border-l-4 border-l-indigo-500 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0"><BookOpenCheck className="w-5 h-5 text-indigo-600" /></div>
            <div><p className="text-slate-500 text-xs font-medium">Đã ghi danh</p><p className="text-xl sm:text-2xl font-extrabold text-slate-900">{learnStats.total}</p></div>
          </div>
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 border-l-4 border-l-sky-500 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-50 flex items-center justify-center shrink-0"><GraduationCap className="w-5 h-5 text-sky-600" /></div>
            <div><p className="text-slate-500 text-xs font-medium">Đang học</p><p className="text-xl sm:text-2xl font-extrabold text-slate-900">{learnStats.inProgress}</p></div>
          </div>
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 border-l-4 border-l-amber-500 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center shrink-0"><Award className="w-5 h-5 text-amber-600" /></div>
            <div><p className="text-slate-500 text-xs font-medium">Đã hoàn thành</p><p className="text-xl sm:text-2xl font-extrabold text-slate-900">{learnStats.completed}</p></div>
          </div>
        </div>
      )}

      {certError && <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg">{certError}</div>}

      {enrollments.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-slate-200">
          <GraduationCap className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500 font-medium mb-4">Bạn chưa ghi danh khóa học nào.</p>
          <Link to="/courses" className="inline-flex items-center text-indigo-600 font-bold text-sm">
            <Compass className="w-4 h-4 mr-1" /> Khám phá khóa học ngay
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {enrollments.map((item) => {
            const course = item.course;
            if (!course) return null;
            const progress = item.progress || { percent: 0, submittedCount: 0, totalAssignments: 0 };
            const isCompleted = progress.totalAssignments > 0 && progress.percent >= 100;
            return (
              <div key={item._id} className="bg-slate-50 rounded-2xl border border-slate-200 hover:border-indigo-500 hover:shadow-lg transition flex flex-col justify-between overflow-hidden">
                <div className="p-6">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-indigo-100 text-indigo-800">{course.category?.name || 'Tổng hợp'}</span>
                    {isCompleted && (
                      <span className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800">
                        <Award className="w-3.5 h-3.5" /> Hoàn thành
                      </span>
                    )}
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mt-3 mb-2 line-clamp-1">{course.title}</h3>
                  <p className="text-slate-600 text-sm line-clamp-2 mb-5 leading-relaxed">{course.description}</p>

                  <div>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="font-medium text-slate-600">Tiến trình nộp bài</span>
                      <span className="font-bold text-indigo-600">{progress.submittedCount}/{progress.totalAssignments} ({progress.percent}%)</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div className="bg-indigo-600 h-2 rounded-full transition-all" style={{ width: `${progress.percent}%` }}></div>
                    </div>
                  </div>
                </div>
                <div className="px-6 py-4 bg-white border-t border-slate-200 flex justify-between items-center gap-2">
                  <Link to={`/student/courses/${course._id}/learn`} className="text-indigo-600 font-bold text-sm flex items-center space-x-1">
                    <span>Vào học & Làm bài</span><ArrowRight className="w-4 h-4" />
                  </Link>
                  {isCompleted && (
                    <button
                      onClick={() => handleDownloadCertificate(course._id)}
                      disabled={downloadingId === course._id}
                      className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white disabled:opacity-60 transition"
                    >
                      {downloadingId === course._id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Award className="w-3.5 h-3.5" />}
                      Chứng chỉ
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
