
import React, { useState, useEffect } from 'react';
import { HRData, Employee, Department, AttendanceRecord, LeaveRequest, LeaveStatus } from './types';
import { loadData, saveData } from './services/storage';
import { Users, Building2, Calendar, DollarSign, LayoutDashboard, FileText, Menu, X, LogOut } from 'lucide-react';

import Dashboard from './components/Dashboard';
import EmployeeManagement from './components/EmployeeManagement';
import DepartmentManagement from './components/DepartmentManagement';
import AttendanceTracking from './components/AttendanceTracking';
import LeaveManagement from './components/LeaveManagement';
import PayrollManagement from './components/PayrollManagement';
import Login from './components/Login';
import Signup from './components/Signup';

type View = 'dashboard' | 'employees' | 'departments' | 'attendance' | 'leaves' | 'payroll';
type AuthState = 'login' | 'signup' | 'authenticated';

const App: React.FC = () => {
  const [data, setData] = useState<HRData>(loadData());
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  // Auth State
  const [authState, setAuthState] = useState<AuthState>('login');
  const [currentUser, setCurrentUser] = useState<Employee | null>(null);

  useEffect(() => {
    saveData(data);
  }, [data]);

  // Handlers
  const handleAddEmployee = (emp: Employee) => setData(prev => ({ ...prev, employees: [...prev.employees, emp] }));
  const handleUpdateEmployee = (emp: Employee) => setData(prev => ({ ...prev, employees: prev.employees.map(e => e.id === emp.id ? emp : e) }));
  const handleDeleteEmployee = (id: string) => setData(prev => ({ ...prev, employees: prev.employees.filter(e => e.id !== id) }));
  
  const handleAddDepartment = (dept: Department) => setData(prev => ({ ...prev, departments: [...prev.departments, dept] }));
  
  const handleMarkAttendance = (record: AttendanceRecord) => {
    setData(prev => {
      const filtered = prev.attendance.filter(a => !(a.employeeId === record.employeeId && a.date === record.date));
      return { ...prev, attendance: [...filtered, record] };
    });
  };

  const handleRequestLeave = (req: LeaveRequest) => setData(prev => ({ ...prev, leaveRequests: [...prev.leaveRequests, req] }));
  const handleUpdateLeaveStatus = (id: string, status: LeaveStatus) => {
    setData(prev => ({
      ...prev,
      leaveRequests: prev.leaveRequests.map(r => r.id === id ? { ...r, status } : r)
    }));
  };

  // Auth Handlers
  const handleLogin = (user: Employee) => {
    setCurrentUser(user);
    setAuthState('authenticated');
    setCurrentView('dashboard');
  };

  const handleSignup = (newUser: Employee) => {
    // Save new user to DB
    handleAddEmployee(newUser);
    // Auto login
    setCurrentUser(newUser);
    setAuthState('authenticated');
    setCurrentView('dashboard');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setAuthState('login');
  };

  // Render Logic for Auth Pages
  if (authState === 'login') {
    return <Login employees={data.employees} onLogin={handleLogin} onNavigateToSignup={() => setAuthState('signup')} />;
  }
  if (authState === 'signup') {
    return <Signup onSignup={handleSignup} onNavigateToLogin={() => setAuthState('login')} />;
  }
  
  if (!currentUser) return null; // Should not happen

  // Navigation Items (Filtered by Role)
  const allNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'employee'] },
    { id: 'employees', label: 'Employees', icon: Users, roles: ['admin'] },
    { id: 'departments', label: 'Departments', icon: Building2, roles: ['admin'] },
    { id: 'attendance', label: 'Attendance', icon: Calendar, roles: ['admin', 'employee'] },
    { id: 'leaves', label: 'Leaves', icon: FileText, roles: ['admin', 'employee'] },
    { id: 'payroll', label: 'Payroll', icon: DollarSign, roles: ['admin', 'employee'] },
  ];

  const navItems = allNavItems.filter(item => item.roles.includes(currentUser.role));

  // Data Filtering for Employee View
  const viewableEmployees = currentUser.role === 'admin' 
    ? data.employees 
    : data.employees.filter(e => e.id === currentUser.id);

  const viewableAttendance = currentUser.role === 'admin'
    ? data.attendance
    : data.attendance.filter(a => a.employeeId === currentUser.id);

  const viewableLeaves = currentUser.role === 'admin'
    ? data.leaveRequests
    : data.leaveRequests.filter(l => l.employeeId === currentUser.id);

  return (
    <div className="min-h-screen flex bg-gray-50 text-gray-900">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-30 w-64 bg-slate-900 text-white transform transition-transform duration-200 ease-in-out
        md:relative md:translate-x-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6 border-b border-slate-800 flex justify-between items-center">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white">HR</div>
             <h1 className="text-xl font-bold tracking-wide">HRMS Pro</h1>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="md:hidden text-gray-400">
            <X size={24} />
          </button>
        </div>

        <div className="p-4 border-b border-slate-800 mb-2">
           <div className="flex items-center gap-3 text-slate-300">
             <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center font-bold">
               {currentUser.name.charAt(0)}
             </div>
             <div>
               <p className="text-sm font-medium text-white">{currentUser.name}</p>
               <p className="text-xs capitalize text-slate-500">{currentUser.role}</p>
             </div>
           </div>
        </div>

        <nav className="p-4 space-y-2">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => { setCurrentView(item.id as View); setIsSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                currentView === item.id 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <item.icon size={20} />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="absolute bottom-0 w-full p-6 border-t border-slate-800">
           <button 
            onClick={handleLogout}
            className="flex items-center gap-3 text-slate-400 hover:text-white transition-colors w-full"
           >
             <LogOut size={20} />
             <span>Logout</span>
           </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="bg-white border-b border-gray-200 p-4 flex md:hidden items-center justify-between shadow-sm z-10">
          <button onClick={() => setIsSidebarOpen(true)} className="text-gray-600">
            <Menu size={24} />
          </button>
          <span className="font-semibold text-gray-800">{navItems.find(n => n.id === currentView)?.label}</span>
          <div className="w-8" />
        </header>

        <div className="flex-1 overflow-auto p-4 md:p-8">
          <div className="max-w-7xl mx-auto">
            {currentView === 'dashboard' && <Dashboard data={data} currentUser={currentUser} />}
            
            {/* Protected Routes: Only render if role allows (double check in case of glitch) */}
            {currentView === 'employees' && currentUser.role === 'admin' && (
              <EmployeeManagement 
                employees={data.employees} 
                departments={data.departments}
                onAddEmployee={handleAddEmployee}
                onUpdateEmployee={handleUpdateEmployee}
                onDeleteEmployee={handleDeleteEmployee}
              />
            )}
            
            {currentView === 'departments' && currentUser.role === 'admin' && (
              <DepartmentManagement 
                departments={data.departments}
                employees={data.employees}
                onAddDepartment={handleAddDepartment}
              />
            )}
            
            {currentView === 'attendance' && (
              <AttendanceTracking 
                employees={viewableEmployees}
                attendance={viewableAttendance}
                onMarkAttendance={handleMarkAttendance}
              />
            )}
            
            {currentView === 'leaves' && (
              <LeaveManagement 
                requests={viewableLeaves}
                employees={viewableEmployees}
                currentUserRole={currentUser.role}
                onRequestLeave={handleRequestLeave}
                onUpdateStatus={handleUpdateLeaveStatus}
              />
            )}
            
            {currentView === 'payroll' && (
              <PayrollManagement employees={viewableEmployees} />
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
