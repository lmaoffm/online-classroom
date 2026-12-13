import React, { useState, useEffect } from 'react';
import { useParams, Link, useLocation, useNavigate } from 'react-router-dom';
import { courseApi, assignmentApi, categoryApi } from '../../api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { ArrowLeft, BarChart3, Download, Eye, Paperclip, Pencil, X } from 'lucide-react';

const ASSIGNMENT_FILE_ACCEPT = '.pdf,.doc,.docx,.odt,.rtf,.txt,.ppt,.pptx,.xls,.xlsx,.csv,.zip,.rar,.7z,.png,.jpg,.jpeg';
const formatFileSize = (size = 0) => size < 1024 * 1024
  ? `${Math.max(1, Math.round(size / 1024))} KB`
  : `${(size / (1024 * 1024)).toFixed(1)} MB`;

export default function TeacherCourseManage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [c, setC] = useState(null);
  const [as, setAs] = useState([]);
  const [sts, setSts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview');

  const [docTitle, setDocTitle] = useState('');
  const [docType, setDocType] = useState('reading');
  const [docContent, setDocContent] = useState('');
  const [docUrl, setDocUrl] = useState('');
  const [docFile, setDocFile] = useState(null);

  const [aTitle, setATitle] = useState('');
  const [aDesc, setADesc] = useState('');
  const [aFile, setAFile] = useState(null);
  const [maxScore, setMaxScore] = useState(100);
  const [dueDate, setDueDate] = useState('');
  const [msg, setMsg] = useState({ err: '', succ: '' });

  // Sửa thông tin khóa học (trước đây chỉ bật/tắt publish được từ danh sách, chưa sửa được
  // tiêu đề/mô tả/danh mục ngay tại trang quản lý nội dung dù API updateCourse đã có sẵn)
  const [editingCourse, setEditingCourse] = useState(false);
  const [courseTitle, setCourseTitle] = useState('');
  const [courseDesc, setCourseDesc] = useState('');
  const [courseCategory, setCourseCategory] = useState('');
  const [coursePublished, setCoursePublished] = useState(true);

  // Sửa tài liệu (trước đây chỉ có thêm + xóa, chưa có sửa)
  const [editingDocId, setEditingDocId] = useState(null);
  const [editDocTitle, setEditDocTitle] = useState('');
  const [editDocType, setEditDocType] = useState('reading');
  const [editDocContent, setEditDocContent] = useState('');
  const [editDocUrl, setEditDocUrl] = useState('');
  const [editDocFile, setEditDocFile] = useState(null);

  // Sửa bài tập (trước đây chỉ có tạo + xóa, chưa có sửa)
  const [editingAssignId, setEditingAssignId] = useState(null);
  const [editATitle, setEditATitle] = useState('');
  const [editADesc, setEditADesc] = useState('');
  const [editAMax, setEditAMax] = useState(100);
  const [editADue, setEditADue] = useState('');
  const [editAFile, setEditAFile] = useState(null);

  // Xem/chấm điểm bài nộp theo từng bài tập (trước đây hoàn toàn chưa có UI này)
  const [expandedAssignment, setExpandedAssignment] = useState(null);
  const [submissionsMap, setSubmissionsMap] = useState({});
  const [gradingId, setGradingId] = useState(null);
  const [scoreInput, setScoreInput] = useState('');
  const [feedbackInput, setFeedbackInput] = useState('');
  const [filePreview, setFilePreview] = useState(null);

  useEffect(() => () => {
    if (filePreview?.url) window.URL.revokeObjectURL(filePreview.url);
  }, [filePreview?.url]);

  const loadAll = async () => {
    try {
      setLoading(true);
      const [rc, ra, rs, rcat, rstats] = await Promise.all([
        courseApi.getCourseById(id),
        assignmentApi.getAssignments(id),
        courseApi.getStudents(id),
        categoryApi.getCategories(),
        courseApi.getStats(id)
      ]);
      const courseData = rc.data.data;
      setC(courseData);
      setAs(ra.data.data || []);
      setSts(rs.data.data || []);
      setCategories(rcat.data.data || []);
      setStats(rstats.data.data || null);

      // Đồng bộ form sửa khóa học với dữ liệu mới nhất, trừ khi đang gõ dở (editingCourse = true)
      setCourseTitle((prev) => (editingCourse ? prev : courseData.title));
      setCourseDesc((prev) => (editingCourse ? prev : courseData.description));
      setCourseCategory((prev) => (editingCourse ? prev : (courseData.category?._id || courseData.category || '')));
      setCoursePublished(courseData.isPublished);
    } catch (e) {
      setMsg({ err: 'Lỗi tải.', succ: '' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAll(); }, [id]);

  const startEditCourse = () => {
    if (!c) return;
    setCourseTitle(c.title);
    setCourseDesc(c.description);
    setCourseCategory(c.category?._id || c.category || '');
    setCoursePublished(c.isPublished);
    setEditingCourse(true);
  };

  useEffect(() => {
    if (!c || String(c._id) !== String(id) || !location.state?.editCourse) return;
    setCourseTitle(c.title);
    setCourseDesc(c.description);
    setCourseCategory(c.category?._id || c.category || '');
    setCoursePublished(c.isPublished);
    setEditingCourse(true);
    navigate(location.pathname, { replace: true, state: null });
  }, [c, location.pathname, location.state, navigate]);

  const saveCourseInfo = async (e) => {
    e.preventDefault();
    try {
      await courseApi.updateCourse(id, {
        title: courseTitle,
        description: courseDesc,
        category: courseCategory,
        isPublished: coursePublished
      });
      setMsg({ err: '', succ: 'Cập nhật thông tin khóa học thành công!' });
      setEditingCourse(false);
      loadAll();
    } catch (e) {
      setMsg({ err: e.response?.data?.message || 'Lỗi.', succ: '' });
    }
  };

  const removeCourse = async () => {
    if (!window.confirm(`Xóa khóa học "${c?.title}"? Bài tập, bài nộp và điểm cũng bị xóa. Thao tác này không thể hoàn tác.`)) return;
    try {
      await courseApi.deleteCourse(id);
      navigate('/teacher/courses');
    } catch (e) {
      setMsg({ err: e.response?.data?.message || 'Không thể xóa khóa học.', succ: '' });
    }
  };

  const resetDocForm = () => {
    setDocTitle(''); setDocType('reading'); setDocContent(''); setDocUrl(''); setDocFile(null);
  };

  const addDoc = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append('title', docTitle);
      fd.append('type', docType);
      if (docType === 'reading') fd.append('content', docContent);
      if (docType === 'video') fd.append('url', docUrl);
      if (docType === 'pdf') {
        if (!docFile) {
          setMsg({ err: 'Vui lòng chọn file PDF để tải lên.', succ: '' });
          return;
        }
        fd.append('file', docFile);
      }
      await courseApi.addDocument(id, fd);
      setMsg({ err: '', succ: 'Thêm thành công!' });
      resetDocForm();
      loadAll();
    } catch (e) {
      setMsg({ err: e.response?.data?.message || 'Lỗi.', succ: '' });
    }
  };

  const removeDoc = async (docId) => {
    if (!window.confirm('Xóa tài liệu này?')) return;
    try {
      await courseApi.deleteDocument(id, docId);
      setMsg({ err: '', succ: 'Xóa tài liệu thành công!' });
      loadAll();
    } catch (e) {
      setMsg({ err: e.response?.data?.message || 'Lỗi.', succ: '' });
    }
  };

  const startEditDoc = (d) => {
    setEditingDocId(d._id);
    setEditDocTitle(d.title);
    setEditDocType(d.type);
    setEditDocContent(d.content || '');
    setEditDocUrl(d.url || '');
    setEditDocFile(null);
  };

  const saveEditDoc = async (docId) => {
    try {
      const fd = new FormData();
      fd.append('title', editDocTitle);
      fd.append('type', editDocType);
      if (editDocType === 'reading') fd.append('content', editDocContent);
      if (editDocType === 'video') fd.append('url', editDocUrl);
      if (editDocType === 'pdf' && editDocFile) fd.append('file', editDocFile);
      await courseApi.updateDocument(id, docId, fd);
      setMsg({ err: '', succ: 'Cập nhật tài liệu thành công!' });
      setEditingDocId(null);
      loadAll();
    } catch (e) {
      setMsg({ err: e.response?.data?.message || 'Lỗi.', succ: '' });
    }
  };

  const addAssign = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    try {
      const formData = new FormData();
      formData.append('title', aTitle);
      formData.append('description', aDesc);
      formData.append('maxScore', maxScore);
      formData.append('dueDate', dueDate);
      if (aFile) formData.append('file', aFile);
      await assignmentApi.createAssignment(id, formData);
      setMsg({ err: '', succ: 'Tạo thành công!' });
      setATitle(''); setADesc(''); setAFile(null); setDueDate('');
      form.reset();
      loadAll();
    } catch (e) {
      setMsg({ err: e.response?.data?.message || 'Lỗi.', succ: '' });
    }
  };

  const removeAssign = async (assignmentId) => {
    if (!window.confirm('Xóa bài tập này? Toàn bộ bài nộp và điểm của bài tập cũng bị xóa vĩnh viễn.')) return;
    try {
      await assignmentApi.deleteAssignment(assignmentId);
      setMsg({ err: '', succ: 'Xóa bài tập thành công!' });
      loadAll();
    } catch (e) {
      setMsg({ err: e.response?.data?.message || 'Lỗi.', succ: '' });
    }
  };

  const toDatetimeLocal = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const startEditAssign = (a) => {
    setEditingAssignId(a._id);
    setEditATitle(a.title);
    setEditADesc(a.description);
    setEditAMax(a.maxScore);
    setEditADue(toDatetimeLocal(a.dueDate));
    setEditAFile(null);
  };

  const saveEditAssign = async (assignmentId) => {
    try {
      const formData = new FormData();
      formData.append('title', editATitle);
      formData.append('description', editADesc);
      formData.append('maxScore', editAMax);
      formData.append('dueDate', editADue);
      if (editAFile) formData.append('file', editAFile);
      await assignmentApi.updateAssignment(assignmentId, formData);
      setMsg({ err: '', succ: 'Cập nhật bài tập thành công!' });
      setEditingAssignId(null);
      setEditAFile(null);
      loadAll();
    } catch (e) {
      setMsg({ err: e.response?.data?.message || 'Lỗi.', succ: '' });
    }
  };

  const toggleSubmissions = async (assignmentId) => {
    if (expandedAssignment === assignmentId) {
      setExpandedAssignment(null);
      return;
    }
    setExpandedAssignment(assignmentId);
    setGradingId(null);
    try {
      const res = await assignmentApi.getSubmissions(assignmentId);
      setSubmissionsMap(prev => ({ ...prev, [assignmentId]: res.data.data || [] }));
    } catch (e) {
      setMsg({ err: 'Không tải được danh sách bài nộp.', succ: '' });
    }
  };

  const viewFile = async (request, fileName, mimeType = '') => {
    try {
      const response = await request();
      const type = mimeType || response.headers?.['content-type'] || 'application/octet-stream';
      const url = window.URL.createObjectURL(new Blob([response.data], { type }));
      const extension = fileName?.split('.').pop()?.toLowerCase();
      const kind = extension === 'pdf' ? 'pdf' : ['png', 'jpg', 'jpeg'].includes(extension) ? 'image' : 'download';
      setFilePreview({ url, fileName, kind });
    } catch (e) {
      setMsg({ err: e.response?.data?.message || 'Không thể mở tệp.', succ: '' });
    }
  };

  const startGrading = (sub) => {
    setGradingId(sub._id);
    setScoreInput(sub.score !== null && sub.score !== undefined ? String(sub.score) : '');
    setFeedbackInput(sub.feedback || '');
  };

  const submitGrade = async (assignmentId, submissionId) => {
    if (scoreInput === '' || isNaN(Number(scoreInput))) {
      setMsg({ err: 'Vui lòng nhập điểm hợp lệ.', succ: '' });
      return;
    }
    try {
      await assignmentApi.gradeSubmission(submissionId, { score: Number(scoreInput), feedback: feedbackInput });
      setMsg({ err: '', succ: 'Chấm điểm thành công!' });
      setGradingId(null);
      const res = await assignmentApi.getSubmissions(assignmentId);
      setSubmissionsMap(prev => ({ ...prev, [assignmentId]: res.data.data || [] }));
      loadAll();
    } catch (e) {
      setMsg({ err: e.response?.data?.message || 'Lỗi chấm điểm.', succ: '' });
    }
  };

  if (loading) return <div className="text-center py-20 font-bold text-slate-500">Đang tải...</div>;
  if (!c) return <div className="text-center py-20">Không thấy. <Link to="/teacher/courses" className="text-emerald-600">Quay lại</Link></div>;

  const tabs = [
    { key: 'overview', label: 'Tổng quan' },
    { key: 'materials', label: 'Tài liệu' },
    { key: 'assignments', label: 'Bài tập' },
    { key: 'stats', label: 'Thống kê' },
    { key: 'students', label: 'Sinh viên' }
  ];

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-4 flex items-center justify-between gap-3">
        <Link to="/teacher/courses" className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 hover:text-emerald-800">
          <ArrowLeft className="w-4 h-4" /> Khóa học của tôi
        </Link>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => { setTab('overview'); startEditCourse(); }} title="Chỉnh sửa khóa học" aria-label={`Chỉnh sửa khóa học ${c.title}`} className="rounded-lg p-2 text-emerald-700 hover:bg-emerald-50">
            <Pencil className="h-4 w-4" />
          </button>
          <button type="button" onClick={removeCourse} title="Xóa khóa học" aria-label={`Xóa khóa học ${c.title}`} className="rounded-lg p-2 text-red-600 hover:bg-red-50">
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {msg.succ && <div className="bg-emerald-50 border border-emerald-200 p-3 mb-4 text-emerald-700 rounded-lg text-sm">{msg.succ}</div>}
      {msg.err && <div className="bg-red-50 border border-red-200 p-3 mb-4 text-red-700 rounded-lg text-sm">{msg.err}</div>}

      <div className="flex gap-1 mb-6 bg-white border border-slate-200 rounded-xl p-1 w-fit flex-wrap">
        {tabs.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)} className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition ${tab === t.key ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}>{t.label}</button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200">
          {editingCourse ? (
            <form onSubmit={saveCourseInfo} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Tiêu đề</label>
                <input type="text" value={courseTitle} onChange={e => setCourseTitle(e.target.value)} required className="w-full border border-slate-200 p-2 rounded-lg" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Mô tả</label>
                <textarea rows={4} value={courseDesc} onChange={e => setCourseDesc(e.target.value)} required className="w-full border border-slate-200 p-2 rounded-lg"></textarea>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Danh mục</label>
                <select value={courseCategory} onChange={e => setCourseCategory(e.target.value)} required className="w-full border border-slate-200 p-2 rounded-lg bg-white">
                  <option value="" disabled>-- Chọn danh mục --</option>
                  {categories.map(cat => <option key={cat._id} value={cat._id}>{cat.name}</option>)}
                </select>
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input type="checkbox" checked={coursePublished} onChange={e => setCoursePublished(e.target.checked)} />
                Xuất bản khóa học (sinh viên có thể thấy và ghi danh)
              </label>
              <div className="space-x-2">
                <button type="submit" className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold">Lưu thay đổi</button>
                <button type="button" onClick={() => setEditingCourse(false)} className="px-4 py-2 border border-slate-200 rounded-lg">Hủy</button>
              </div>
            </form>
          ) : (
            <div className="flex justify-between items-start gap-4">
              <div>
                <span className="text-xs uppercase bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full mr-2 font-semibold">{c.category?.name || 'Chưa phân loại'}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${c.isPublished ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'}`}>{c.isPublished ? 'Đã xuất bản' : 'Chưa xuất bản'}</span>
                <h2 className="text-2xl font-extrabold text-slate-900 mt-2">{c.title}</h2>
                <p className="text-slate-600 mt-2 whitespace-pre-wrap leading-relaxed">{c.description}</p>
              </div>
              <button onClick={startEditCourse} className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold whitespace-nowrap">Sửa thông tin</button>
            </div>
          )}
        </div>
      )}

      {tab === 'materials' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200">
            <h3 className="font-bold text-slate-900 mb-4">Thêm tài liệu</h3>
            <form onSubmit={addDoc} className="space-y-4">
              <input type="text" placeholder="Tiêu đề" value={docTitle} onChange={e => setDocTitle(e.target.value)} required className="w-full border border-slate-200 p-2 rounded-lg" />

              <select value={docType} onChange={e => setDocType(e.target.value)} className="w-full border border-slate-200 p-2 rounded-lg bg-white">
                <option value="reading">Văn bản (reading)</option>
                <option value="video">Liên kết video (video)</option>
                <option value="pdf">Tài liệu đính kèm PDF (pdf)</option>
              </select>

              {docType === 'reading' && (
                <textarea rows={3} placeholder="Nội dung" value={docContent} onChange={e => setDocContent(e.target.value)} required className="w-full border border-slate-200 p-2 rounded-lg"></textarea>
              )}

              {docType === 'video' && (
                <input type="url" placeholder="Đường dẫn video (vd: https://youtube.com/...)" value={docUrl} onChange={e => setDocUrl(e.target.value)} required className="w-full border border-slate-200 p-2 rounded-lg" />
              )}

              {docType === 'pdf' && (
                <input type="file" accept=".pdf,.doc,.docx,.zip,.png,.jpg,.jpeg" onChange={e => setDocFile(e.target.files[0])} required className="w-full border border-slate-200 p-2 rounded-lg bg-white" />
              )}

              <button type="submit" className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold">Thêm</button>
            </form>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-2">
            <h3 className="font-bold text-slate-900">Danh sách</h3>
            {c.documents?.map(d => (
              <div key={d._id} className="p-3 border border-slate-100 rounded-lg">
                {editingDocId === d._id ? (
                  <div className="space-y-2">
                    <input type="text" value={editDocTitle} onChange={e => setEditDocTitle(e.target.value)} className="w-full border border-slate-200 p-2 rounded-lg" placeholder="Tiêu đề" />
                    <select value={editDocType} onChange={e => setEditDocType(e.target.value)} className="w-full border border-slate-200 p-2 rounded-lg bg-white">
                      <option value="reading">Văn bản (reading)</option>
                      <option value="video">Liên kết video (video)</option>
                      <option value="pdf">Tài liệu đính kèm PDF (pdf)</option>
                    </select>
                    {editDocType === 'reading' && (
                      <textarea rows={3} value={editDocContent} onChange={e => setEditDocContent(e.target.value)} className="w-full border border-slate-200 p-2 rounded-lg" placeholder="Nội dung"></textarea>
                    )}
                    {editDocType === 'video' && (
                      <input type="url" value={editDocUrl} onChange={e => setEditDocUrl(e.target.value)} className="w-full border border-slate-200 p-2 rounded-lg" placeholder="Đường dẫn video" />
                    )}
                    {editDocType === 'pdf' && (
                      <input type="file" accept=".pdf,.doc,.docx,.zip,.png,.jpg,.jpeg" onChange={e => setEditDocFile(e.target.files[0])} className="w-full border border-slate-200 p-2 rounded-lg bg-white" />
                    )}
                    <div className="space-x-2">
                      <button onClick={() => saveEditDoc(d._id)} className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold">Lưu</button>
                      <button onClick={() => setEditingDocId(null)} className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs">Hủy</button>
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-between items-center">
                    <span><span className="text-xs uppercase bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full mr-2 font-semibold">{d.type}</span>{d.title}</span>
                    <div className="space-x-3">
                      <button onClick={() => startEditDoc(d)} className="text-xs text-emerald-600 font-semibold">Sửa</button>
                      <button onClick={() => removeDoc(d._id)} className="text-xs text-red-600 font-semibold">Xóa</button>
                    </div>
                  </div>
                )}
              </div>
            ))}
            {(!c.documents || c.documents.length === 0) && <p className="text-sm text-slate-400">Chưa có tài liệu nào.</p>}
          </div>
        </div>
      )}

      {tab === 'assignments' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200">
            <h3 className="font-bold text-slate-900 mb-4">Tạo bài tập</h3>
            <form onSubmit={addAssign} className="space-y-4">
              <input type="text" placeholder="Tiêu đề" value={aTitle} onChange={e => setATitle(e.target.value)} required className="w-full border border-slate-200 p-2 rounded-lg" />
              <textarea rows={3} placeholder="Mô tả" value={aDesc} onChange={e => setADesc(e.target.value)} required className="w-full border border-slate-200 p-2 rounded-lg"></textarea>
              <input type="number" placeholder="Điểm tối đa" value={maxScore} onChange={e => setMaxScore(e.target.value)} required className="w-full border border-slate-200 p-2 rounded-lg" />
              <input type="datetime-local" value={dueDate} onChange={e => setDueDate(e.target.value)} required className="w-full border border-slate-200 p-2 rounded-lg" />
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">Tệp đề bài (không bắt buộc)</label>
                <input type="file" accept={ASSIGNMENT_FILE_ACCEPT} onChange={e => setAFile(e.target.files?.[0] || null)} className="w-full rounded-lg border border-slate-200 bg-white p-2 text-sm" />
                <p className="mt-1 text-xs text-slate-500">PDF, Word, OpenDocument, PowerPoint, Excel, CSV, TXT, ZIP, RAR, 7Z hoặc PNG/JPG · tối đa 20 MB</p>
                {aFile && <p className="mt-1 text-xs text-emerald-700">Đã chọn: {aFile.name} ({formatFileSize(aFile.size)})</p>}
              </div>
              <button type="submit" className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold">Tạo</button>
            </form>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3">
            <h3 className="font-bold text-slate-900">Danh sách bài tập & bài nộp</h3>
            {as.map(a => (
              <div key={a._id} className="p-3 border border-slate-100 rounded-lg">
                {editingAssignId === a._id ? (
                  <div className="space-y-2">
                    <input type="text" value={editATitle} onChange={e => setEditATitle(e.target.value)} className="w-full border border-slate-200 p-2 rounded-lg" placeholder="Tiêu đề" />
                    <textarea rows={2} value={editADesc} onChange={e => setEditADesc(e.target.value)} className="w-full border border-slate-200 p-2 rounded-lg" placeholder="Mô tả"></textarea>
                    <div className="flex gap-2">
                      <input type="number" value={editAMax} onChange={e => setEditAMax(e.target.value)} className="w-32 border border-slate-200 p-2 rounded-lg" placeholder="Điểm tối đa" />
                      <input type="datetime-local" value={editADue} onChange={e => setEditADue(e.target.value)} className="flex-1 border border-slate-200 p-2 rounded-lg" />
                    </div>
                    <div>
                      {a.attachmentName && <p className="mb-1 text-xs text-slate-500">Tệp hiện tại: {a.attachmentName}</p>}
                      <input key={editingAssignId} type="file" accept={ASSIGNMENT_FILE_ACCEPT} onChange={e => setEditAFile(e.target.files?.[0] || null)} className="w-full rounded-lg border border-slate-200 bg-white p-2 text-sm" />
                      <p className="mt-1 text-xs text-slate-500">Chọn tệp mới nếu muốn thay tệp hiện tại. Tối đa 20 MB.</p>
                    </div>
                    <div className="space-x-2">
                      <button onClick={() => saveEditAssign(a._id)} className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold">Lưu</button>
                      <button onClick={() => { setEditingAssignId(null); setEditAFile(null); }} className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs">Hủy</button>
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-between items-center">
                    <div>
                      <strong className="text-slate-800">{a.title}</strong>
                      <p className="text-xs text-slate-500">Hạn nộp: {new Date(a.dueDate).toLocaleString('vi-VN')} · Điểm tối đa: {a.maxScore}</p>
                      {a.attachmentName && (
                        <button onClick={() => viewFile(() => assignmentApi.downloadAssignmentAttachment(a._id), a.attachmentName, a.attachmentMimeType)} className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800">
                          <Paperclip className="h-3.5 w-3.5" /> Xem tệp đề bài: {a.attachmentName}
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => toggleSubmissions(a._id)} className="text-xs text-emerald-600 font-semibold">
                        {expandedAssignment === a._id ? 'Ẩn bài nộp' : 'Xem bài nộp'}
                      </button>
                      <button type="button" onClick={() => startEditAssign(a)} title="Chỉnh sửa bài tập" aria-label={`Chỉnh sửa bài tập ${a.title}`} className="rounded-lg p-2 text-emerald-700 hover:bg-emerald-50">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={() => removeAssign(a._id)} title="Xóa bài tập" aria-label={`Xóa bài tập ${a.title}`} className="rounded-lg p-2 text-red-600 hover:bg-red-50">
                        <X className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                )}

                {expandedAssignment === a._id && (
                  <div className="mt-3 pt-3 border-t border-slate-100 space-y-2">
                    {(submissionsMap[a._id] || []).length === 0 ? (
                      <p className="text-xs text-slate-400">Chưa có sinh viên nào nộp bài.</p>
                    ) : (
                      submissionsMap[a._id].map(s => {
                        const graded = s.score !== null && s.score !== undefined;
                        return (
                          <div key={s._id} className="p-3 bg-slate-50 rounded-lg text-sm">
                            <div className="flex justify-between items-start">
                              <span className="font-semibold text-slate-800">{s.student?.name} <span className="text-slate-400 font-normal">({s.student?.email})</span></span>
                              <span className="text-xs text-slate-500 whitespace-nowrap ml-2">{new Date(s.submittedAt).toLocaleString('vi-VN')}</span>
                            </div>
                            {s.textContent && <p className="text-slate-700 mt-1 whitespace-pre-wrap">{s.textContent}</p>}
                            {s.fileName && (
                              <div className="mt-2 flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-white p-2">
                                <span className="inline-flex min-w-0 items-center gap-1.5 text-xs text-slate-600">
                                  <Paperclip className="h-3.5 w-3.5 shrink-0" />
                                  <span className="break-all">{s.fileName}</span>
                                  {s.fileSize > 0 && <span className="shrink-0 text-slate-400">({formatFileSize(s.fileSize)})</span>}
                                </span>
                                <button onClick={() => viewFile(() => assignmentApi.downloadSubmissionFile(s._id), s.fileName, s.fileMimeType)} className="ml-auto inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100">
                                  <Eye className="h-3.5 w-3.5" /> Xem / tải bài nộp
                                </button>
                              </div>
                            )}

                            {graded ? (
                              <p className="text-emerald-700 font-bold mt-2">
                                Điểm: {s.score}/{a.maxScore}{s.feedback ? ` — Nhận xét: ${s.feedback}` : ''}
                              </p>
                            ) : (
                              <p className="text-amber-600 font-semibold mt-2">Chưa chấm điểm</p>
                            )}

                            {gradingId === s._id ? (
                              <div className="mt-2 flex flex-wrap items-center gap-2">
                                <input
                                  type="number" min="0" max={a.maxScore}
                                  value={scoreInput} onChange={e => setScoreInput(e.target.value)}
                                  placeholder="Điểm" className="w-24 border border-slate-200 p-1.5 rounded-lg"
                                />
                                <input
                                  type="text" value={feedbackInput} onChange={e => setFeedbackInput(e.target.value)}
                                  placeholder="Nhận xét (tùy chọn)" className="flex-1 min-w-[160px] border border-slate-200 p-1.5 rounded-lg"
                                />
                                <button onClick={() => submitGrade(a._id, s._id)} className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold">Lưu điểm</button>
                                <button onClick={() => setGradingId(null)} className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs">Hủy</button>
                              </div>
                            ) : (
                              <button onClick={() => startGrading(s)} className="mt-2 text-xs text-emerald-600 font-semibold">
                                {graded ? 'Sửa điểm' : 'Chấm điểm'}
                              </button>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            ))}
            {as.length === 0 && <p className="text-sm text-slate-400">Chưa có bài tập nào.</p>}
          </div>
        </div>
      )}

      {tab === 'stats' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200">
              <p className="text-slate-500 text-xs font-medium">Sinh viên ghi danh</p>
              <p className="text-2xl font-extrabold text-slate-900">{stats?.totalStudents ?? 0}</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200">
              <p className="text-slate-500 text-xs font-medium">Bài tập</p>
              <p className="text-2xl font-extrabold text-slate-900">{stats?.totalAssignments ?? 0}</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200">
              <p className="text-slate-500 text-xs font-medium">Lượt nộp bài</p>
              <p className="text-2xl font-extrabold text-slate-900">{stats?.totalSubmitted ?? 0}</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200">
              <p className="text-slate-500 text-xs font-medium">Đã chấm điểm</p>
              <p className="text-2xl font-extrabold text-slate-900">{stats?.totalGraded ?? 0}</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200">
            <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2"><BarChart3 className="w-4 h-4 text-emerald-600" /> Điểm trung bình theo bài tập</h3>
            {!stats || stats.perAssignment.length === 0 ? (
              <p className="text-sm text-slate-400">Chưa có bài tập nào để thống kê.</p>
            ) : (
              <div style={{ width: '100%', height: 260 }}>
                <ResponsiveContainer>
                  <BarChart data={stats.perAssignment} barSize={48}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="title" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={{ stroke: '#e2e8f0' }} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: 8, borderColor: '#e2e8f0' }} formatter={(v) => (v === null ? 'Chưa chấm' : v)} />
                    <Bar dataKey="averageScore" fill="#059669" radius={[8, 8, 0, 0]} name="Điểm trung bình" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {stats && stats.perAssignment.length > 0 && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 overflow-x-auto">
              <h3 className="font-bold text-slate-900 mb-4">Chi tiết theo bài tập</h3>
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                    <th className="p-2">Bài tập</th>
                    <th className="p-2">Đã nộp</th>
                    <th className="p-2">Đã chấm</th>
                    <th className="p-2">Điểm TB</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.perAssignment.map((a) => (
                    <tr key={a.assignmentId} className="border-b border-slate-100">
                      <td className="p-2 font-medium text-slate-800">{a.title}</td>
                      <td className="p-2 text-slate-600">{a.submittedCount}</td>
                      <td className="p-2 text-slate-600">{a.gradedCount}</td>
                      <td className="p-2 text-slate-600">{a.averageScore !== null ? `${a.averageScore}/${a.maxScore}` : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'students' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200">
          <h3 className="font-bold text-slate-900 mb-4">Sinh viên đã ghi danh ({sts.length})</h3>
          {sts.map(s => <div key={s.enrollmentId || s._id} className="p-2 border-b border-slate-100 flex justify-between"><span className="text-slate-800">{s.student?.name || s.name}</span><span className="text-slate-500 text-sm">{s.student?.email}</span></div>)}
          {sts.length === 0 && <p className="text-sm text-slate-400">Chưa có sinh viên ghi danh.</p>}
        </div>
      )}

      {filePreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4" onClick={() => setFilePreview(null)}>
          <section role="dialog" aria-modal="true" aria-label={`Xem tệp ${filePreview.fileName}`} className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl" onClick={e => e.stopPropagation()}>
            <header className="flex items-center justify-between gap-3 border-b border-slate-200 p-4">
              <div className="min-w-0">
                <h2 className="truncate font-bold text-slate-900">{filePreview.fileName}</h2>
                <p className="text-xs text-slate-500">Xem trước PDF và ảnh; các định dạng khác có thể tải về để mở.</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <a href={filePreview.url} download={filePreview.fileName} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
                  <Download className="h-4 w-4" /> Tải xuống
                </a>
                <button onClick={() => setFilePreview(null)} aria-label="Đóng xem trước" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900">
                  <X className="h-5 w-5" />
                </button>
              </div>
            </header>
            <div className="min-h-[55vh] overflow-auto bg-slate-100 p-3">
              {filePreview.kind === 'pdf' && <iframe title={filePreview.fileName} src={filePreview.url} className="h-[70vh] w-full rounded-lg bg-white" />}
              {filePreview.kind === 'image' && <img src={filePreview.url} alt={filePreview.fileName} className="mx-auto max-h-[75vh] max-w-full rounded-lg object-contain" />}
              {filePreview.kind === 'download' && (
                <div className="mx-auto flex min-h-[55vh] max-w-lg flex-col items-center justify-center text-center">
                  <Paperclip className="mb-3 h-10 w-10 text-indigo-500" />
                  <p className="font-semibold text-slate-800">Định dạng này không xem trực tiếp trong trình duyệt.</p>
                  <p className="mt-1 text-sm text-slate-500">Tải tệp xuống để mở bằng Word, Excel, PowerPoint hoặc giải nén ZIP/RAR.</p>
                  <a href={filePreview.url} download={filePreview.fileName} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
                    <Download className="h-4 w-4" /> Tải tệp
                  </a>
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
