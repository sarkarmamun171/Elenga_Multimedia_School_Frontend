import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { dashboards } from "../../config/roles";

function Login() {
  const navigate = useNavigate();
  const { user, loading: authLoading, login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  // আগে থেকেই login করা থাকলে সরাসরি নিজের dashboard-এ
  if (!authLoading && user && dashboards[user.role]) {
    return <Navigate to={dashboards[user.role]} replace />;
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // AuthContext-এর login: token সেভ + user state আপডেট
      const loggedInUser = await login(formData.email, formData.password);

      // Role অনুযায়ী dashboard খুঁজে বের করা
      const target = dashboards[loggedInUser.role];

      if (!target) {
        setError(
          `আপনার account-এর role "${loggedInUser.role}" সঠিক নয়। Admin-এর সাথে যোগাযোগ করুন।`
        );
        return;
      }

      navigate(target, { replace: true });
    } catch (error) {
      setError(
        error.response?.data?.message ||
          error.message ||
          "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl overflow-hidden grid md:grid-cols-2">
        {/* Left Side */}
        <div className="hidden md:flex bg-blue-700 text-white flex-col justify-center p-12">
          <div className="text-5xl mb-6">🎓</div>

          <h1 className="text-4xl font-bold leading-tight">
            Elenga Multimedia School
          </h1>

          <p className="mt-5 text-blue-100 text-lg">
            Welcome to our School Management System.
            Manage your academic activities from one place.
          </p>

          <div className="mt-12 border-t border-blue-500 pt-6">
            <p className="text-sm text-blue-200">
              Education • Excellence • Future
            </p>
          </div>
        </div>

        {/* Right Side */}
        <div className="p-8 md:p-12">
          <div className="mb-8">
            <div className="md:hidden text-4xl mb-4">🎓</div>

            <h2 className="text-3xl font-bold text-slate-800">Welcome Back!</h2>

            <p className="text-slate-500 mt-2">Please login to your account.</p>
          </div>

          {error && (
            <div className="mb-5 p-3 bg-red-50 text-red-600 rounded-lg text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-5">
              <label className="block text-slate-700 font-medium mb-2">
                Email Address
              </label>

              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div className="mb-6">
              <label className="block text-slate-700 font-medium mb-2">
                Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  className="w-full border border-slate-300 rounded-xl px-4 py-3 pr-20 outline-none focus:ring-2 focus:ring-blue-500"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-3 text-sm text-blue-600 font-medium"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3.5 rounded-xl font-semibold transition disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="text-center text-slate-400 text-sm mt-8">
            © 2026 Elenga Multimedia School
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;