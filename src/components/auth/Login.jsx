import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { dashboards } from "../../config/roles";

export default function Login() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // আগে থেকেই login করা থাকলে সরাসরি dashboard-এ
  if (!loading && user && dashboards[user.role]) {
    return <Navigate to={dashboards[user.role]} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const loggedInUser = await login(email, password);
      const target = dashboards[loggedInUser.role];
      if (!target) {
        setError("আপনার account-এ কোনো role দেওয়া নেই।");
        return;
      }
      navigate(target, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Server-এর সাথে যোগাযোগ করা যাচ্ছে না।");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: 360, margin: "80px auto", fontFamily: "sans-serif" }}>
      <h2>Elenga Multimedia School</h2>
      <form onSubmit={handleSubmit}>
        {error && <p style={{ color: "red" }}>{error}</p>}
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{ display: "block", width: "100%", padding: 10, marginBottom: 10 }}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{ display: "block", width: "100%", padding: 10, marginBottom: 10 }}
        />
        <button type="submit" disabled={submitting} style={{ padding: "10px 20px" }}>
          {submitting ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
}