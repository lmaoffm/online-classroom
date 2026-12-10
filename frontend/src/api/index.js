import api from './axiosInstance.js';

export const authApi = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (data) => api.post('/auth/register', data),
  googleAuth: (credential) => api.post('/auth/google', { credential }),
  getMe: () => api.get('/auth/me')
};

export const courseApi = {
  getCourses: (params) => api.get('/courses', { params }),
  getCourseById: (id) => api.get(`/courses/${id}`),
  getMyCourses: () => api.get('/courses/mine'),
  createCourse: (data) => api.post('/courses', data),
  updateCourse: (id, data) => api.put(`/courses/${id}`, data),
  deleteCourse: (id) => api.delete(`/courses/${id}`),
  togglePublish: (id) => api.patch(`/courses/${id}/publish`),
  addDocument: (id, data) => api.post(`/courses/${id}/documents`, data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  updateDocument: (id, docId, data) => api.put(`/courses/${id}/documents/${docId}`, data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  deleteDocument: (id, docId) => api.delete(`/courses/${id}/documents/${docId}`),
  getStudents: (id) => api.get(`/courses/${id}/students`),
  // responseType: 'blob' để nhận file nhị phân thay vì JSON.
  downloadDocument: (id, docId) => api.get(`/courses/${id}/documents/${docId}/download`, {
    responseType: 'blob'
  }),
  getStats: (id) => api.get(`/courses/${id}/stats`),
  getCertificate: (id) => api.get(`/courses/${id}/certificate`, { responseType: 'blob' })
};

export const categoryApi = {
  getCategories: () => api.get('/categories'),
  createCategory: (data) => api.post('/categories', data),
  updateCategory: (id, data) => api.put(`/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/categories/${id}`)
};

export const enrollmentApi = {
  enroll: (courseId) => api.post(`/courses/${courseId}/enroll`),
  unenroll: (courseId) => api.delete(`/courses/${courseId}/enroll`),
  getMyEnrollments: () => api.get('/enrollments/mine')
};

export const assignmentApi = {
  getAssignments: (courseId) => api.get(`/courses/${courseId}/assignments`),
  createAssignment: (courseId, data) => api.post(`/courses/${courseId}/assignments`, data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  updateAssignment: (assignmentId, data) => api.put(`/assignments/${assignmentId}`, data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  deleteAssignment: (assignmentId) => api.delete(`/assignments/${assignmentId}`),
  downloadAssignmentAttachment: (assignmentId) => api.get(`/assignments/${assignmentId}/attachment`, {
    responseType: 'blob'
  }),
  submitAssignment: (assignmentId, formData) => api.post(`/assignments/${assignmentId}/submit`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getSubmissions: (assignmentId) => api.get(`/assignments/${assignmentId}/submissions`),
  downloadSubmissionFile: (submissionId) => api.get(`/submissions/${submissionId}/file`, {
    responseType: 'blob'
  }),
  gradeSubmission: (submissionId, data) => api.patch(`/submissions/${submissionId}/grade`, data),
  getMySubmissions: () => api.get('/submissions/mine')
};

export const adminApi = {
  getUsers: (params) => api.get('/admin/users', { params }),
  toggleUserStatus: (id) => api.patch(`/admin/users/${id}/status`),
  getCourses: (params) => api.get('/admin/courses', { params }),
  getAssignmentProgress: () => api.get('/admin/assignment-progress')
};

export const notificationApi = {
  getMyNotifications: (limit) => api.get('/notifications/mine', { params: limit ? { limit } : {} }),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markAsRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllAsRead: () => api.patch('/notifications/read-all')
};
