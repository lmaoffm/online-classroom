# Online Classroom (MERN Stack)

Hệ thống quản lý lớp học trực tuyến toàn diện được xây dựng bằng công nghệ **MERN Stack** (MongoDB, Express.js, React.js, Node.js) kết hợp Tailwind CSS. Hỗ trợ 3 vai trò phân quyền độc lập: **Student**, **Teacher**, và **Admin**.

---

## 🚀 Tính năng nổi bật

1. **Bảo mật tuyệt đối & Phân quyền chặt chẽ:**
   - Xác thực JWT, băm mật khẩu với `bcryptjs`.
   - Đăng nhập/Đăng ký bằng tài khoản **Google** (Google Identity Services) bên cạnh email/mật khẩu truyền thống.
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
│   │   ├── models/   # 7 Mongoose Models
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
```powershell
npm.cmd run install-all
```

### 3. Cấu hình Biến môi trường

**Backend** — tạo file `.env` trong thư mục `backend/`:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/online_classroom
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
GOOGLE_CLIENT_ID=your_google_oauth_client_id_here.apps.googleusercontent.com
```

**Frontend** — tạo file `.env` trong thư mục `frontend/`:
```env
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id_here.apps.googleusercontent.com
```

> `GOOGLE_CLIENT_ID` / `VITE_GOOGLE_CLIENT_ID` dùng **cùng một giá trị** (Client ID, không phải Client Secret) và là **không bắt buộc** để chạy ứng dụng. Nếu chưa cấu hình, các nút Google sẽ được vô hiệu hóa và hiển thị hướng dẫn cấu hình; đăng nhập bằng email/mật khẩu vẫn hoạt động.

#### 3.1 Lấy Google Client ID (để bật đăng nhập bằng Google)
1. Vào [Google Cloud Console](https://console.cloud.google.com/) → tạo (hoặc chọn) một Project.
2. Vào **APIs & Services → OAuth consent screen**, cấu hình loại **External**, điền tên ứng dụng và email liên hệ.
3. Vào **APIs & Services → Credentials → Create Credentials → OAuth client ID**.
4. Chọn Application type: **Web application**.
5. Mục **Authorized JavaScript origins**, thêm:
   - `http://localhost:5173` (môi trường dev)
6. Nhấn **Create**, copy giá trị **Client ID** (dạng `xxxx.apps.googleusercontent.com`) và dán vào cả 2 file `.env` ở trên.
7. Khởi động lại backend (`node src/server.js`) và frontend (`npm run dev`) để nạp biến môi trường mới.

**Cách hoạt động:** Frontend dùng thư viện `@react-oauth/google` (Google Identity Services) để hiển thị nút đăng nhập và lấy về một ID token (JWT) từ Google. Token này được gửi lên `POST /api/auth/google`, backend dùng `google-auth-library` xác thực chữ ký token với Google rồi tự tạo tài khoản mới (role mặc định `student`) hoặc đăng nhập vào tài khoản đã có cùng email, sau đó phát hành JWT nội bộ như luồng đăng nhập thông thường.

### 4. Seed Dữ liệu mẫu (Tùy chọn)
Để khởi tạo dữ liệu mẫu (Admin, Teacher, Student, Categories, Courses, Assignments):
```powershell
npm.cmd run seed --prefix backend
```

### 5. Chạy ứng dụng (Development)
Mở **hai terminal** tại thư mục gốc của dự án. Chạy backend ở terminal thứ nhất:
```powershell
npm.cmd run dev-backend
```

Chạy frontend ở terminal thứ hai:
```powershell
npm.cmd run dev-frontend
```
- **Backend API:** `http://localhost:5000`
- **Frontend App:** `http://localhost:5173` (cổng mặc định của Vite)

---

## 📚 Tài liệu chi tiết
- [Danh mục API (`docs/API.md`)](./docs/API.md)
- [Cấu trúc Database & ERD (`docs/SCHEMA.md`)](./docs/SCHEMA.md)
