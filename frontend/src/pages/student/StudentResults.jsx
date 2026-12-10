import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { assignmentApi } from '../../api/index.js';
import { Award, Loader2 } from 'lucide-react';
import PageBanner from '../../components/PageBanner.jsx';

export default function StudentResults() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    assignmentApi.getMySubmissions()
      .then((response) => setSubmissions(response.data.data || []))
      .catch((e) => setError(e.response?.data?.message || 'Không tải được kết quả học tập.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-indigo-600" /></div>;

  return (
    <div className="max-w-7xl mx-auto">
      <PageBanner accent="indigo" icon={Award} title="Kết quả học tập" subtitle="Xem điểm số và nhận xét giảng viên cho các bài đã nộp." />
      {error && <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      {submissions.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">Bạn chưa nộp bài tập nào.</div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr><th className="px-5 py-3">Khóa học / Bài tập</th><th className="px-5 py-3">Ngày nộp</th><th className="px-5 py-3">Điểm</th><th className="px-5 py-3">Nhận xét</th></tr>
              </thead>
              <tbody>
                {submissions.map((submission) => {
                  const assignment = submission.assignment;
                  const graded = submission.score !== null && submission.score !== undefined;
                  return (
                    <tr key={submission._id} className="border-t border-slate-100 align-top">
                      <td className="px-5 py-4"><p className="font-semibold text-slate-900">{assignment?.title || 'Bài tập đã xóa'}</p><p className="mt-1 text-xs text-slate-500">{assignment?.course?.title || 'Khóa học'}</p></td>
                      <td className="px-5 py-4 text-slate-600">{new Date(submission.submittedAt).toLocaleString('vi-VN')}</td>
                      <td className="px-5 py-4">{graded ? <span className="font-bold text-emerald-700">{submission.score}/{assignment?.maxScore ?? 100}</span> : <span className="font-medium text-amber-700">Chờ chấm</span>}</td>
                      <td className="px-5 py-4 text-slate-600">{submission.feedback || '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="border-t border-slate-100 px-5 py-3 text-right"><Link to="/student/assignments" className="text-sm font-semibold text-indigo-600 hover:text-indigo-800">Đến danh sách bài tập →</Link></div>
        </div>
      )}
    </div>
  );
}
