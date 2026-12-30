import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./layouts/DashboardLayout";
import Login from "./pages/auth/Login";
import ChangePassword from "./pages/auth/ChangePassword";

import SuperAdminDashboard from "./pages/super-admin/Dashboard";
import AdminDashboard from "./pages/admin/Dashboard";
import StaffDashboard from "./pages/staff/Dashboard";
import StudentDashboard from "./pages/student/Dashboard";
import Users from "./pages/super-admin/Users";
import Settings from "./pages/super-admin/Settings";
import Sessions from "./pages/super-admin/Sessions";
import Classes from "./pages/admin/Classes";
import Students from "./pages/admin/Students";
import Staff from "./pages/admin/Staff";
import AdminAttendance from "./pages/admin/Attendance";
import StaffAttendance from "./pages/staff/Attendance";
import StudentAttendance from "./pages/student/Attendance";
import Exams from "./pages/admin/Exams";
import StaffMarks from "./pages/staff/Marks";
import StudentResults from "./pages/student/Results";
import AdminFees from "./pages/admin/Fees";
import StaffFees from "./pages/staff/Fees";
import StudentFees from "./pages/student/Fees";
import AdminNotices from "./pages/admin/Notices";
import StaffNotices from "./pages/staff/Notices";
import StudentNotices from "./pages/student/Notices";
import PublicLayout from "./layouts/PublicLayout";
import Home from "./pages/public/Home";
import About from "./pages/public/About";
import Teachers from "./pages/public/Teachers";
import PublicNotices from "./pages/public/PublicNotices";
import Contact from "./pages/public/Contact";
import Admission from "./pages/public/Admission";
import AdminAdmissions from "./pages/admin/Admissions";
import AdminSmsLogs from "./pages/admin/SmsLogs";
import AdminRoutine from './pages/admin/Routine';
import AdminRoutinePeriods from './pages/admin/RoutinePeriods';
import StaffRoutine from './pages/staff/Routine';
import StudentRoutine from './pages/student/Routine';
import ResultCheck from "./pages/public/ResultCheck";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/*<Route path="/login" element={<Login />} />*/}
       {/* Public Website */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/teachers" element={<Teachers />} />
            <Route path="/notices" element={<PublicNotices />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/admission" element={<Admission />} />
            <Route path="/result" element={<ResultCheck />} />
          </Route>

          <Route path="/login" element={<Login />} />
          <Route path="/change-password" element={<ChangePassword />} />

          {/* Super Admin */}
          <Route element={<ProtectedRoute allowed={["super_admin"]} />}>
            <Route element={<DashboardLayout role="super_admin" />}>
               <Route path="/super-admin/dashboard" element={<SuperAdminDashboard />} />
               <Route path="/super-admin/users" element={<Users />} />   {/* নতুন */}
               <Route path="/super-admin/settings" element={<Settings />} />
               <Route path="/super-admin/sessions" element={<Sessions />} />
            </Route>
          </Route>

          {/* Admin (Super Admin-ও ঢুকতে পারবে) */}
          <Route element={<ProtectedRoute allowed={["admin", "super_admin"]} />}>
            <Route element={<DashboardLayout role="admin" />}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/classes" element={<Classes />} />
              <Route path="/admin/students" element={<Students />} />
              <Route path="/admin/staff" element={<Staff />} />
              <Route path="/admin/attendance" element={<AdminAttendance />} />
              <Route path="/admin/exams" element={<Exams />} />
              <Route path="/admin/fees" element={<AdminFees />} />
              <Route path="/admin/notices" element={<AdminNotices />} />
              <Route path="/admin/admissions" element={<AdminAdmissions />} />
              <Route path="/admin/sms-logs" element={<AdminSmsLogs />} />
              <Route path="/admin/routine" element={<AdminRoutine />} />
              <Route path="/admin/routine-periods" element={<AdminRoutinePeriods />} />
            </Route>
          </Route>

          {/* Staff */}
          <Route element={<ProtectedRoute allowed={["staff"]} />}>
            <Route element={<DashboardLayout role="staff" />}>
              <Route path="/staff/dashboard" element={<StaffDashboard />} />
              <Route path="/staff/attendance" element={<StaffAttendance />} />
              <Route path="/staff/marks" element={<StaffMarks />} />
              <Route path="/staff/fees" element={<StaffFees />} />
              <Route path="/staff/notices" element={<StaffNotices />} />
              <Route path="/staff/routine" element={<StaffRoutine />} />
            </Route>
          </Route>

          {/* Student */}
          <Route element={<ProtectedRoute allowed={["student"]} />}>
            <Route element={<DashboardLayout role="student" />}>
              <Route path="/student/dashboard" element={<StudentDashboard />} />
              <Route path="/student/attendance" element={<StudentAttendance />} />
              <Route path="/student/results" element={<StudentResults />} />
              <Route path="/student/fees" element={<StudentFees />} />
              <Route path="/student/notices" element={<StudentNotices />} />
              <Route path="/student/routine" element={<StudentRoutine />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}