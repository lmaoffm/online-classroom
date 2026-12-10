import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Vui lòng cung cấp họ tên'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Vui lòng cung cấp email'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Email không hợp lệ']
    },
    password: {
      type: String,
      // Tài khoản đăng ký qua Google không có mật khẩu nội bộ -> chỉ bắt buộc khi không có googleId
      required: [function () { return !this.googleId; }, 'Vui lòng cung cấp mật khẩu'],
      minlength: [6, 'Mật khẩu phải có ít nhất 6 ký tự'],
      select: false // Mặc định không trả về password trong các truy vấn
    },
    googleId: {
      type: String,
      unique: true,
      sparse: true, // Cho phép nhiều user có googleId = null/không tồn tại mà không vi phạm unique
      select: false
    },
    role: {
      type: String,
      enum: ['admin', 'teacher', 'student'],
      default: 'student'
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

// Middleware Mongoose: tự động băm mật khẩu trước khi lưu nếu mật khẩu thay đổi
userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Phương thức kiểm tra mật khẩu đăng nhập
userSchema.methods.comparePassword = async function (candidatePassword) {
  if (!this.password) return false; // Tài khoản Google không có mật khẩu để so sánh
  return await bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);
export default User;
