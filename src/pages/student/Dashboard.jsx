import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function StudentDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div style={{ padding: 40, fontFamily: "sans-serif" }}>
      <h1>Student Dashboard</h1>
      <p>স্বাগতম, {user?.name} (role: {user?.role})</p>
      <button onClick={handleLogout}>Logout</button>
    </div>
  );
}