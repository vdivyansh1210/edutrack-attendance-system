const express = require('express');
const router = express.Router();
const { getCourses, createCourse, enrollStudent } = require('../controllers/courseController');
const { protect, teacher } = require('../middleware/authMiddleware');

router.route('/').get(protect, getCourses).post(protect, teacher, createCourse);
router.route('/:id/enroll').post(protect, teacher, enrollStudent);

module.exports = router;
