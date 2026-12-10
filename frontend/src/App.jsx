import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { RoleRoute } from './routes/ProtectedRoute.jsx';

import PublicLayout from './layouts/PublicLayout.jsx';
import StudentLayout from './layouts/StudentLayout.jsx';
import TeacherLayout from './layouts/TeacherLayout.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';

import Home from './pages/Home.jsx';
import Login from './pages/auth/Login.jsx';
import Register from './pages/auth/Register.jsx';
import NotFound from './pages/NotFound.jsx';

import CourseList from './pages/courses/CourseList.jsx';
import CourseDetail from './pages/courses/CourseDetail.jsx';
import StudentMyCourses from './pages/student/StudentMyCourses.jsx';
import StudentAssignments from './pages/student/StudentAssignments.jsx';
import StudentResults from './pages/student/StudentResults.jsx';
import StudentLearn from './pages/student/StudentLearn.jsx';
import TeacherCourses from './pages/teacher/TeacherCourses.jsx';
import TeacherCourseManage from './pages/teacher/TeacherCourseManage.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes with PublicLayout */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/courses" element={<CourseList />} />
            <Route path="/courses/:id" element={<CourseDetail />} />
          </Route>

          {/* Student Routes with StudentLayout */}
          <Route
            element={
              <RoleRoute allowedRoles={['student']}>
                <StudentLayout />
              </RoleRoute>
            }
          >
            <Route path="/student/my-courses" element={<StudentMyCourses />} />
            <Route path="/student/assignments" element={<StudentAssignments />} />
            <Route path="/student/results" element={<StudentResults />} />
            <Route path="/student/courses/:id/learn" element={<StudentLearn />} />
          </Route>

          {/* Teacher Routes with TeacherLayout */}
          <Route
            element={
              <RoleRoute allowedRoles={['teacher', 'admin']}>
                <TeacherLayout />
              </RoleRoute>
            }
          >
            <Route path="/teacher/courses" element={<TeacherCourses />} />
            <Route path="/teacher/courses/:id/manage" element={<TeacherCourseManage />} />
          </Route>

          {/* Admin Routes with AdminLayout */}
          <Route
            element={
              <RoleRoute allowedRoles={['admin']}>
                <AdminLayout />
              </RoleRoute>
            }
          >
            <Route path="/admin" element={<AdminDashboard />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
