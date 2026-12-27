import { useEffect, useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { dashboards } from "../config/roles";

const links = [
  { to: "/", label: "হোম", end: true },
  { to: "/about", label: "পরিচিতি" },
  { to: "/teachers", label: "শিক্ষকবৃন্দ" },
  { to: "/notices", label: "নোটিশ" },
  { to: "/contact", label: "যোগাযোগ" },
];

const FALLBACK = "Elenga Multimedia School";

export default function PublicLayout() {
  const { user } = useAuth();
  const [info, setInfo] = useState(null);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    api.get("/public/school").then((r) => setInfo(r.data)).catch(() => setFailed(true));
  }, []);

  const school = info?.school;
  const name = school?.name || FALLBACK;

  useEffect(() => { document.title = name; }, [name]);

  const linkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition ${
      isActive ? "text-indigo-700 bg-indigo-50" : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"}`;

  const cta = user
    ? { to: user.must_change_password ? "/change-password" : dashboards[user.role], label: "Dashboard" }
    : { to: "/login", label: "🔑 Login" };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-cyan-500 grid place-items-center text-lg">🏫</span>
            <span className="font-bold text-slate-800 truncate">{name}</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {links.map((l) => <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>{l.label}</NavLink>)}
          </nav>

          <div className="flex items-center gap-2">
            <Link to={cta.to} className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700">
              {cta.label}
            </Link>
            <button onClick={() => setOpen(!open)} className="md:hidden p-2 rounded-lg hover:bg-slate-100 text-xl" aria-label="মেনু">
              {open ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {open && (
          <nav className="md:hidden border-t border-slate-200 bg-white px-4 py-3 flex flex-col gap-1">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={linkClass} onClick={() => setOpen(false)}>{l.label}</NavLink>
            ))}
          </nav>
        )}
      </header>

      {failed && (
        <div className="bg-amber-50 text-amber-800 text-sm text-center py-2">
          ⚠️ সার্ভার থেকে তথ্য আনা যাচ্ছে না। Backend চালু আছে কি দেখুন।
        </div>
      )}

      <main className="flex-1">
        <Outlet context={{ info }} />
      </main>

      <footer className="bg-slate-900 text-slate-300">
        <div className="max-w-6xl mx-auto px-4 py-10 grid gap-8 md:grid-cols-3">
          <div>
            <p className="text-white font-bold text-lg">🏫 {name}</p>
            {school?.tagline && <p className="mt-2 text-sm text-slate-400">{school.tagline}</p>}
          </div>
          <div className="text-sm space-y-2">
            <p className="text-white font-semibold">দ্রুত লিংক</p>
            {links.map((l) => <Link key={l.to} to={l.to} className="block hover:text-white">{l.label}</Link>)}
          </div>
          <div className="text-sm space-y-2">
            <p className="text-white font-semibold">যোগাযোগ</p>
            {school?.address && <p>📍 {school.address}</p>}
            {school?.phone && <p>📞 {school.phone}</p>}
            {school?.email && <p>✉️ {school.email}</p>}
          </div>
        </div>
        <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} {name}। সর্বস্বত্ব সংরক্ষিত।
        </div>
      </footer>
    </div>
  );
}