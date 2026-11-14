import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { enrollmentApi } from '../../api/index.js';

export default function StudentMyCourses() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    enrollmentApi.getMyEnrollments()
      .then((res) => setEnrollments(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-extrabold text-gray-900 mb-8">Khóa học của tôi</h1>
      {enrollments.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-lg shadow border"><p className="text-gray-500">Bạn chưa ghi danh khóa học nào.</p></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {enrollments.map((item) => {
            const course = item.course;
            if (!course) return null;
            const progress = item.progress || { percent: 0, submittedCount: 0, totalAssignments: 0 };
            return (
              <div key={item._id} className="bg-white rounded-lg shadow border flex flex-col justify-between overflow-hidden">
                <div className="p-6">
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-indigo-100 text-indigo-800">{course.category?.name}</span>
                  <h3 className="text-xl font-bold mt-2 mb-2">{course.title}</h3>
                  <p className="text-gray-600 text-sm line-clamp-2 mb-4">{course.description}</p>
                  
                  {/* Tiến trình học tập */}
                  <div className="mb-4">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-gray-700">Tiến trình nộp bài:</span>
                      <span className="font-bold text-indigo-600">{progress.submittedCount}/{progress.totalAssignments} ({progress.percent}%)</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                      <div className="bg-indigo-600 h-2.5 rounded-full" style={{ width: `${progress.percent}%` }}></div>
                    </div>
                  </div>
                </div>
                <div className="px-6 py-4 bg-gray-50 border-t flex justify-between items-center">
                  <Link to={`/student/courses/${course._id}/learn`} className="text-indigo-600 hover:text-indigo-800 font-medium text-sm">
                    Vào học & Làm bài →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
