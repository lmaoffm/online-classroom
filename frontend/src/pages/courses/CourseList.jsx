import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { courseApi, categoryApi, enrollmentApi } from '../../api/index.js';
import { useAuth } from '../../context/AuthContext.jsx';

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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-extrabold text-gray-900 mb-8">Khóa học trực tuyến</h1>

      <div className="flex flex-col md:flex-row gap-4 mb-8">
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
          className="flex-1 px-4 py-2 border rounded-md"
        />
        <select
          value={category}
          onChange={(e) => {
            const p = new URLSearchParams(searchParams);
            if (e.target.value) p.set('category', e.target.value); else p.delete('category');
            p.set('page', '1');
            setSearchParams(p);
          }}
          className="w-full md:w-64 px-4 py-2 border rounded-md bg-white"
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div></div>
      ) : courses.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-lg shadow border"><p className="text-gray-500">Không tìm thấy khóa học.</p></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <div key={course._id} className="bg-white rounded-lg shadow border flex flex-col justify-between overflow-hidden">
              <div className="p-6">
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-indigo-100 text-indigo-800">{course.category?.name}</span>
                <h3 className="text-xl font-bold mt-2 mb-2">{course.title}</h3>
                <p className="text-gray-600 text-sm line-clamp-3">{course.description}</p>
              </div>
              <div className="px-6 py-4 bg-gray-50 border-t flex justify-between items-center">
                <Link to={`/courses/${course._id}`} className="text-indigo-600 font-medium text-sm">Xem chi tiết →</Link>
                {user && user.role === 'student' && myEnrollments.includes(course._id) && (
                  <span className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded">Đã ghi danh</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
