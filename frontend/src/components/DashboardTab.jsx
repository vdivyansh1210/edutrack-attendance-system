import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Users, UserCheck, UserX, AlertTriangle, TrendingUp } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const DashboardTab = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState({
    totalStudents: 0,
    presentToday: 0,
    absentToday: 0,
    overallAttendance: 0
  });
  const [loading, setLoading] = useState(true);

  // Mock data for the chart to show a trend over the last 7 days
  const data = [
    { name: 'Mon', attendance: 85 },
    { name: 'Tue', attendance: 88 },
    { name: 'Wed', attendance: 82 },
    { name: 'Thu', attendance: 90 },
    { name: 'Fri', attendance: 87 },
  ];

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const token = user?.token || JSON.parse(localStorage.getItem('userInfo'))?.token;
      const res = await axios.get('/api/students', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const totalStudents = res.data.length;
      
      // In a real app, you would fetch actual daily attendance.
      // Here we mock the daily stats based on the student count for demonstration.
      const presentToday = Math.floor(totalStudents * 0.85); // 85% present
      const absentToday = totalStudents - presentToday;
      
      setStats({
        totalStudents,
        presentToday,
        absentToday,
        overallAttendance: 85 // Mocked 85%
      });
      
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  if (loading) return <div>Loading dashboard...</div>;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Welcome back, {user?.name}!</h2>
          <p className="text-gray-500">Here's what's happening with your classes today.</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
          <div className="p-3 rounded-full bg-blue-100 text-blue-600 mr-4">
            <Users size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Total Students</p>
            <p className="text-2xl font-bold text-gray-900">{stats.totalStudents}</p>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
          <div className="p-3 rounded-full bg-green-100 text-green-600 mr-4">
            <UserCheck size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Present Today</p>
            <p className="text-2xl font-bold text-gray-900">{stats.presentToday}</p>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
          <div className="p-3 rounded-full bg-red-100 text-red-600 mr-4">
            <UserX size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Absent Today</p>
            <p className="text-2xl font-bold text-gray-900">{stats.absentToday}</p>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
          <div className="p-3 rounded-full bg-purple-100 text-purple-600 mr-4">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Avg Attendance</p>
            <p className="text-2xl font-bold text-gray-900">{stats.overallAttendance}%</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Weekly Attendance Trend</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAttendance" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <Tooltip />
                <Area type="monotone" dataKey="attendance" stroke="#3b82f6" fillOpacity={1} fill="url(#colorAttendance)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Notifications / Alerts */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">System Alerts</h3>
            <span className="bg-red-100 text-red-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">2 New</span>
          </div>
          <div className="space-y-4">
            <div className="flex items-start p-3 bg-orange-50 rounded-lg border border-orange-100">
              <AlertTriangle className="text-orange-500 mt-0.5 mr-3 flex-shrink-0" size={18} />
              <div>
                <p className="text-sm font-medium text-gray-900">Low Attendance Warning</p>
                <p className="text-xs text-gray-600 mt-1">3 students have fallen below the 75% attendance threshold this week.</p>
              </div>
            </div>
            <div className="flex items-start p-3 bg-blue-50 rounded-lg border border-blue-100">
              <UserCheck className="text-blue-500 mt-0.5 mr-3 flex-shrink-0" size={18} />
              <div>
                <p className="text-sm font-medium text-gray-900">Attendance Report</p>
                <p className="text-xs text-gray-600 mt-1">Monthly attendance report is ready to be exported from the Attendance tab.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
    </div>
  );
};

export default DashboardTab;
