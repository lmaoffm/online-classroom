import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { courseApi, categoryApi } from '../../api/index.js';

export default function TeacherCourses() {
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [error, setError] = useState('');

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

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900">Quản lý khóa học của tôi</h1>
        <button onClick={() => setShowModal(true)} className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 font-medium">+ Tạo khóa học mới</button>
      </div>

      {courses.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-lg shadow border"><p className="text-gray-500">Bạn chưa tạo khóa học nào.</p></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <div key={course._id} className="bg-white rounded-lg shadow border flex flex-col justify-between overflow-hidden">
              <div className="p-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-indigo-100 text-indigo-800">{course.category?.name}</span>
                  <span className={`text-xs px-2 py-0.5 rounded font-semibold ${course.isPublished ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>{course.isPublished ? 'Published' : 'Unpublished'}</span>
                </div>
                <h3 className="text-xl font-bold mt-2 mb-2">{course.title}</h3>
                <p className="text-gray-600 text-sm line-clamp-3 mb-4">{course.description}</p>
              </div>
              <div className="px-6 py-4 bg-gray-50 border-t flex justify-between items-center">
                <Link to={`/teacher/courses/${course._id}/manage`} className="text-indigo-600 hover:underline font-medium text-sm">Quản lý nội dung →</Link>
                <div className="space-x-2">
                  <button onClick={() => courseApi.togglePublish(course._id).then(fetchData)} className="text-xs text-gray-600 font-medium">{course.isPublished ? 'Ẩn' : 'Hiện'}</button>
                  <button onClick={() => { if(window.confirm('Xóa?')) courseApi.deleteCourse(course._id).then(fetchData); }} className="text-xs text-red-600 font-medium">Xóa</button>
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
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">Tạo mới</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
