import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  BookOpen, 
  FileText, 
  LogOut,
  BrainCircuit,
  UserCheck
} from 'lucide-react';
import AttendanceTab from '../components/AttendanceTab';
import CoursesTab from '../components/CoursesTab';
import AnalyticsTab from '../components/AnalyticsTab';
import DocumentsTab from '../components/DocumentsTab';
import DashboardTab from '../components/DashboardTab';
import StudentsTab from '../components/StudentsTab';

const Dashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('dashboard');

  const tabs = [
    { id: 'dashboard', label: 'Overview', icon: <LayoutDashboard size={20} /> },
    ...(user?.role !== 'student' ? [{ id: 'attendance', label: 'Attendance', icon: <Users size={20} /> }] : []),
    { id: 'courses', label: 'Courses', icon: <BookOpen size={20} /> },
    { id: 'students', label: 'Students', icon: <UserCheck size={20} /> },
    ...(user?.role !== 'student' ? [{ id: 'analytics', label: 'AI Analytics', icon: <BrainCircuit size={20} /> }] : []),
    { id: 'documents', label: 'Documents', icon: <FileText size={20} /> },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <DashboardTab />;
      case 'attendance': return <AttendanceTab />;
      case 'courses': return <CoursesTab />;
      case 'students': return <StudentsTab />;
      case 'analytics': return <AnalyticsTab />;
      case 'documents': return <DocumentsTab />;
      default: return <div className="p-6 bg-white rounded-xl shadow-sm border border-gray-100"><h2 className="text-xl font-bold text-gray-800">Coming Soon</h2><p className="text-gray-500 mt-2">This module is under development.</p></div>;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col shadow-sm">
        <div className="p-6 flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg">
            <LayoutDashboard size={24} className="text-white" />
          </div>
          <h1 className="text-xl font-bold text-gray-800 tracking-tight">EduTrack</h1>
        </div>
        
        <nav className="flex-1 px-4 py-4 space-y-2 overflow-y-auto">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeTab === tab.id 
                  ? 'bg-blue-50 text-blue-700 shadow-sm' 
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">{user?.name}</p>
              <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
            </div>
          </div>
          <button 
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-10 px-8 py-5">
          <h2 className="text-2xl font-bold text-gray-800 capitalize">{activeTab.replace('-', ' ')} Dashboard</h2>
        </header>
        <div className="p-8 max-w-7xl mx-auto">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
