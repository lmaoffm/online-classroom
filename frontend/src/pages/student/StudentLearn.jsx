import React, { useState, useEffect } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { courseApi, assignmentApi } from '../../api';

const ASSIGNMENT_FILE_ACCEPT = '.pdf,.doc,.docx,.odt,.rtf,.txt,.ppt,.pptx,.xls,.xlsx,.csv,.zip,.rar,.7z,.png,.jpg,.jpeg';

export default function StudentLearn() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const [c, setC] = useState(null);
  const [as, setAs] = useState([]);
  const [subs, setSubs] = useState({});
  const [loadg, setLoadg] = useState(true);
  const [tab, setTab] = useState(searchParams.get('tab') === 'assignments' ? 'assignments' : 'materials');
  const [doc, setDoc] = useState(null);
  const [assign, setAssign] = useState(null);
  const [content, setContent] = useState('');
  const [submissionFile, setSubmissionFile] = useState(null);
  const [msg, setMsg] = useState({ err: '', succ: '' });
  const [downloading, setDownloading] = useState(false);

  const load = async () => {
    try {
      setLoadg(true);
      const [rc, ra, rs] = await Promise.all([
        courseApi.getCourseById(id),
        assignmentApi.getAssignments(id),
        assignmentApi.getMySubmissions().catch(() => ({ data: { data: [] } }))
      ]);
      setC(rc.data.data);
      if (rc.data.data?.documents?.length) setDoc(rc.data.data.documents[0]);
      setAs(ra.data.data || []);
      const map = {};
      (rs.data.data || []).forEach(s => { map[s.assignment?._id || s.assignment] = s; });
      setSubs(map);
    } catch (e) {
      setMsg({ err: 'Lỗi tải.', succ: '' });
    } finally {
      setLoadg(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  // BUG FIX: backend (submissionController.js) đọc req.body.textContent,
  // nhưng bản cũ gửi field "content" + "submitType" khiến nộp bài luôn lỗi 400.
  const submit = async (e) => {
    e.preventDefault();
    if (!assign) return;
    if (!content.trim() && !submissionFile) {
      setMsg({ err: 'Hãy nhập nội dung hoặc chọn tệp bài nộp.', succ: '' });
      return;
    }
    try {
      const fd = new FormData();
      fd.append('textContent', content);
      if (submissionFile) fd.append('file', submissionFile);
      await assignmentApi.submitAssignment(assign._id, fd);
      setMsg({ err: '', succ: 'Nộp thành công!' });
      setAssign(null);
      setContent('');
      setSubmissionFile(null);
      load();
    } catch (err) {
      setMsg({ err: err.response?.data?.message || 'Lỗi.', succ: '' });
    }
  };

  // BUG FIX: model Submission mặc định score = null (không phải undefined),
  // nên điều kiện cũ "s.score !== undefined" luôn đúng -> hiện "Điểm: null/100".
  const isGraded = (s) => s && s.score !== null && s.score !== undefined;

  const downloadPrivateFile = async (request, fileName) => {
    try {
      const response = await request();
      const url = window.URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName || 'tep-bai-tap';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    } catch (err) {
      setMsg({ err: err.response?.data?.message || 'Không thể tải tệp.', succ: '' });
    }
  };

  // Tải file PDF bảo mật qua endpoint có kiểm tra quyền (trước đây chưa có UI nào gọi tới).
  const handleDownload = async (d) => {
    try {
      setDownloading(true);
      const res = await courseApi.downloadDocument(id, d._id);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', d.title || 'tai-lieu.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setMsg({ err: 'Không thể tải file. Bạn cần ghi danh khóa học để tải tài liệu PDF.', succ: '' });
    } finally {
      setDownloading(false);
    }
  };

  if (loadg) return <div className="text-center py-20 font-bold">Đang tải...</div>;
  if (!c) return <div className="text-center py-20">Không thấy. <Link to="/student/my-courses" className="text-indigo-600">Quay lại</Link></div>;

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <header className="bg-white border-b px-6 py-4 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <Link to="/student/my-courses" className="text-indigo-600">&larr; Khóa học</Link>
          <span className="text-gray-300">|</span>
          <h1 className="font-bold">{c.title}</h1>
        </div>
        <div className="space-x-2">
          <button onClick={() => setTab('materials')} className={`px-4 py-2 rounded text-sm ${tab === 'materials' ? 'bg-indigo-600 text-white' : 'bg-gray-200'}`}>Tài liệu</button>
          <button onClick={() => setTab('assignments')} className={`px-4 py-2 rounded text-sm ${tab === 'assignments' ? 'bg-indigo-600 text-white' : 'bg-gray-200'}`}>Bài tập</button>
        </div>
      </header>
      {msg.succ && <div className="bg-green-50 p-3 m-4 text-green-700 rounded">{msg.succ}</div>}
      {msg.err && <div className="bg-red-50 p-3 m-4 text-red-700 rounded">{msg.err}</div>}
      <div className="flex-1 flex overflow-hidden">
        {tab === 'materials' ? (
          <div className="flex-1 flex">
            <div className="w-72 bg-white border-r p-4 overflow-y-auto">
              <h3 className="font-bold text-xs mb-3 text-gray-500 uppercase">Tài liệu</h3>
              {c.documents?.map((d, i) => (
                <button key={d._id || i} onClick={() => setDoc(d)} className={`w-full text-left p-2 rounded text-sm mb-1 ${doc?._id === d._id ? 'bg-indigo-50 text-indigo-700 font-bold' : 'hover:bg-gray-50'}`}>{i + 1}. {d.title}</button>
              ))}
              {(!c.documents || c.documents.length === 0) && <p className="text-xs text-gray-400">Chưa có tài liệu.</p>}
            </div>
            <div className="flex-1 bg-white p-8 overflow-y-auto">
              {doc ? (
                <div className="max-w-2xl mx-auto space-y-4">
                  <span className="text-xs uppercase bg-indigo-100 text-indigo-800 px-2 py-1 rounded">{doc.type}</span>
                  <h2 className="text-2xl font-bold">{doc.title}</h2>

                  {doc.type === 'video' && (
                    doc.url ? (
                      <a href={doc.url} target="_blank" rel="noreferrer" className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded text-sm font-medium hover:bg-indigo-700">
                        ▶ Xem video bài giảng
                      </a>
                    ) : <p className="text-gray-400">Chưa có liên kết video.</p>
                  )}

                  {doc.type === 'pdf' && (
                    <button
                      onClick={() => handleDownload(doc)}
                      disabled={downloading}
                      className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
                    >
                      {downloading ? 'Đang tải...' : '⬇ Tải xuống tài liệu PDF'}
                    </button>
                  )}

                  {doc.content && <div className="text-gray-700 whitespace-pre-wrap">{doc.content}</div>}
                  {doc.type === 'reading' && !doc.content && <p className="text-gray-400">Trống.</p>}
                </div>
              ) : <p className="text-gray-500 text-center mt-20">Chọn tài liệu.</p>}
            </div>
          </div>
        ) : (
          <div className="flex-1 p-8 max-w-4xl mx-auto overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">Bài tập</h2>
            {as.map(a => {
              const s = subs[a._id];
              const graded = isGraded(s);
              return (
                <div key={a._id} className="bg-white p-6 rounded border mb-4 flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-center">
                  <div>
                    <h3 className="font-bold">{a.title}</h3>
                    <p className="text-sm text-gray-600">{a.description}</p>
                    <p className="text-xs text-gray-400 mt-1">Hạn nộp: {new Date(a.dueDate).toLocaleString('vi-VN')}</p>
                    {a.attachmentName && (
                      <button onClick={() => downloadPrivateFile(() => assignmentApi.downloadAssignmentAttachment(a._id), a.attachmentName)} className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-800">
                        ⬇ Tải tệp đề bài: {a.attachmentName}
                      </button>
                    )}
                    {s && (
                      <p className="text-xs font-bold text-indigo-600 mt-1">
                        {graded ? `Điểm: ${s.score}/${a.maxScore}${s.feedback ? ` — Nhận xét: ${s.feedback}` : ''}` : 'Đã nộp, chờ chấm điểm'}
                      </p>
                    )}
                    {s?.fileName && (
                      <button onClick={() => downloadPrivateFile(() => assignmentApi.downloadSubmissionFile(s._id), s.fileName)} className="mt-1 block text-xs font-semibold text-slate-600 hover:text-indigo-700">
                        Tệp đã nộp: {s.fileName} · Tải xuống
                      </button>
                    )}
                  </div>
                  <button
                    onClick={() => { setAssign(a); setContent(s?.textContent || ''); setSubmissionFile(null); }}
                    disabled={graded}
                    className="px-4 py-2 bg-indigo-600 text-white rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    title={graded ? 'Bài đã được chấm điểm, không thể nộp lại' : ''}
                  >
                    {s ? 'Nộp lại' : 'Nộp bài'}
                  </button>
                </div>
              );
            })}
            {as.length === 0 && <p className="text-gray-500">Chưa có bài tập nào.</p>}
          </div>
        )}
      </div>
      {assign && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white p-6 rounded-xl max-w-lg w-full space-y-4">
            <h3 className="font-bold">Nộp bài: {assign.title}</h3>
            <form onSubmit={submit} className="space-y-4">
              {assign.attachmentName && (
                <button type="button" onClick={() => downloadPrivateFile(() => assignmentApi.downloadAssignmentAttachment(assign._id), assign.attachmentName)} className="w-full rounded-lg border border-indigo-100 bg-indigo-50 p-3 text-left text-sm font-semibold text-indigo-700 hover:bg-indigo-100">
                  ⬇ Tải tệp đề bài: {assign.attachmentName}
                </button>
              )}
              <textarea rows={5} value={content} onChange={e => setContent(e.target.value)} placeholder="Nhập câu trả lời (không bắt buộc nếu đã chọn tệp)..." className="w-full border rounded p-2"></textarea>
              {subs[assign._id]?.fileName && !submissionFile && (
                <p className="text-xs text-slate-500">Tệp hiện tại: {subs[assign._id].fileName}. Nếu không chọn tệp mới, tệp này được giữ khi nộp lại.</p>
              )}
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">Tệp bài làm (không bắt buộc)</label>
                <input type="file" accept={ASSIGNMENT_FILE_ACCEPT} onChange={e => setSubmissionFile(e.target.files?.[0] || null)} className="w-full rounded-lg border border-slate-200 bg-white p-2 text-sm" />
                <p className="mt-1 text-xs text-slate-500">Word, PDF, OpenDocument, ZIP, RAR, PowerPoint, Excel, CSV, TXT hoặc ảnh · tối đa 20 MB</p>
                {submissionFile && <p className="mt-1 break-all text-xs text-indigo-700">Đã chọn: {submissionFile.name}</p>}
              </div>
              <p className="text-xs text-slate-500">Có thể nộp bằng nội dung, tệp hoặc cả hai.</p>
              <div className="flex justify-end space-x-2">
                <button type="button" onClick={() => { setAssign(null); setSubmissionFile(null); }} className="px-4 py-2 border rounded">Hủy</button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded">Gửi</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
