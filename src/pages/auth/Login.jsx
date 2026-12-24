import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { dashboards } from "../../config/roles";

const portals = {
  student: {
    label: "Student", icon: "🎓", idLabel: "Student ID", placeholder: "ELG-2026-0001", type: "text",
    hint: "অফিস থেকে পাওয়া Student ID দিন",
    btn: "bg-orange-500 hover:bg-orange-600", ring: "focus:ring-orange-500", active: "border-orange-500 text-orange-600",
  },
  staff: {
    label: "Staff", icon: "👩‍🏫", idLabel: "ইমেইল", placeholder: "name@school.com", type: "email",
    hint: "শিক্ষক ও অফিস কর্মীদের জন্য",
    btn: "bg-teal-600 hover:bg-teal-700", ring: "focus:ring-teal-500", active: "border-teal-600 text-teal-700",
  },
  admin: {
    label: "Admin", icon: "🛡️", idLabel: "ইমেইল", placeholder: "admin@school.com", type: "email",
    hint: "Admin ও Super Admin-এর জন্য",
    btn: "bg-blue-600 hover:bg-blue-700", ring: "focus:ring-blue-500", active: "border-blue-600 text-blue-700",
  },
};

const features = [
  "📊 উপস্থিতি, ফল ও ফি এক জায়গায়",
  "📢 স্কুলের নোটিশ সঙ্গে সঙ্গে",
  "🔒 নিরাপদ, role অনুযায়ী আলাদা অ্যাক্সেস",
];

export default function Login() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();

  const [portal, setPortal] = useState("student");
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const p = portals[portal];

  // আগে থেকেই লগইন থাকলে সরাসরি Dashboard-এ
  if (!loading && user) {
    return <Navigate to={user.must_change_password ? "/change-password" : dashboards[user.role]} replace />;
  }

  const switchPortal = (key) => {
    setPortal(key);
    setId("");
    setError("");
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const u = await login({ login: id.trim(), password, portal });
      navigate(u.must_change_password ? "/change-password" : dashboards[u.role], { replace: true });
    } catch (err) {
      const status = err.response?.status;
      if (status === 429) setError("অনেকবার চেষ্টা করা হয়েছে। ১ মিনিট পরে আবার চেষ্টা করুন।");
      else if (!err.response) setError("সার্ভারে সংযোগ করা যাচ্ছে না। ইন্টারনেট বা Backend দেখুন।");
      else setError(err.response.data?.message || "লগইন করা যায়নি।");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-slate-50">
      {/* বাঁ দিক: ব্র্যান্ড */}
      <div className="hidden lg:flex relative overflow-hidden flex-col justify-between p-12 text-white bg-gradient-to-br from-indigo-700 via-blue-700 to-cyan-600">
        <div className="absolute -right-24 -top-24 w-80 h-80 rounded-full bg-white/10" />
        <div className="absolute -left-16 bottom-10 w-64 h-64 rounded-full bg-white/10" />

        <div className="relative flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-white/20 grid place-items-center text-2xl">🏫</div>
          <span className="text-xl font-bold">Elenga Multimedia School</span>
        </div>

        <div className="relative">
          <h1 className="text-4xl font-bold leading-tight">স্কুলের সব কাজ,<br />এখন এক জায়গায়।</h1>
          <p className="mt-4 text-blue-100 max-w-md">শিক্ষার্থী, শিক্ষক ও অভিভাবকের জন্য সহজ, দ্রুত ও নিরাপদ স্কুল ব্যবস্থাপনা।</p>
          <ul className="mt-8 space-y-3">
            {features.map((f) => (
              <li key={f} className="text-sm bg-white/10 backdrop-blur rounded-xl px-4 py-3 w-fit">{f}</li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-blue-200">© {new Date().getFullYear()} Elenga Multimedia School</p>
      </div>

      {/* ডান দিক: ফর্ম */}
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-6 justify-center">
            <span className="text-2xl">🏫</span>
            <span className="font-bold text-slate-800">Elenga Multimedia School</span>
          </div>

          <h2 className="text-2xl font-bold text-slate-800">স্বাগতম 👋</h2>
          <p className="text-sm text-slate-500 mt-1">আপনার অ্যাকাউন্টে প্রবেশ করুন</p>

          {/* ট্যাব */}
          <div className="mt-6 grid grid-cols-3 border-b border-slate-200">
            {Object.entries(portals).map(([key, v]) => (
              <button key={key} type="button" onClick={() => switchPortal(key)}
                className={`py-3 text-sm font-medium border-b-2 -mb-px transition ${
                  portal === key ? v.active : "border-transparent text-slate-500 hover:text-slate-700"}`}>
                {v.icon} {v.label}
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs text-slate-400">{p.hint}</p>

          <form onSubmit={submit} className="mt-5 space-y-4">
            {error && <div className="p-3 rounded-xl bg-red-50 text-red-600 text-sm">{error}</div>}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">{p.idLabel}</label>
              <input type={p.type} value={id} onChange={(e) => setId(e.target.value)}
                placeholder={p.placeholder} autoComplete="username" required
                className={`w-full border border-slate-300 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 ${p.ring} bg-white`} />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">পাসওয়ার্ড</label>
              <div className="relative">
                <input type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password" required
                  className={`w-full border border-slate-300 rounded-xl px-4 py-3 pr-12 text-sm outline-none focus:ring-2 ${p.ring} bg-white`} />
                <button type="button" onClick={() => setShow(!show)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-lg"
                  aria-label={show ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"}>
                  {show ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            <button disabled={busy}
              className={`w-full py-3 rounded-xl text-white font-semibold transition disabled:opacity-60 ${p.btn}`}>
              {busy ? "যাচাই হচ্ছে..." : "লগইন করুন"}
            </button>
          </form>

          <p className="mt-6 text-xs text-center text-slate-400">
            পাসওয়ার্ড ভুলে গেলে স্কুল অফিসে যোগাযোগ করুন।
          </p>
        </div>
      </div>
    </div>
  );
}