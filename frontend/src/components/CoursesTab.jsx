import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { Users } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const CoursesTab = () => {
  const { user } = useContext(AuthContext);
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCourse, setNewCourse] = useState({ name: '', courseId: '' });
  const [enrollments, setEnrollments] = useState({});

  useEffect(() => {
    fetchCourses();
    if (user?.role !== 'student') {
      fetchStudents();
    }
  }, [user]);

  const fetchCourses = async () => {
    try {
      const token = user?.token || JSON.parse(localStorage.getItem('userInfo'))?.token;
      const res = await axios.get('/api/courses', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCourses(res.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const fetchStudents = async () => {
    try {
      const token = user?.token || JSON.parse(localStorage.getItem('userInfo'))?.token;
      const res = await axios.get('/api/students', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudents(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddCourse = async (e) => {
    e.preventDefault();
    try {
      const token = user?.token || JSON.parse(localStorage.getItem('userInfo'))?.token;
      const payload = { ...newCourse, lectures: ['09:00 - 10:00'] };
      const res = await axios.post('/api/courses', payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchCourses();
      setShowAddForm(false);
      setNewCourse({ name: '', courseId: '' });
    } catch (err) {
      console.error(err);
      alert('Failed to add course');
    }
  };

  const handleEnrollStudent = async (courseId) => {
    const studentId = enrollments[courseId];
    if (!studentId) return alert('Select a student first');
    
    try {
      const token = user?.token || JSON.parse(localStorage.getItem('userInfo'))?.token;
      await axios.post(`/api/courses/${courseId}/enroll`, { studentId }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchCourses();
      alert('Student enrolled successfully!');
      setEnrollments({ ...enrollments, [courseId]: '' });
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to enroll student');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-semibold text-gray-800">Available Courses</h3>
        {user?.role !== 'student' && (
          <button 
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm"
          >
            {showAddForm ? 'Cancel' : '+ Add Course'}
          </button>
        )}
      </div>

      {showAddForm && user?.role !== 'student' && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-6">
          <h4 className="text-lg font-semibold mb-4">Add New Course</h4>
          <form onSubmit={handleAddCourse} className="flex flex-col md:flex-row gap-4">
            <input 
              type="text" 
              placeholder="Course Name (e.g. Data Structures)" 
              value={newCourse.name}
              onChange={(e) => setNewCourse({...newCourse, name: e.target.value})}
              required
              className="border border-gray-300 rounded-md p-2 flex-1 focus:ring-blue-500 focus:border-blue-500"
            />
            <input 
              type="text" 
              placeholder="Course ID (e.g. CS202)" 
              value={newCourse.courseId}
              onChange={(e) => setNewCourse({...newCourse, courseId: e.target.value})}
              required
              className="border border-gray-300 rounded-md p-2 flex-1 focus:ring-blue-500 focus:border-blue-500"
            />
            <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded-md font-medium hover:bg-green-700 transition">
              Save
            </button>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map(course => (
          <div key={course._id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow flex flex-col">
            <div className="h-2 bg-blue-500"></div>
            <div className="p-6 flex-1 flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h4 className="text-lg font-bold text-gray-900">{course.name}</h4>
                  <p className="text-sm text-gray-500">{course.courseId}</p>
                </div>
                <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <Users size={12} /> {course.studentsEnrolled?.length || 0}
                </span>
              </div>
              <div className="mt-4 space-y-2 text-sm text-gray-600 flex-1">
                <p><strong>Faculty:</strong> {course.faculty?.name || 'N/A'}</p>
                <p><strong>Lectures:</strong> {course.lectures?.join(', ') || 'None scheduled'}</p>
              </div>
              
              {user?.role !== 'student' && (
                <div className="mt-6 pt-4 border-t border-gray-100">
                  <p className="text-xs font-medium text-gray-500 mb-2">Enroll Student:</p>
                  <div className="flex gap-2">
                    <select 
                      className="flex-1 border border-gray-300 rounded-md p-1.5 text-sm focus:ring-blue-500 focus:border-blue-500"
                      value={enrollments[course._id] || ''}
                      onChange={(e) => setEnrollments({...enrollments, [course._id]: e.target.value})}
                    >
                      <option value="">-- Select Student --</option>
                      {students.map(s => (
                        <option key={s._id} value={s._id}>{s.name}</option>
                      ))}
                    </select>
                    <button 
                      onClick={() => handleEnrollStudent(course._id)}
                      className="bg-blue-50 hover:bg-blue-100 text-blue-600 font-medium px-3 py-1.5 rounded-md text-sm transition-colors"
                    >
                      Add
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
        {courses.length === 0 && (
          <div className="col-span-full text-center py-12 text-gray-500 bg-white rounded-xl border border-gray-100 border-dashed">
            No courses found. Add a new course to get started.
          </div>
        )}
      </div>
    </div>
  );
};

export default CoursesTab;
