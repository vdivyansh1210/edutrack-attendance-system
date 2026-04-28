const Course = require('../models/Course');
const User = require('../models/User');

// @desc    Get all courses
// @route   GET /api/courses
const getCourses = async (req, res) => {
  try {
    const courses = await Course.find({}).populate('faculty', 'name email').populate('studentsEnrolled', 'name email');
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a course
// @route   POST /api/courses
const createCourse = async (req, res) => {
  const { courseId, name, lectures } = req.body;
  try {
    const course = new Course({
      courseId,
      name,
      faculty: req.user._id,
      lectures
    });
    const createdCourse = await course.save();
    res.status(201).json(createdCourse);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Enroll student in a course
// @route   POST /api/courses/:id/enroll
const enrollStudent = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    const { studentId } = req.body;

    if (course) {
      if (!course.studentsEnrolled.includes(studentId)) {
        course.studentsEnrolled.push(studentId);
        await course.save();
        
        // Also update student
        const student = await User.findById(studentId);
        if (student && student.role === 'student') {
          student.enrolledCourses.push(course._id);
          await student.save();
        }
        res.json({ message: 'Student enrolled successfully' });
      } else {
        res.status(400).json({ message: 'Student already enrolled' });
      }
    } else {
      res.status(404).json({ message: 'Course not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getCourses, createCourse, enrollStudent };
