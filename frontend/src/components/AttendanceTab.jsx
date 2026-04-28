import { useState, useEffect } from 'react';
import axios from 'axios';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const AttendanceTab = () => {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [lecture, setLecture] = useState('');
  const [attendance, setAttendance] = useState(null);
  const [students, setStudents] = useState([]);

  useEffect(() => {
    fetchCourses();
    fetchStudents();
  }, []);

  const fetchCourses = async () => {
    try {
      const res = await axios.get('/api/courses', {
        headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('userInfo')).token}` }
      });
      setCourses(res.data);
      if (res.data.length > 0) {
        setSelectedCourse(res.data[0]._id);
        if (res.data[0].lectures.length > 0) {
          setLecture(res.data[0].lectures[0]);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchStudents = async () => {
    try {
      const res = await axios.get('/api/students', {
        headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('userInfo')).token}` }
      });
      setStudents(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAttendance = async () => {
    if (!selectedCourse || !date || !lecture) return;
    try {
      const res = await axios.get(`/api/attendance?courseId=${selectedCourse}&date=${date}&lecture=${lecture}`, {
        headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('userInfo')).token}` }
      });
      if (res.data.length > 0) {
        setAttendance(res.data[0]);
      } else {
        setAttendance(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, [selectedCourse, date, lecture]);

  const handleMarkAttendance = async (studentId, status) => {
    const courseObj = courses.find(c => c._id === selectedCourse);
    if (!courseObj) return;

    let records = attendance ? [...attendance.records] : [];
    
    // Initialize for all enrolled students if creating new
    if (!attendance) {
      records = courseObj.studentsEnrolled.map(s => ({
        student: s._id,
        status: s._id === studentId ? status : 'Present' // Default to Present
      }));
    } else {
      const existingIdx = records.findIndex(r => r.student._id === studentId || r.student === studentId);
      if (existingIdx >= 0) {
        records[existingIdx].status = status;
      } else {
        records.push({ student: studentId, status });
      }
    }

    // Convert populated student objects back to IDs for the API request
    const recordsPayload = records.map(r => ({
      student: r.student._id || r.student,
      status: r.status
    }));

    try {
      await axios.post('/api/attendance', {
        course: selectedCourse,
        date,
        lecture,
        records: recordsPayload
      }, {
        headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('userInfo')).token}` }
      });
      fetchAttendance();
    } catch (err) {
      console.error(err);
    }
  };

  const courseObj = courses.find(c => c._id === selectedCourse);
  const enrolledStudents = courseObj ? courseObj.studentsEnrolled : [];
  
  const present = attendance ? attendance.records.filter(r => r.status === 'Present').length : enrolledStudents.length;
  const late = attendance ? attendance.records.filter(r => r.status === 'Late').length : 0;
  const absent = attendance ? attendance.records.filter(r => r.status === 'Absent').length : 0;

  const chartData = [
    { name: 'Present', value: present, color: '#10b981' },
    { name: 'Late', value: late, color: '#f59e0b' },
    { name: 'Absent', value: absent, color: '#ef4444' }
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Controls */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-wrap gap-6 items-end">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
          <input 
            type="date" 
            value={date} 
            onChange={e => setDate(e.target.value)}
            className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm p-2 border"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Course</label>
          <select 
            value={selectedCourse} 
            onChange={e => {
              setSelectedCourse(e.target.value);
              const c = courses.find(x => x._id === e.target.value);
              if(c && c.lectures.length > 0) setLecture(c.lectures[0]);
            }}
            className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm p-2 border"
          >
            {courses.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Lecture</label>
          <select 
            value={lecture} 
            onChange={e => setLecture(e.target.value)}
            className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm p-2 border"
          >
            {courseObj?.lectures.map(l => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center">
          <p className="text-sm font-medium text-gray-500">Total Enrolled</p>
          <p className="text-4xl font-bold text-blue-600 mt-2">{enrolledStudents.length}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center">
          <p className="text-sm font-medium text-gray-500">Present</p>
          <p className="text-4xl font-bold text-green-500 mt-2">{present}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center">
          <p className="text-sm font-medium text-gray-500">Absent / Late</p>
          <p className="text-4xl font-bold text-red-500 mt-2">{absent + late}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-80">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Attendance Distribution</h3>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={chartData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-80">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Status Count</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
          <h3 className="text-lg font-semibold text-gray-800">Student Roster</h3>
          <button 
            onClick={() => {
              if (!attendance && enrolledStudents.length === 0) return;
              
              const headers = ['Name', 'Email', 'Status', 'Date', 'Lecture'];
              const csvRows = [headers.join(',')];
              
              enrolledStudents.forEach(student => {
                const record = attendance?.records.find(r => r.student._id === student._id || r.student === student._id);
                const status = record ? record.status : 'Present';
                csvRows.push(`${student.name},${student.email},${status},${date},${lecture}`);
              });
              
              const csvContent = "data:text/csv;charset=utf-8," + csvRows.join('\n');
              const encodedUri = encodeURI(csvContent);
              const link = document.createElement("a");
              link.setAttribute("href", encodedUri);
              link.setAttribute("download", `attendance_${selectedCourse}_${date}.csv`);
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
            }}
            className="px-4 py-2 bg-green-600 text-white rounded-md text-sm font-medium hover:bg-green-700 transition-colors"
          >
            Export CSV
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {enrolledStudents.map(student => {
                const record = attendance?.records.find(r => r.student._id === student._id || r.student === student._id);
                const status = record ? record.status : 'Present'; // Default to Present if not marked yet
                
                return (
                  <tr key={student._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{student.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{student.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        status === 'Present' ? 'bg-green-100 text-green-800' :
                        status === 'Absent' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <select 
                        value={status}
                        onChange={(e) => handleMarkAttendance(student._id, e.target.value)}
                        className="ml-4 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm p-1 border"
                      >
                        <option value="Present">Present</option>
                        <option value="Absent">Absent</option>
                        <option value="Late">Late</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
              {enrolledStudents.length === 0 && (
                <tr>
                  <td colSpan="4" className="px-6 py-8 text-center text-sm text-gray-500">No students enrolled in this course.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AttendanceTab;
