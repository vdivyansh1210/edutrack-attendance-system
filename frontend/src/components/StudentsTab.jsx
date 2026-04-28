import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { UserCheck, AlertTriangle, Calendar } from 'lucide-react';

const StudentsTab = () => {
  const { user } = useContext(AuthContext);
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newStudent, setNewStudent] = useState({ name: '', email: '', password: 'password123', role: 'student' });

  const fetchStudents = async () => {
    try {
      const token = user?.token || JSON.parse(localStorage.getItem('userInfo'))?.token;
      if (!token) return;
      
      const res = await axios.get('/api/students', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudents(res.data);
      if (res.data.length > 0) {
        setSelectedStudent(res.data[0]);
        fetchHistory(res.data[0]._id);
      }
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const fetchHistory = async (studentId) => {
    try {
      const token = user?.token || JSON.parse(localStorage.getItem('userInfo'))?.token;
      if (!token) return;

      const res = await axios.get(`/api/students/${studentId}/attendance`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setHistory(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (user?.role === 'student') {
      // If student, just view own data
      fetchHistory(user._id);
    } else {
      fetchStudents();
    }
  }, [user]);

  if (loading && user?.role !== 'student') return <div>Loading students...</div>;

  const handleStudentSelect = (e) => {
    const sId = e.target.value;
    const student = students.find(s => s._id === sId);
    setSelectedStudent(student);
    fetchHistory(sId);
  };

  const presentCount = history.filter(h => h.status === 'Present').length;
  const totalCount = history.length;
  const percentage = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0;
  const isAtRisk = percentage < 75 && totalCount > 0;

  const handleAddStudent = async (e) => {
    e.preventDefault();
    try {
      // Create student via register endpoint
      await axios.post('/api/auth/register', newStudent);
      fetchStudents(); // Refresh the list
      setShowAddForm(false);
      setNewStudent({ name: '', email: '', password: 'password123', role: 'student' });
      alert('Student added successfully! Default password is: password123');
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to add student');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {user?.role !== 'student' && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="w-full max-w-md">
            <label className="block text-sm font-medium text-gray-700 mb-2">Select Student to View</label>
            <select 
              onChange={handleStudentSelect}
              className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm p-2 border"
            >
              {students.map(s => <option key={s._id} value={s._id}>{s.name} ({s.email})</option>)}
            </select>
          </div>
          <button 
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm whitespace-nowrap"
          >
            {showAddForm ? 'Cancel' : '+ Add New Student'}
          </button>
        </div>
      )}

      {showAddForm && user?.role !== 'student' && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-6">
          <h4 className="text-lg font-semibold mb-4">Register New Student</h4>
          <form onSubmit={handleAddStudent} className="flex flex-col md:flex-row gap-4">
            <input 
              type="text" 
              placeholder="Full Name (e.g. John Doe)" 
              value={newStudent.name}
              onChange={(e) => setNewStudent({...newStudent, name: e.target.value})}
              required
              className="border border-gray-300 rounded-md p-2 flex-1 focus:ring-blue-500 focus:border-blue-500"
            />
            <input 
              type="email" 
              placeholder="Email Address" 
              value={newStudent.email}
              onChange={(e) => setNewStudent({...newStudent, email: e.target.value})}
              required
              className="border border-gray-300 rounded-md p-2 flex-1 focus:ring-blue-500 focus:border-blue-500"
            />
            <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded-md font-medium hover:bg-green-700 transition">
              Create Student
            </button>
          </form>
          <p className="text-xs text-gray-500 mt-3">The default password will be set to: <strong>password123</strong></p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center">
          <p className="text-sm font-medium text-gray-500">Total Classes</p>
          <p className="text-4xl font-bold text-gray-800 mt-2">{totalCount}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center">
          <p className="text-sm font-medium text-gray-500">Attendance Percentage</p>
          <p className={`text-4xl font-bold mt-2 ${isAtRisk ? 'text-red-500' : 'text-green-500'}`}>
            {percentage}%
          </p>
        </div>
        <div className={`p-6 rounded-xl shadow-sm border flex flex-col items-center justify-center text-center ${isAtRisk ? 'bg-red-50 border-red-100 text-red-700' : 'bg-green-50 border-green-100 text-green-700'}`}>
          {isAtRisk ? (
            <>
              <AlertTriangle size={32} className="mb-2" />
              <p className="font-bold">Low Attendance Alert</p>
              <p className="text-xs mt-1">Below the 75% required threshold.</p>
            </>
          ) : (
            <>
              <UserCheck size={32} className="mb-2" />
              <p className="font-bold">Good Standing</p>
              <p className="text-xs mt-1">Attendance is well maintained.</p>
            </>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex items-center gap-2">
          <Calendar size={20} className="text-gray-500" />
          <h3 className="text-lg font-semibold text-gray-800">Attendance History</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Course</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Lecture</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {history.map((record, index) => (
                <tr key={index} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(record.date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {record.course?.name || 'Unknown Course'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {record.lecture}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      record.status === 'Present' ? 'bg-green-100 text-green-800' :
                      record.status === 'Absent' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {record.status}
                    </span>
                  </td>
                </tr>
              ))}
              {history.length === 0 && (
                <tr>
                  <td colSpan="4" className="px-6 py-8 text-center text-sm text-gray-500">No attendance history available.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default StudentsTab;
