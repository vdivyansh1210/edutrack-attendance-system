const Attendance = require('../models/Attendance');

// @desc    Get attendance for a specific course, date, and lecture
// @route   GET /api/attendance
const getAttendance = async (req, res) => {
  const { courseId, date, lecture } = req.query;
  try {
    const query = {};
    if (courseId) query.course = courseId;
    if (date) query.date = new Date(date);
    if (lecture) query.lecture = lecture;

    const attendance = await Attendance.find(query).populate('records.student', 'name email');
    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark attendance
// @route   POST /api/attendance
const markAttendance = async (req, res) => {
  const { course, date, lecture, records } = req.body;
  try {
    let attendance = await Attendance.findOne({ course, date: new Date(date), lecture });

    if (attendance) {
      // Update existing
      attendance.records = records;
      await attendance.save();
    } else {
      // Create new
      attendance = await Attendance.create({ course, date: new Date(date), lecture, records });
    }

    res.status(201).json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAttendance, markAttendance };
