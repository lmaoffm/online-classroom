# Sơ đồ Cơ sở Dữ liệu (Database Schema) & ERD

Hệ thống Online Classroom sử dụng MongoDB với ODM Mongoose, bao gồm 6 collection chính liên kết chặt chẽ với nhau.

---

## 1. Sơ đồ Quan hệ Thực thể (ERD Mermaid)

```mermaid
erDiagram
    User ||--o{ Course : creates
    Category ||--o{ Course : categorizes
    Course ||--o{ Enrollment : has
    User ||--o{ Enrollment : enrolls
    Course ||--o{ Assignment : contains
    Assignment ||--o{ Submission : receives
    User ||--o{ Submission : submits

    User {
        ObjectId _id PK
        string name
        string email
        string password "Optional - rong neu dang ky qua Google"
        string googleId "Optional - lien ket tai khoan Google"
        string role "student | teacher | admin"
        boolean isActive
        timestamp createdAt
    }

    Category {
        ObjectId _id PK
        string name
        string description
    }

    Course {
        ObjectId _id PK
        string title
        string description
        ObjectId teacher FK
        ObjectId category FK
        boolean isPublished
        array documents "Embedded subdocuments"
    }

    Enrollment {
        ObjectId _id PK
        ObjectId student FK
        ObjectId course FK
        timestamp enrolledAt
    }

    Assignment {
        ObjectId _id PK
        ObjectId course FK
        string title
        string description
        timestamp dueDate
        number maxScore
        string attachmentName
        string attachmentMimeType
        number attachmentSize
    }

    Submission {
        ObjectId _id PK
        ObjectId assignment FK
        ObjectId student FK
        string textContent
        string filePath
        string fileName
        string fileMimeType
        number fileSize
        number score
        string feedback
        timestamp submittedAt
    }
```

---

## 2. Chi tiết Cấu trúc Mongoose Models

### User Model (`User.js`)
- `name`: String (Required)
- `email`: String (Required, Unique, Lowercase)
- `password`: String (Bcrypt hashed) — **bắt buộc chỉ khi không có `googleId`** (tài khoản đăng ký qua Google không có mật khẩu nội bộ)
- `googleId`: String (Unique, Sparse) — ID định danh người dùng từ Google (trường `sub` trong payload của ID token), dùng để liên kết đăng nhập bằng Google
- `role`: Enum `['student', 'teacher', 'admin']` (Default: `'student'`)
- `isActive`: Boolean (Default: `true`)

### Category Model (`Category.js`)
- `name`: String (Required, Unique)
- `description`: String

### Course Model (`Course.js`)
- `title`: String (Required)
- `description`: String (Required)
- `teacher`: ObjectId ref `User` (Required)
- `category`: ObjectId ref `Category` (Required)
- `isPublished`: Boolean (Default: `false`)
- `documents`: Array of Subdocuments
  - `title`: String
  - `type`: Enum `['reading', 'video', 'pdf']`
  - `content`: String
  - `url`: String
  - `filePath`: String

### Enrollment Model (`Enrollment.js`)
- `student`: ObjectId ref `User` (Required)
- `course`: ObjectId ref `Course` (Required)
- `enrolledAt`: Date (Default: `Date.now`)
*(Unique compound index on `student` + `course`)*

### Assignment Model (`Assignment.js`)
- `course`: ObjectId ref `Course` (Required)
- `title`: String (Required)
- `description`: String (Required)
- `dueDate`: Date (Required)
- `maxScore`: Number (Default: `100`)
- `attachmentPath`: String (đường dẫn lưu trữ riêng tư, không trả về qua API)
- `attachmentName`: String (tên tệp gốc hiển thị cho người dùng)
- `attachmentMimeType`: String
- `attachmentSize`: Number (dung lượng byte)

### Submission Model (`Submission.js`)
- `assignment`: ObjectId ref `Assignment` (Required)
- `student`: ObjectId ref `User` (Required)
- `textContent`: String
- `filePath`: String (đường dẫn lưu trữ riêng tư, không trả về qua API)
- `fileName`: String (tên tệp gốc)
- `fileMimeType`: String
- `fileSize`: Number (dung lượng byte)
- `score`: Number (Default: `null`)
- `feedback`: String
- `submittedAt`: Date (Default: `Date.now`)
