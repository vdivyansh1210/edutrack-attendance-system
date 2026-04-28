const express = require('express');
const router = express.Router();
const { getAttendance, markAttendance } = require('../controllers/attendanceController');
const { protect, teacher } = require('../middleware/authMiddleware');

router.route('/').get(protect, getAttendance).post(protect, teacher, markAttendance);

module.exports = router;
