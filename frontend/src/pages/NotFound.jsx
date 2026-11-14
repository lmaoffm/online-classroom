import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center bg-gray-50 px-4">
      <h1 className="text-9xl font-extrabold text-indigo-600 tracking-widest">404</h1>
      <div className="bg-indigo-200 px-2 text-sm rounded rotate-12 absolute">
        Không tìm thấy trang
      </div>
      <p className="text-2xl font-semibold text-gray-700 mt-4">Oops! Trang bạn tìm kiếm không tồn tại.</p>
      <p className="text-gray-500 mt-2 mb-8">Trang có thể đã bị di chuyển hoặc không tồn tại.</p>
      <Link
        to="/"
        className="px-6 py-3 bg-indigo-600 text-white font-medium rounded-md hover:bg-indigo-700 transition"
      >
        Trở về trang chủ
      </Link>
    </div>
  );
};

export default NotFound;
