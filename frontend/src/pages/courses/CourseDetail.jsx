import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { courseApi, enrollmentApi } from '../../api/index.js';
import { useAuth } from '../../context/AuthContext.jsx';

export default function CourseDetail() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolled, setEnrolled] = useState(false);
  const [message, setMessage] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    courseApi.getCourseById(id)
      .then((res) => setCourse(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));

    if (user && user.role === 'student') {
      enrollmentApi.getMyEnrollments().then((res) => {
        setEnrolled(res.data.data.some((i) => i.course?._id === id));
      }).catch(console.error);
    }
  }, [id, user]);

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div></div>;
  if (!course) return <div className="text-center py-20"><h2 className="text-2xl font-bold">Không tìm thấy khóa học</h2></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow border p-8 mb-6">
        <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-indigo-100 text-indigo-800">{course.category?.name}</span>
        <h1 className="text-3xl font-extrabold mt-2 mb-4">{course.title}</h1>
        <p className="text-gray-600 mb-6">{course.description}</p>
        <div className="flex justify-between items-center border-t pt-4">
          <span className="text-sm text-gray-600">Giảng viên: <strong className="text-gray-900">{course.teacher?.name}</strong></span>
          {user && user.role === 'student' && (
            <div>
              {enrolled ? (
                <div className="space-x-4">
                  <button onClick={() => navigate(`/student/courses/${id}/learn`)} className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 font-medium">Vào học ngay</button>
                  <button onClick={() => enrollmentApi.unenroll(id).then(() => setEnrolled(false))} className="px-4 py-2 bg-red-100 text-red-700 rounded-md hover:bg-red-200 font-medium">Hủy ghi danh</button>
                </div>
              ) : (
                <button onClick={() => enrollmentApi.enroll(id).then(() => setEnrolled(true))} className="px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 font-medium">Ghi danh khóa học</button>
              )}
            </div>
          )}
        </div>
        {message && <p className="mt-4 text-sm font-medium text-indigo-600">{message}</p>}
      </div>
    </div>
  );
}
