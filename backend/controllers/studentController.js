const User = require('../models/User');
const Attendance = require('../models/Attendance');

// @desc    Get all students
// @route   GET /api/students
const getStudents = async (req, res) => {
  try {
    const students = await User.find({ role: 'student' }).select('-password');
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get student attendance history
// @route   GET /api/students/:id/attendance
const getStudentAttendance = async (req, res) => {
  try {
    const studentId = req.params.id;
    // Find all attendance records where this student is present/absent/late
    const attendances = await Attendance.find({ 'records.student': studentId }).populate('course', 'name courseId');
    
    const history = attendances.map(att => {
      const record = att.records.find(r => r.student.toString() === studentId);
      return {
        date: att.date,
        course: att.course,
        lecture: att.lecture,
        status: record ? record.status : 'Unknown'
      };
    });

    res.json(history);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getStudents, getStudentAttendance };
