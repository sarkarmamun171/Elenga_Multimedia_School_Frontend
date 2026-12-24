import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { dashboards } from "../config/roles";

export default function ProtectedRoute({ allowed, children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="min-h-screen grid place-items-center text-slate-500">লোড হচ্ছে...</div>;
  }

  if (!user) return <Navigate to="/login" replace />;

  // প্রথমবার লগইন: পাসওয়ার্ড না বদলালে আর কোথাও যাওয়া যাবে না
  if (user.must_change_password) return <Navigate to="/change-password" replace />;

  if (allowed && !allowed.includes(user.role)) {
    return <Navigate to={dashboards[user.role] || "/login"} replace />;
  }

  return children ?? <Outlet />;
}