import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import { dashboards } from "../../config/roles";

const inputClass =
  "w-full border border-slate-300 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-white";

// component-এর বাইরে, যাতে টাইপ করার সময় focus না হারায়
function PasswordField({ label, name, value, onChange, error, autoComplete }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
      <input type="password" name={name} value={value} onChange={onChange}
        autoComplete={autoComplete} required className={inputClass} />
      {error && <p className="text-xs text-red-600 mt-1">{error[0]}</p>}
    </div>
  );
}

export default function ChangePassword() {
  const { user, loading, logout, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ current_password: "", password: "", password_confirmation: "" });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  if (loading) return <div className="min-h-screen grid place-items-center text-slate-500">লোড হচ্ছে...</div>;
  if (!user) return <Navigate to="/login" replace />;

  const forced = user.must_change_password;

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage("");
    try {
      await api.post("/change-password", form);
      const fresh = await refreshUser();
      navigate(dashboards[fresh.role], { replace: true });
    } catch (err) {
      if (err.response?.status === 422 && err.response.data.errors) {
        setErrors(err.response.data.errors);
      } else {
        setMessage(err.response?.data?.message || "পাসওয়ার্ড বদলানো যায়নি।");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen grid place-items-center bg-slate-50 p-6">
      <form onSubmit={submit} className="w-full max-w-md bg-white rounded-3xl p-8 shadow-lg border border-slate-100">
        <div className="text-4xl">🔐</div>
        <h2 className="mt-3 text-2xl font-bold text-slate-800">
          {forced ? "নতুন পাসওয়ার্ড দিন" : "পাসওয়ার্ড বদলান"}
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          {forced
            ? "নিরাপত্তার জন্য প্রথমবার ঢোকার পর অফিসের দেওয়া পাসওয়ার্ড বদলাতে হবে।"
            : "নতুন পাসওয়ার্ড দিলে অন্য সব ডিভাইস থেকে লগআউট হয়ে যাবে।"}
        </p>

        {message && <div className="mt-4 p-3 rounded-xl bg-red-50 text-red-600 text-sm">{message}</div>}

        <div className="mt-5 space-y-4">
          <PasswordField label="বর্তমান পাসওয়ার্ড" name="current_password" value={form.current_password}
            onChange={change} error={errors.current_password} autoComplete="current-password" />
          <PasswordField label="নতুন পাসওয়ার্ড" name="password" value={form.password}
            onChange={change} error={errors.password} autoComplete="new-password" />
          <PasswordField label="নতুন পাসওয়ার্ড আবার দিন" name="password_confirmation" value={form.password_confirmation}
            onChange={change} error={errors.password_confirmation} autoComplete="new-password" />
        </div>

        <p className="mt-3 text-xs text-slate-400">কমপক্ষে ৮ অক্ষর, অন্তত একটি অক্ষর (letter) ও একটি সংখ্যা।</p>

        <button disabled={busy}
          className="mt-6 w-full py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-60">
          {busy ? "সংরক্ষণ হচ্ছে..." : "পাসওয়ার্ড বদলান"}
        </button>

        {forced ? (
          <button type="button" onClick={logout}
            className="mt-3 w-full py-2 text-sm text-slate-500 hover:text-slate-700">লগআউট</button>
        ) : (
          <button type="button" onClick={() => navigate(-1)}
            className="mt-3 w-full py-2 text-sm text-slate-500 hover:text-slate-700">← ফিরে যান</button>
        )}
      </form>
    </div>
  );
}