# Tài liệu API Online Classroom

Tài liệu này mô tả các REST API được khai báo trong backend/src/routes. Endpoint cần đăng nhập nhận JWT qua header Authorization: Bearer <JWT_TOKEN>. Backend dùng tiền tố /api.

## Health check

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| GET | /api/health | Công khai | Kiểm tra API đang hoạt động; trả trạng thái thành công và thời điểm phản hồi. |

## 1. Xác thực (/api/auth)

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| POST | /api/auth/register | Công khai | Đăng ký Student hoặc Teacher; không cho tự đăng ký Admin. |
| POST | /api/auth/login | Công khai | Đăng nhập email/mật khẩu và nhận JWT. |
| POST | /api/auth/google | Công khai | Xác minh Google ID token; tạo tài khoản Student nếu email chưa tồn tại, hoặc liên kết Google với tài khoản cùng email. Cần cấu hình GOOGLE_CLIENT_ID. |
| GET | /api/auth/me | Đã đăng nhập | Lấy thông tin tài khoản hiện tại. |

## 2. Danh mục (/api/categories)

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| GET | /api/categories | Công khai | Lấy danh sách danh mục. |
| POST | /api/categories | Admin | Tạo danh mục. |
| PUT | /api/categories/:id | Admin | Cập nhật tên hoặc mô tả danh mục. |
| DELETE | /api/categories/:id | Admin | Xóa danh mục nếu không còn khóa học tham chiếu. |

## 3. Khóa học và tài liệu (/api/courses)

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| GET | /api/courses | Công khai | Liệt kê khóa học đã xuất bản; hỗ trợ page, limit (mặc định 12), search theo tiêu đề và category. |
| GET | /api/courses/mine | Teacher hoặc Admin | Lấy khóa học có teacher trùng tài khoản hiện tại. |
| GET | /api/courses/:id | Công khai | Lấy thông tin khóa học. Khóa chưa xuất bản hiện bị từ chối với mọi người, kể cả giảng viên sở hữu/Admin, vì route không gắn middleware protect nên controller không nhận được req.user. |
| POST | /api/courses | Teacher hoặc Admin | Tạo khóa học; người tạo được gán làm teacher. |
| PUT | /api/courses/:id | Teacher sở hữu hoặc Admin | Cập nhật tiêu đề, mô tả, danh mục hoặc trạng thái xuất bản. |
| DELETE | /api/courses/:id | Teacher sở hữu hoặc Admin | Xóa khóa học và các bản ghi ghi danh; hiện không xóa dây chuyền Assignment, Submission hoặc tệp liên quan. |
| PATCH | /api/courses/:id/publish | Teacher sở hữu hoặc Admin | Bật/tắt xuất bản khóa học. |
| POST | /api/courses/:id/documents | Teacher sở hữu hoặc Admin | Thêm tài liệu loại reading, video hoặc pdf; nhận multipart/form-data. |
| PUT | /api/courses/:id/documents/:docId | Teacher sở hữu hoặc Admin | Cập nhật tài liệu. |
| DELETE | /api/courses/:id/documents/:docId | Teacher sở hữu hoặc Admin | Xóa tài liệu. |
| GET | /api/courses/:id/documents/:docId/download | Teacher chủ khóa, Admin hoặc Student đã ghi danh | Tải tệp tài liệu có kiểm tra quyền. |
| GET | /api/courses/:id/students | Teacher sở hữu hoặc Admin | Xem sinh viên đã ghi danh. |
| GET | /api/courses/:id/stats | Teacher sở hữu hoặc Admin | Xem số bài nộp, số bài đã chấm và điểm trung bình theo bài tập. |
| GET | /api/courses/:id/certificate | Student đã ghi danh | Tải chứng chỉ PDF khi đã nộp mọi bài tập trong khóa học; không yêu cầu bài phải được chấm, nhưng khóa học phải có ít nhất một bài tập. |

### Tải tệp tài liệu khóa học

Middleware tải tài liệu khóa học giới hạn 10 MB và cho qua các MIME type hoặc phần mở rộng PDF, DOC/DOCX, ZIP, PNG, JPG/JPEG. Controller yêu cầu tệp khi type là pdf nhưng không kiểm tra phần mở rộng có thật là PDF; nếu gửi tệp cho reading/video thì controller bỏ qua đường dẫn, có thể để lại tệp mồ côi trong uploads. Theo luồng dự kiến, reading dùng content, còn video dùng url.

## 4. Ghi danh (/api/courses, /api/enrollments)

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| POST | /api/courses/:id/enroll | Student | Ghi danh khóa học đã xuất bản. |
| DELETE | /api/courses/:id/enroll | Student | Hủy ghi danh. |
| GET | /api/enrollments/mine | Student | Lấy khóa học đã ghi danh và tiến độ tính theo số bài tập đã nộp. |

## 5. Bài tập và bài nộp

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| GET | /api/courses/:id/assignments | Teacher chủ khóa, Admin hoặc Student đã ghi danh | Lấy bài tập của khóa học. |
| POST | /api/courses/:id/assignments | Teacher sở hữu hoặc Admin | Tạo bài tập với title, description, dueDate, maxScore và tệp đề tùy chọn. |
| GET | /api/assignments/:id/attachment | Teacher chủ khóa, Admin hoặc Student đã ghi danh | Tải tệp đề bài. |
| PUT | /api/assignments/:id | Teacher sở hữu hoặc Admin | Cập nhật bài tập và tùy chọn thay tệp đề. |
| DELETE | /api/assignments/:id | Teacher sở hữu hoặc Admin | Xóa bài tập và tệp đề; hiện không xóa dây chuyền các bản ghi Submission hoặc tệp bài nộp của chúng. |
| POST | /api/assignments/:id/submit | Student đã ghi danh | Nộp textContent, tệp file hoặc cả hai. Backend từ chối nộp/nộp lại sau hạn; cũng từ chối nộp lại nếu bài đã được chấm. |
| GET | /api/assignments/:id/submissions | Teacher phụ trách hoặc Admin | Xem các bài nộp của bài tập. |
| GET | /api/submissions/mine | Student | Xem bài nộp của tài khoản hiện tại. |
| GET | /api/submissions/:id/file | Sinh viên sở hữu bài nộp, Teacher phụ trách hoặc Admin | Tải tệp bài nộp. |
| PATCH | /api/submissions/:id/grade | Teacher phụ trách hoặc Admin | Chấm score trong khoảng 0 đến maxScore, kèm feedback. |

Tệp đề và bài nộp giới hạn 20 MB mỗi tệp. Bộ lọc chấp nhận PDF, DOC/DOCX, ODT, RTF, TXT, PPT/PPTX, XLS/XLSX, CSV, ZIP, RAR, 7Z và ảnh PNG/JPG/JPEG.

## 6. Thông báo (/api/notifications)

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| GET | /api/notifications/mine | Đã đăng nhập | Lấy danh sách thông báo và số thông báo chưa đọc; hỗ trợ query limit (mặc định 20). |
| GET | /api/notifications/unread-count | Đã đăng nhập | Lấy số thông báo chưa đọc. |
| PATCH | /api/notifications/read-all | Đã đăng nhập | Đánh dấu toàn bộ thông báo của tài khoản là đã đọc. |
| PATCH | /api/notifications/:id/read | Chủ thông báo | Đánh dấu một thông báo là đã đọc. |

Thông báo được tạo khi sinh viên nộp bài và khi giảng viên chấm điểm. Tạo thông báo là bước phụ trợ; lỗi thông báo không làm hỏng thao tác nộp hoặc chấm bài.

## 7. Quản trị (/api/admin)

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| GET | /api/admin/users | Admin | Tìm kiếm, lọc theo vai trò và phân trang người dùng. |
| PATCH | /api/admin/users/:id/status | Admin | Khóa/mở khóa; Admin không thể tự khóa mình hoặc khóa Admin khác. |
| GET | /api/admin/courses | Admin | Tìm kiếm, phân trang khóa học toàn hệ thống. |
| GET | /api/admin/assignment-progress | Admin | Xem từng sinh viên đã ghi danh trong từng khóa theo bài tập: chưa nộp, đã nộp, đã chấm; trả hạn nộp, cờ/tên tệp, câu trả lời text và điểm. Tệp được tải riêng qua /api/submissions/:id/file. API không có status riêng cho trễ hạn; giao diện chỉ hiển thị “Quá hạn · Chưa nộp” khi chưa có bài nộp và dueDate đã qua. Bài đã nộp trễ không được gắn nhãn trễ. |

## 8. Định dạng tệp và lưu trữ

- Tài liệu khóa học: tối đa 10 MB; middleware cho qua MIME type hoặc phần mở rộng PDF, DOC/DOCX, ZIP và PNG/JPG/JPEG; xem lưu ý về xử lý file ở mục 3.
- Tệp đề bài và bài nộp: tối đa 20 MB; hỗ trợ thêm ODT, RTF, TXT, PowerPoint, Excel, CSV, RAR và 7Z.
- Tệp được lưu dưới tên ngẫu nhiên trong backend/uploads; API tải tệp kiểm tra quyền truy cập.
- Model Assignment và Submission ẩn đường dẫn vật lý khi serialize JSON. Tài liệu nhúng trong Course chưa được ẩn nhất quán: GET /api/courses, GET /api/courses/mine, GET /api/admin/courses, POST/PUT khóa học, PATCH publish và các thao tác POST/PUT/DELETE documents trả Course thô nên có thể lộ documents[].filePath và content. GET /api/courses/:id bỏ filePath nhưng vẫn trả content. Đây là vấn đề trong code cần xử lý riêng; không nên xem các trường này là API công khai ổn định.

## 9. Trạng thái HTTP thường gặp

- 400: dữ liệu không hợp lệ, tệp quá dung lượng hoặc đã quá hạn nộp.
- 401: thiếu/sai/hết hạn JWT.
- 403: sai vai trò, không sở hữu khóa học hoặc chưa ghi danh.
- 404: không tìm thấy tài nguyên.
- 409: dữ liệu trùng hoặc danh mục đang được khóa học sử dụng.
