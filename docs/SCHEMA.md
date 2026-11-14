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
        string password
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
    }

    Submission {
        ObjectId _id PK
        ObjectId assignment FK
        ObjectId student FK
        string textContent
        string filePath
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
- `password`: String (Required, Bcrypt hashed)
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

### Submission Model (`Submission.js`)
- `assignment`: ObjectId ref `Assignment` (Required)
- `student`: ObjectId ref `User` (Required)
- `textContent`: String
- `filePath`: String
- `score`: Number (Default: `null`)
- `feedback`: String
- `submittedAt`: Date (Default: `Date.now`)
