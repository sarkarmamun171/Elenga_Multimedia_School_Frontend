import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { dashboards } from "../config/roles";

export default function ProtectedRoute({ allowed }) {
  const { user, loading } = useAuth();

  if (loading) return <div>Loading...</div>;

  if (!user) return <Navigate to="/login" replace />;

  if (!allowed.includes(user.role)) {
    return <Navigate to={dashboards[user.role] || "/login"} replace />;
  }

  return <Outlet />;
}