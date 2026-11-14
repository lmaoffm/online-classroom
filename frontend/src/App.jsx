import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ProtectedRoute, RoleRoute } from './routes/ProtectedRoute.jsx';
import Navbar from './components/Navbar.jsx';

import Home from './pages/Home.jsx';
import Login from './pages/auth/Login.jsx';
import Register from './pages/auth/Register.jsx';
import NotFound from './pages/NotFound.jsx';

// Placeholders cho Phase 5
import CourseList from './pages/courses/CourseList.jsx';
import CourseDetail from './pages/courses/CourseDetail.jsx';
import StudentMyCourses from './pages/student/StudentMyCourses.jsx';
import StudentLearn from './pages/student/StudentLearn.jsx';
import TeacherCourses from './pages/teacher/TeacherCourses.jsx';
import TeacherCourseManage from './pages/teacher/TeacherCourseManage.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-gray-900">
          <Navbar />
          <div className="flex-grow">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/courses" element={<CourseList />} />
              <Route path="/courses/:id" element={<CourseDetail />} />

              {/* Student Routes */}
              <Route
                path="/student/my-courses"
                element={
                  <RoleRoute allowedRoles={['student']}>
                    <StudentMyCourses />
                  </RoleRoute>
                }
              />
              <Route
                path="/student/courses/:id/learn"
                element={
                  <RoleRoute allowedRoles={['student']}>
                    <StudentLearn />
                  </RoleRoute>
                }
              />

              {/* Teacher Routes */}
              <Route
                path="/teacher/courses"
                element={
                  <RoleRoute allowedRoles={['teacher', 'admin']}>
                    <TeacherCourses />
                  </RoleRoute>
                }
              />
              <Route
                path="/teacher/courses/:id/manage"
                element={
                  <RoleRoute allowedRoles={['teacher', 'admin']}>
                    <TeacherCourseManage />
                  </RoleRoute>
                }
              />

              {/* Admin Routes */}
              <Route
                path="/admin"
                element={
                  <RoleRoute allowedRoles={['admin']}>
                    <AdminDashboard />
                  </RoleRoute>
                }
              />

              {/* 404 */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </div>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
