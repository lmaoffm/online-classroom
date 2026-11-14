# Tài liệu API Hệ thống Online Classroom (MERN Stack)

Tổng quan danh sách các RESTful API endpoints của backend. Tất cả các endpoint yêu cầu xác thực đều sử dụng Header `Authorization: Bearer <JWT_TOKEN>`.

---

## 1. Authentication (`/api/auth`)
- `POST /api/auth/register`: Đăng ký tài khoản mới (`name`, `email`, `password`, `role`: `student` | `teacher`).
- `POST /api/auth/login`: Đăng nhập hệ thống, trả về JWT token và thông tin user.
- `GET /api/auth/me`: Lấy thông tin tài khoản hiện tại (Yêu cầu đăng nhập).

---

## 2. Categories (`/api/categories`)
- `GET /api/categories`: Lấy danh sách toàn bộ danh mục khóa học (Public).
- `POST /api/categories`: Tạo danh mục mới (Yêu cầu Admin).
- `DELETE /api/categories/:id`: Xóa danh mục (Yêu cầu Admin).

---

## 3. Courses (`/api/courses`)
- `GET /api/courses`: Lấy danh sách khóa học có phân trang, tìm kiếm (`search`), lọc theo danh mục (`category`).
- `GET /api/courses/my`: Lấy danh sách khóa học do giảng viên hiện tại tạo (Yêu cầu Teacher).
- `GET /api/courses/:id`: Lấy chi tiết một khóa học (bao gồm danh sách tài liệu).
- `POST /api/courses`: Tạo khóa học mới (Yêu cầu Teacher).
- `PUT /api/courses/:id`: Cập nhật thông tin khóa học (Yêu cầu Teacher sở hữu).
- `DELETE /api/courses/:id`: Xóa khóa học (Yêu cầu Teacher sở hữu hoặc Admin).
- `PATCH /api/courses/:id/publish`: Bật/tắt trạng thái xuất bản khóa học (Yêu cầu Teacher sở hữu).

---

## 4. Course Documents & Students (`/api/courses`)
- `POST /api/courses/:id/documents`: Thêm tài liệu học tập (`reading`, `video`, `pdf`) (Yêu cầu Teacher sở hữu).
- `DELETE /api/courses/:id/documents/:docId`: Xóa tài liệu (Yêu cầu Teacher sở hữu).
- `GET /api/courses/:id/documents/:docId/download`: Tải file tài liệu PDF bảo mật (Kiểm tra quyền ghi danh hoặc sở hữu).
- `GET /api/courses/:id/students`: Lấy danh sách sinh viên đã ghi danh vào khóa học (Yêu cầu Teacher sở hữu).

---

## 5. Enrollments (`/api/enrollments`)
- `POST /api/enrollments/:courseId`: Ghi danh vào khóa học (Yêu cầu Student).
- `DELETE /api/enrollments/:courseId`: Hủy ghi danh khỏi khóa học (Yêu cầu Student).
- `GET /api/enrollments/my`: Lấy danh sách các khóa học đã ghi danh kèm tiến trình học tập (`percent`).

---

## 6. Assignments & Submissions (`/api/assignments`)
- `GET /api/assignments/course/:courseId`: Lấy danh sách bài tập của khóa học.
- `POST /api/assignments/course/:courseId`: Tạo bài tập mới (Yêu cầu Teacher sở hữu).
- `DELETE /api/assignments/:id`: Xóa bài tập (Yêu cầu Teacher sở hữu).
- `POST /api/assignments/:id/submit`: Nộp bài tập (text hoặc file upload) (Yêu cầu Student đã ghi danh).
- `GET /api/assignments/:assignmentId/submissions`: Lấy danh sách bài nộp của một bài tập (Yêu cầu Teacher).
- `GET /api/assignments/my/submissions`: Lấy danh sách bài nộp của sinh viên hiện tại.
- `PATCH /api/assignments/submissions/:id/grade`: Chấm điểm và nhận xét bài nộp (Yêu cầu Teacher).

---

## 7. Admin API (`/api/admin`)
- `GET /api/admin/users`: Lấy danh sách toàn bộ người dùng trong hệ thống (Yêu cầu Admin).
- `PATCH /api/admin/users/:id/status`: Khóa hoặc mở khóa tài khoản người dùng (`isActive`) (Yêu cầu Admin).
- `GET /api/admin/courses`: Lấy danh sách toàn bộ khóa học trong hệ thống (Yêu cầu Admin).
