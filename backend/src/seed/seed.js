import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import Assignment from '../models/Assignment.js';
import Submission from '../models/Submission.js';
import { MONGODB_URI } from '../config/env.js';

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Đã kết nối MongoDB để seed dữ liệu...');

    await User.deleteMany({});
    await Category.deleteMany({});
    await Course.deleteMany({});
    await Enrollment.deleteMany({});
    await Assignment.deleteMany({});
    await Submission.deleteMany({});
    console.log('Đã xóa sạch dữ liệu cũ.');

    const adminPassword = await bcrypt.hash('Admin@123', 10);
    const admin = await User.create({
      name: 'Quản Trị Viên',
      email: 'admin@classroom.com',
      password: adminPassword,
      role: 'admin',
      isActive: true
    });

    const teacherPassword = await bcrypt.hash('Teacher@123', 10);
    const teacher1 = await User.create({
      name: 'Nguyễn Văn Giáo Viên',
      email: 'teacher1@classroom.com',
      password: teacherPassword,
      role: 'teacher',
      isActive: true
    });

    const teacher2 = await User.create({
      name: 'Trần Thị Giảng Viên',
      email: 'teacher2@classroom.com',
      password: teacherPassword,
      role: 'teacher',
      isActive: true
    });

    const studentPassword = await bcrypt.hash('Student@123', 10);
    const students = [];
    for (let i = 1; i <= 5; i++) {
      const student = await User.create({
        name: `Sinh Viên ${i}`,
        email: `student${i}@classroom.com`,
        password: studentPassword,
        role: 'student',
        isActive: true
      });
      students.push(student);
    }

    const cat1 = await Category.create({ name: 'Lập trình Web', description: 'Các khóa học về React, Node.js' });
    const cat2 = await Category.create({ name: 'Khoa học Dữ liệu', description: 'Python, Machine Learning' });
    const cat3 = await Category.create({ name: 'Thiết kế UI/UX', description: 'Figma, Adobe XD' });

    const course1 = await Course.create({
      title: 'Lập trình MERN Stack căn bản',
      description: 'Khóa học toàn diện xây dựng ứng dụng web với MongoDB, Express, React, Node.js.',
      category: cat1._id,
      teacher: teacher1._id,
      isPublished: true,
      documents: [
        { title: 'Giới thiệu MERN Stack', type: 'reading', content: 'MERN Stack bao gồm MongoDB, Express, React, Node.' }
      ]
    });

    const course2 = await Course.create({
      title: 'Node.js Backend Nâng Cao',
      description: 'Học sâu về RESTful API, bảo mật JWT, xử lý bất đồng bộ.',
      category: cat1._id,
      teacher: teacher1._id,
      isPublished: true,
      documents: []
    });

    await Enrollment.create({ student: students[0]._id, course: course1._id });
    await Enrollment.create({ student: students[0]._id, course: course2._id });
    await Enrollment.create({ student: students[1]._id, course: course1._id });

    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 7);

    const assignment1 = await Assignment.create({
      course: course1._id,
      title: 'Bài tập 1: Xây dựng REST API đăng ký',
      description: 'Sử dụng Express.js và Mongoose để tạo API đăng ký.',
      dueDate: futureDate,
      maxScore: 100
    });

    await Submission.create({
      assignment: assignment1._id,
      student: students[0]._id,
      textContent: 'Em đã hoàn thành bài tập.',
      score: 95,
      feedback: 'Bài làm rất tốt.',
      gradedAt: new Date()
    });

    console.log('\n================ SEED DỮ LIỆU THÀNH CÔNG ================');
    console.log('Admin: admin@classroom.com / Admin@123');
    console.log('Teacher 1: teacher1@classroom.com / Teacher@123');
    console.log('Student 1: student1@classroom.com / Student@123');
    console.log('=========================================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Lỗi khi seed dữ liệu:', error);
    process.exit(1);
  }
};

seedData();
