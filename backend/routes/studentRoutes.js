const express = require('express');
const router = express.Router();
const { getStudents, getStudentAttendance } = require('../controllers/studentController');
const { protect } = require('../middleware/authMiddleware');

router.route('/').get(protect, getStudents);
router.route('/:id/attendance').get(protect, getStudentAttendance);

module.exports = router;
