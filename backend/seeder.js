const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Course = require('./models/Course');
const Attendance = require('./models/Attendance');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const importData = async () => {
  try {
    await User.deleteMany();
    await Course.deleteMany();
    await Attendance.deleteMany();

    const createdUsers = await User.create([
      { name: 'Admin User', email: 'admin@test.com', password: 'password123', role: 'admin' },
      { name: 'Prof. Rajesh Kumar', email: 'rajesh@test.com', password: 'password123', role: 'teacher' },
      { name: 'Dr. Priya Sharma', email: 'priya@test.com', password: 'password123', role: 'teacher' },
      { name: 'Aarav Patel', email: 'aarav@test.com', password: 'password123', role: 'student' },
      { name: 'Diya Sharma', email: 'diya@test.com', password: 'password123', role: 'student' },
      { name: 'Student Three', email: 'student3@test.com', password: 'password123', role: 'student' },
      { name: 'Student Four', email: 'student4@test.com', password: 'password123', role: 'student' },
      { name: 'Student Five', email: 'student5@test.com', password: 'password123', role: 'student' },
    ]);

    const teacherUser = createdUsers[1];
    const studentIds = createdUsers.slice(3).map(u => u._id);

    const createdCourses = await Course.create([
      {
        courseId: 'CS101',
        name: 'Computer Science 101',
        faculty: teacherUser._id,
        lectures: ['09:00 - 10:00', '14:00 - 15:00'],
        studentsEnrolled: studentIds
      },
      {
        courseId: 'MATH202',
        name: 'Mathematics 202',
        faculty: createdUsers[2]._id,
        lectures: ['10:00 - 11:00'],
        studentsEnrolled: studentIds.slice(0, 3)
      }
    ]);

    // Add courses to students
    for (let i = 3; i < createdUsers.length; i++) {
      const student = createdUsers[i];
      student.enrolledCourses.push(createdCourses[0]._id);
      if (i < 6) student.enrolledCourses.push(createdCourses[1]._id);
      await student.save();
    }

    console.log('Data Imported!');
    process.exit();
  } catch (error) {
    console.error(`${error}`);
    process.exit(1);
  }
};

importData();
