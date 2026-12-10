import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { assignmentApi, enrollmentApi } from '../../api/index.js';
import { CalendarClock, FileText, Loader2 } from 'lucide-react';
import PageBanner from '../../components/PageBanner.jsx';

export default function StudentAssignments() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [enrollmentsRes, submissionsRes] = await Promise.all([
          enrollmentApi.getMyEnrollments(),
          assignmentApi.getMySubmissions()
        ]);
        const enrollments = enrollmentsRes.data.data || [];
        const submissions = submissionsRes.data.data || [];
        const submittedByAssignment = new Map(
          submissions.map((submission) => [submission.assignment?._id || submission.assignment, submission])
        );
        const assignmentGroups = await Promise.all(enrollments.map(async ({ course }) => {
          if (!course?._id) return [];
          const response = await assignmentApi.getAssignments(course._id);
          return (response.data.data || []).map((assignment) => ({
            ...assignment,
            course,
            submission: submittedByAssignment.get(assignment._id) || null
          }));
        }));
        setItems(assignmentGroups.flat().sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate)));
      } catch (e) {
        setError(e.response?.data?.message || 'Không tải được danh sách bài tập.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-indigo-600" /></div>;

  return (
    <div className="max-w-7xl mx-auto">
      <PageBanner accent="indigo" icon={FileText} title="Bài tập & Nộp bài" subtitle="Theo dõi hạn nộp và tiếp tục làm bài trong từng khóa học." />
      {error && <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      {items.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">Chưa có bài tập trong các khóa học bạn đã ghi danh.</div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const overdue = !item.submission && new Date(item.dueDate) < new Date();
            const status = item.submission ? (item.submission.score === null || item.submission.score === undefined ? 'Đã nộp · Chờ chấm' : `Đã chấm · ${item.submission.score}/${item.maxScore}`) : overdue ? 'Đã quá hạn' : 'Chưa nộp';
            return (
              <article key={item._id} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">{item.course.title}</p>
                  <h2 className="mt-1 font-bold text-slate-900">{item.title}</h2>
                  <p className="mt-1 text-sm text-slate-500">Hạn nộp: {new Date(item.dueDate).toLocaleString('vi-VN')} · Tối đa {item.maxScore} điểm</p>
                  <p className={`mt-2 text-sm font-semibold ${overdue ? 'text-red-600' : item.submission ? 'text-emerald-700' : 'text-amber-700'}`}>{status}</p>
                </div>
                <Link to={`/student/courses/${item.course._id}/learn?tab=assignments`} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">
                  <CalendarClock className="h-4 w-4" /> {item.submission ? 'Xem bài nộp' : 'Mở bài tập'}
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
