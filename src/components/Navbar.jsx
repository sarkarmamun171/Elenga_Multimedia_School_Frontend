
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { roleLabels, roleThemes } from "../config/roles";

export default function Navbar({ role, onMenuClick }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const theme = roleThemes[role] || roleThemes.student;

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const initial = user?.name?.charAt(0)?.toUpperCase() || "U";

  const today = new Date().toLocaleDateString("bn-BD", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <header className="sticky top-0 z-20 h-16 bg-white/80 backdrop-blur border-b border-slate-200 flex items-center justify-between px-4 lg:px-8">

      {/* Left Section */}
      <div className="flex items-center gap-3">

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={onMenuClick}
          className="lg:hidden w-10 h-10 rounded-xl bg-slate-100 text-xl"
          aria-label="Open menu"
        >
          ☰
        </button>

        <div>
          <h1 className="text-lg font-bold text-slate-800">
            {roleLabels[role] || "User"} Dashboard
          </h1>

          <p className="hidden sm:block text-xs text-slate-500">
            {today}
          </p>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-2 sm:gap-3">

        {/* User Information */}
        <div className="hidden sm:block text-right">
          <p className="text-sm font-semibold text-slate-800">
            {user?.name || "User"}
          </p>

          <span
            className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${roleThemes[user?.role]?.badge || theme.badge}`}
          >
            {roleLabels[user?.role] || "User"}
          </span>
        </div>

        {/* User Avatar */}
        <div
          className={`w-10 h-10 rounded-full grid place-items-center font-bold ${theme.avatar}`}
        >
          {initial}
        </div>

        {/* Change Password */}
        <Link
          to="/change-password"
          className="px-3 py-2 text-sm rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-blue-600 transition whitespace-nowrap"
        >
          🔐 <span className="hidden sm:inline">পাসওয়ার্ড বদলান</span>
          <span className="sm:hidden">Password</span>
        </Link>

        {/* Logout */}
        <button
          type="button"
          onClick={handleLogout}
          className="ml-1 px-3 py-2 rounded-xl text-sm font-medium text-slate-600 border border-slate-200 hover:border-red-300 hover:text-red-600 hover:bg-red-50 transition"
        >
          Logout
        </button>

      </div>
    </header>
  );
}
