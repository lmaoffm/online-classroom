# Thiết kế cơ sở dữ liệu Online Classroom

Online Classroom dùng MongoDB và Mongoose. Có bảy collection chính: User, Category, Course, Enrollment, Assignment, Submission và Notification. Tài liệu khóa học là subdocument bên trong Course, không phải collection riêng.

## 1. Sơ đồ quan hệ (ERD)

~~~mermaid
erDiagram
    User ||--o{ Course : teaches
    Category ||--o{ Course : classifies
    Course ||--o{ Enrollment : has
    User ||--o{ Enrollment : enrolls
    Course ||--o{ Assignment : contains
    Assignment ||--o{ Submission : receives
    User ||--o{ Submission : submits
    User ||--o{ Notification : receives

    User {
        ObjectId _id PK
        string name
        string email UK
        string password "Optional for Google account, select false"
        string googleId "Optional, unique sparse"
        string role "student | teacher | admin"
        boolean isActive
        timestamp createdAt
        timestamp updatedAt
    }

    Category {
        ObjectId _id PK
        string name UK
        string description
        timestamp createdAt
        timestamp updatedAt
    }

    Course {
        ObjectId _id PK
        string title
        string description
        ObjectId teacher FK
        ObjectId category FK
        boolean isPublished "default true"
        array documents "Embedded subdocuments"
        timestamp createdAt
        timestamp updatedAt
    }

    Enrollment {
        ObjectId _id PK
        ObjectId student FK
        ObjectId course FK
        timestamp enrolledAt
        timestamp createdAt
        timestamp updatedAt
    }

    Assignment {
        ObjectId _id PK
        ObjectId course FK
        string title
        string description
        timestamp dueDate
        number maxScore
        string attachmentPath "select false"
        string attachmentName
        string attachmentMimeType
        number attachmentSize
        timestamp createdAt
        timestamp updatedAt
    }

    Submission {
        ObjectId _id PK
        ObjectId assignment FK
        ObjectId student FK
        string textContent
        string filePath "select false"
        string fileName
        string fileMimeType
        number fileSize
        timestamp submittedAt
        number score
        string feedback
        timestamp gradedAt
        timestamp createdAt
        timestamp updatedAt
    }

    Notification {
        ObjectId _id PK
        ObjectId user FK
        string type
        string message
        string link
        boolean isRead
        timestamp createdAt
        timestamp updatedAt
    }
~~~

Course.documents là mảng subdocument gồm title (bắt buộc), type (bắt buộc, enum reading/video/pdf), url (mặc định rỗng), filePath (mặc định rỗng) và content (mặc định rỗng); Mongoose tự sinh _id cho từng subdocument. Tệp vật lý được lưu trong backend/uploads; MongoDB lưu metadata và đường dẫn.

## 2. Mô tả các model

### User

- name: String, bắt buộc.
- email: String, bắt buộc, duy nhất, chuyển chữ thường và kiểm tra định dạng.
- Index unique trên email.
- password: String, tối thiểu 6 ký tự và được băm bằng bcrypt trước khi lưu; chỉ bắt buộc nếu tài khoản không có googleId. Trường này mặc định không được chọn khi truy vấn.
- googleId: String tùy chọn, unique sparse, mặc định không được chọn khi truy vấn.
- Index unique sparse trên googleId.
- role: Enum student, teacher, admin; mặc định student.
- isActive: Boolean; mặc định true.
- createdAt, updatedAt: tự sinh bởi Mongoose timestamps.

### Category

- name: String, bắt buộc và duy nhất.
- description: String, mặc định rỗng.
- Index unique trên name.
- createdAt, updatedAt: timestamps.

### Course

- title, description: String, bắt buộc.
- teacher: ObjectId tham chiếu User, bắt buộc.
- category: ObjectId tham chiếu Category, bắt buộc.
- isPublished: Boolean, mặc định true.
- documents: Mảng subdocument gồm title, type, url, filePath, content; mỗi document subdocument có _id do Mongoose tự sinh.
- Index đơn trên teacher, category và isPublished.
- createdAt, updatedAt: timestamps.

### Enrollment

- student: ObjectId tham chiếu User, bắt buộc.
- course: ObjectId tham chiếu Course, bắt buộc.
- enrolledAt: Date, mặc định thời điểm ghi danh; createdAt và updatedAt được Mongoose tự sinh do bật timestamps.
- Unique compound index trên { student, course } để ngăn ghi danh trùng; có thêm index trên course.

### Assignment

- course: ObjectId tham chiếu Course, bắt buộc.
- title, description, dueDate: bắt buộc.
- maxScore: Number, mặc định 100, tối thiểu 1.
- attachmentPath: String, mặc định rỗng và select false.
- attachmentName, attachmentMimeType: String mặc định rỗng; attachmentSize: Number mặc định 0.
- Index trên course; timestamps tự sinh.
- attachmentPath bị loại khỏi JSON khi serialize model.

### Submission

- assignment: ObjectId tham chiếu Assignment, bắt buộc.
- student: ObjectId tham chiếu User, bắt buộc.
- textContent: String, mặc định rỗng.
- filePath: String, mặc định rỗng và select false.
- fileName, fileMimeType: String mặc định rỗng; fileSize: Number mặc định 0.
- submittedAt: Date, mặc định thời điểm nộp.
- score: Number, mặc định null; feedback: String, mặc định rỗng.
- gradedAt: Date, mặc định null.
- Unique compound index trên { assignment, student }: mỗi sinh viên có một bản ghi cho mỗi bài tập; nộp lại sẽ cập nhật bản ghi đó.
- Có index trên student; timestamps tự sinh. filePath bị loại khỏi JSON khi serialize model.

### Notification

- user: ObjectId tham chiếu User, bắt buộc.
- type: Enum submission, grade, system; mặc định system.
- message: String bắt buộc; link: String mặc định rỗng.
- isRead: Boolean, mặc định false.
- createdAt, updatedAt: timestamps tự sinh.
- Index trên { user, createdAt: -1 } để lấy thông báo mới trước và { user, isRead }.

## 3. Các quan hệ chính

- Một giảng viên có thể dạy nhiều khóa học; mỗi khóa học thuộc một danh mục.
- Một khóa học có nhiều sinh viên ghi danh và nhiều bài tập.
- Một bài tập nhận bài nộp từ nhiều sinh viên; mỗi sinh viên chỉ có một submission record cho bài tập đó.
- Một người dùng có thể nhận nhiều thông báo.
- Tài liệu được nhúng trong Course; các thực thể ghi danh, bài tập, bài nộp và thông báo được lưu ở collection riêng.

## 4. Quy tắc lưu tệp

Tài liệu khóa học giới hạn 10 MB; middleware chấp nhận các MIME type hoặc phần mở rộng PDF, DOC/DOCX, ZIP, PNG, JPG/JPEG. Controller chỉ lưu đường dẫn khi type là pdf, nhưng không xác minh file có phần mở rộng PDF; file gửi cùng reading/video bị bỏ qua và có thể còn lại trong uploads. Tệp đề và bài nộp giới hạn 20 MB, lọc theo phần mở rộng PDF, DOC/DOCX, ODT, RTF, TXT, PPT/PPTX, XLS/XLSX, CSV, ZIP, RAR, 7Z và PNG/JPG/JPEG. Đường dẫn tệp đề/bài nộp được ẩn khỏi JSON và quyền tải kiểm tra trong API. Riêng Course.documents có thể lộ filePath/content ở một số response; xem ghi chú trong API.md.
