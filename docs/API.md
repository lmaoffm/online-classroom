# Tài liệu API Hệ thống Online Classroom (MERN Stack)

Tổng quan danh sách các RESTful API endpoints của backend. Tất cả các endpoint yêu cầu xác thực đều sử dụng Header `Authorization: Bearer <JWT_TOKEN>`.

---

## 1. Authentication (`/api/auth`)
- `POST /api/auth/register`: Đăng ký tài khoản mới (`name`, `email`, `password`, `role`: `student` | `teacher`).
- `POST /api/auth/login`: Đăng nhập hệ thống, trả về JWT token và thông tin user.
- `POST /api/auth/google`: Đăng nhập/Đăng ký bằng tài khoản Google (`credential`: ID token JWT từ Google Identity Services). Tự động tạo tài khoản mới (role mặc định `student`) nếu email chưa tồn tại, hoặc liên kết `googleId` vào tài khoản email đã có. Yêu cầu backend đã cấu hình `GOOGLE_CLIENT_ID` (xem README).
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
- `PUT /api/courses/:id/documents/:docId`: Cập nhật tài liệu (Yêu cầu Teacher sở hữu).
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
- `GET /api/courses/:id/assignments`: Lấy bài tập của khóa học (giảng viên sở hữu hoặc sinh viên đã ghi danh).
- `POST /api/courses/:id/assignments`: Tạo bài tập, gửi `multipart/form-data` với `title`, `description`, `dueDate`, `maxScore` và tệp tùy chọn (giảng viên sở hữu).
- `GET /api/assignments/:id/attachment`: Tải tệp đề bài (giảng viên sở hữu, sinh viên đã ghi danh hoặc Admin).
- `PUT /api/assignments/:id`: Cập nhật bài tập (Yêu cầu Teacher sở hữu).
- `DELETE /api/assignments/:id`: Xóa bài tập (Yêu cầu Teacher sở hữu).
- `POST /api/assignments/:id/submit`: Nộp `textContent`, tệp (`file`) hoặc cả hai trong `multipart/form-data` (sinh viên đã ghi danh).
- `GET /api/assignments/:id/submissions`: Xem bài nộp của bài tập (giảng viên sở hữu hoặc Admin).
- `GET /api/submissions/:id/file`: Tải tệp bài nộp (sinh viên sở hữu, giảng viên phụ trách hoặc Admin).
- `GET /api/submissions/mine`: Lấy bài nộp của sinh viên hiện tại.
- `PATCH /api/submissions/:id/grade`: Chấm điểm (`score`) và nhận xét (`feedback`) bài nộp (giảng viên phụ trách).

Tệp đề bài và bài nộp hỗ trợ PDF, Word, OpenDocument, TXT, PowerPoint, Excel, CSV, ZIP, RAR, 7Z và ảnh PNG/JPG; giới hạn 20 MB mỗi tệp. Đường dẫn lưu trữ nội bộ không được trả về cho trình duyệt.

---

## 7. Admin API (`/api/admin`)
- `GET /api/admin/users`: Lấy danh sách toàn bộ người dùng trong hệ thống (Yêu cầu Admin).
- `PATCH /api/admin/users/:id/status`: Khóa hoặc mở khóa tài khoản người dùng (`isActive`) (Yêu cầu Admin).
- `GET /api/admin/courses`: Lấy danh sách toàn bộ khóa học trong hệ thống (Yêu cầu Admin).
- `GET /api/admin/assignment-progress`: Xem từng sinh viên, bài tập và trạng thái chưa nộp/đã nộp/đã chấm trên toàn hệ thống (Yêu cầu Admin).
