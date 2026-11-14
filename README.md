# Online Classroom (MERN Stack)

Hệ thống quản lý lớp học trực tuyến toàn diện được xây dựng bằng công nghệ **MERN Stack** (MongoDB, Express.js, React.js, Node.js) kết hợp Tailwind CSS. Hỗ trợ 3 vai trò phân quyền độc lập: **Student**, **Teacher**, và **Admin**.

---

## 🚀 Tính năng nổi bật

1. **Bảo mật tuyệt đối & Phân quyền chặt chẽ:**
   - Xác thực JWT, băm mật khẩu với `bcryptjs`.
   - Kiểm tra trạng thái `isActive` của tài khoản trên Database ở mỗi request.
   - Chặn phân quyền nghiêm ngặt (`403 Forbidden` khi giáo viên cố chỉnh sửa khóa học của giáo viên khác hoặc sinh viên chưa ghi danh truy cập tài liệu/bài tập).
2. **Quản lý Khóa học & Tài liệu đa dạng:**
   - Hỗ trợ 3 loại tài liệu học tập: Văn bản (`reading`), Liên kết Video (`video`), và tài liệu đính kèm bảo mật (`pdf`).
   - Endpoint tải file kiểm tra quyền truy cập realtime.
3. **Bài tập & Nộp bài tự động tính tiến trình:**
   - Giáo viên tạo bài tập với thời hạn cụ thể (`dueDate`).
   - Sinh viên nộp bài tập (nội dung text hoặc file). Hệ thống tự động chặn nộp khi quá hạn.
   - Tính toán tiến trình học tập (`percent`) trực tiếp tại backend dựa trên số bài tập đã nộp.
4. **Giao diện người dùng hiện đại (React + Tailwind CSS):**
   - Đầy đủ các trang chức năng cho 3 vai trò (Danh sách khóa học, Tìm kiếm/Lọc danh mục, Trang học tập, Quản lý khóa học, Chấm điểm bài nộp, Admin Dashboard quản lý user/khóa học/danh mục).

---

## 🛠️ Cấu trúc Monorepo

```text
TieuLuanCK - PTUDW/
├── backend/          # Node.js & Express API Server
│   ├── src/
│   │   ├── config/   # Kết nối DB
│   │   ├── controllers/# Xử lý logic nghiệp vụ
│   │   ├── middlewares/# Auth, role, upload, validate, error handler
│   │   ├── models/   # 6 Mongoose Models
│   │   ├── routes/   # Định tuyến API
│   │   └── seed/     # Script seed dữ liệu mẫu
│   └── uploads/      # Thư mục lưu trữ file upload bảo mật
├── frontend/         # React SPA (Vite + Tailwind CSS)
│   ├── src/
│   │   ├── api/      # Axios client & API services
│   │   ├── context/  # AuthContext quản lý trạng thái đăng nhập
│   │   ├── layouts/  # Navbar & Layout chung
│   │   ├── pages/    # Các trang giao diện (Student, Teacher, Admin, Auth, Courses)
│   │   └── routes/   # ProtectedRoute & RoleRoute phân quyền
└── docs/             # Tài liệu chi tiết
    ├── API.md        # Danh mục RESTful API
    └── SCHEMA.md     # Sơ đồ ERD & Cấu trúc Database
```

---

## ⚙️ Hướng dẫn Cài đặt & Chạy ứng dụng

### 1. Yêu cầu hệ thống
- Node.js (v18+)
- MongoDB (Local hoặc MongoDB Atlas URI)

### 2. Cài đặt Dependencies
Chạy lệnh sau tại thư mục gốc để cài đặt cho cả backend và frontend:
```bash
npm run install-all
```

### 3. Cấu hình Biến môi trường
Tạo file `.env` trong thư mục `backend/`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/online-classroom
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=7d
```

### 4. Seed Dữ liệu mẫu (Tùy chọn)
Để khởi tạo dữ liệu mẫu (Admin, Teacher, Student, Categories, Courses, Assignments):
```bash
npm run seed --prefix backend
```

### 5. Chạy ứng dụng (Development)
Chạy đồng thời Backend và Frontend:
```bash
npm run dev
```
- **Backend API:** `http://localhost:5000`
- **Frontend App:** `http://localhost:3000` (hoặc cổng Vite chỉ định)

---

## 📚 Tài liệu chi tiết
- [Danh mục API (`docs/API.md`)](./docs/API.md)
- [Cấu trúc Database & ERD (`docs/SCHEMA.md`)](./docs/SCHEMA.md)
