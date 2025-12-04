
import React from 'react';
import { HRData, AttendanceStatus, Employee } from '../types';
import { Users, Building2, Calendar, DollarSign, Activity, UserCircle } from 'lucide-react';
import { CURRENCY } from '../constants';

interface Props {
  data: HRData;
  currentUser: Employee;
}

const Dashboard: React.FC<Props> = ({ data, currentUser }) => {
  const isAdmin = currentUser.role === 'admin';

  // Stats Logic
  const totalEmployees = data.employees.length;
  const totalDepartments = data.departments.length;
  
  // Admin sees total present; Employee sees self present
  const presentTodayCount = isAdmin 
    ? data.attendance.filter(a => a.date === new Date().toISOString().split('T')[0] && a.status === AttendanceStatus.PRESENT).length
    : data.attendance.filter(a => a.employeeId === currentUser.id && a.date === new Date().toISOString().split('T')[0] && a.status === AttendanceStatus.PRESENT).length;
  
  const presentTodayLabel = isAdmin ? presentTodayCount : (presentTodayCount > 0 ? 'Marked' : 'Not Marked');

  // Admin sees all pending; Employee sees own pending
  const pendingLeaves = isAdmin 
    ? data.leaveRequests.filter(l => l.status === 'Pending').length
    : data.leaveRequests.filter(l => l.employeeId === currentUser.id && l.status === 'Pending').length;

  // Payroll
  const totalPayroll = data.employees.reduce((acc, curr) => acc + curr.salary, 0);
  const mySalary = currentUser.salary;

  const stats = isAdmin ? [
    { label: 'Total Employees', value: totalEmployees, icon: Users, color: 'text-blue-600', bg: 'bg-blue-100' },
    { label: 'Departments', value: totalDepartments, icon: Building2, color: 'text-purple-600', bg: 'bg-purple-100' },
    { label: 'Present Today', value: presentTodayLabel, icon: Activity, color: 'text-green-600', bg: 'bg-green-100' },
    { label: 'Pending Leaves', value: pendingLeaves, icon: Calendar, color: 'text-orange-600', bg: 'bg-orange-100' },
  ] : [
    { label: 'My Role', value: currentUser.position, icon: UserCircle, color: 'text-blue-600', bg: 'bg-blue-100' },
    { label: 'Department', value: data.departments.find(d => d.id === currentUser.departmentId)?.name || 'N/A', icon: Building2, color: 'text-purple-600', bg: 'bg-purple-100' },
    { label: 'Today Status', value: presentTodayLabel, icon: Activity, color: presentTodayCount > 0 ? 'text-green-600' : 'text-gray-600', bg: presentTodayCount > 0 ? 'bg-green-100' : 'bg-gray-100' },
    { label: 'My Pending Leaves', value: pendingLeaves, icon: Calendar, color: 'text-orange-600', bg: 'bg-orange-100' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome back, {currentUser.name}.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4 transition-transform hover:-translate-y-1">
            <div className={`p-4 rounded-lg ${stat.bg}`}>
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">{stat.label}</p>
              <h3 className="text-xl font-bold text-gray-900 truncate max-w-[150px]">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Activity / Simplified List */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">{isAdmin ? 'Recent Hires' : 'My Team Members'}</h3>
          <div className="space-y-4">
            {(isAdmin 
              ? data.employees.slice(0, 3) 
              : data.employees.filter(e => e.departmentId === currentUser.departmentId && e.id !== currentUser.id).slice(0,3)
            ).map(emp => (
              <div key={emp.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                 <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 font-bold">
                    {emp.name.charAt(0)}
                  </div>
                <div>
                  <p className="font-medium text-gray-900">{emp.name}</p>
                  <p className="text-xs text-gray-500">{emp.position}</p>
                </div>
              </div>
            ))}
            {/* Empty state for single-person departments */}
            {!isAdmin && data.employees.filter(e => e.departmentId === currentUser.departmentId && e.id !== currentUser.id).length === 0 && (
              <p className="text-gray-500 text-sm">You are the only member in this department.</p>
            )}
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-6 rounded-xl shadow-lg text-white">
          <h3 className="text-xl font-bold mb-2">{isAdmin ? 'Estimated Monthly Payroll' : 'My Monthly Salary'}</h3>
          <div className="flex items-baseline gap-2 mt-4">
             <span className="text-4xl font-bold">
               {new Intl.NumberFormat('en-PH', { style: 'currency', currency: CURRENCY }).format(isAdmin ? totalPayroll : mySalary)}
             </span>
          </div>
          <p className="text-blue-100 text-sm mt-2 opacity-80">
            {isAdmin ? 'Base salary total before deductions.' : 'Gross base salary.'}
          </p>
          <div className="mt-8 pt-6 border-t border-white/20">
             <div className="flex items-center gap-2 text-sm text-blue-100">
               <DollarSign size={16} />
               <span>Next payout scheduled for month end</span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
