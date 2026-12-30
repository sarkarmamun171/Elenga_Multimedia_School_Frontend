import { useEffect, useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { dashboards } from "../config/roles";
import { Seal } from "../components/public/parts";
import "../styles/public.css";

const links = [
  { to: "/", label: "হোম", end: true },
  { to: "/about", label: "পরিচিতি" },
  { to: "/teachers", label: "শিক্ষকবৃন্দ" },
  { to: "/notices", label: "নোটিশ" },
  { to: "/admission", label: "ভর্তি" },
  { to: "/result", label: "ফল" },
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
    `py-1 border-b-2 text-[0.95rem] font-medium transition-colors ${
      isActive
        ? "border-[var(--red)] text-[var(--red)]"
        : "border-transparent text-[var(--ink)] hover:text-[var(--red)]"}`;

  const cta = user
    ? { to: user.must_change_password ? "/change-password" : dashboards[user.role], label: "Dashboard" }
    : { to: "/login", label: "লগইন" };

  return (
    <div className="public-site min-h-screen flex flex-col">
      <header className="site-header sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 min-w-0">
            <Seal name={name} />
            <span className="font-display font-bold text-lg leading-tight truncate">{name}</span>
          </Link>

          <nav className="hidden md:flex items-center gap-7" aria-label="প্রধান মেনু">
            {links.map((l) => <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>{l.label}</NavLink>)}
          </nav>

          <div className="flex items-center gap-2">
            <Link to={cta.to} className="btn btn-dark !py-2 !px-4 text-sm">{cta.label}</Link>
            <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="মেনু"
              className="md:hidden p-2 text-xl leading-none">
              {open ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {open && (
          <nav className="md:hidden border-t border-[var(--line)] px-4 py-3 flex flex-col gap-3" aria-label="মোবাইল মেনু">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={linkClass} onClick={() => setOpen(false)}>{l.label}</NavLink>
            ))}
          </nav>
        )}
      </header>

      {failed && (
        <div className="bg-[var(--chalk)] text-[var(--ink)] text-sm text-center py-2 px-4">
          সার্ভার থেকে তথ্য আনা যাচ্ছে না। Backend চালু আছে কি না দেখুন।
        </div>
      )}

      <main className="flex-1">
        <Outlet context={{ info }} />
      </main>

      <footer className="site-footer">
        <div className="max-w-6xl mx-auto px-4 py-12 grid gap-8 md:grid-cols-3">
          <div>
            <p className="font-display font-bold text-lg text-white">{name}</p>
            {school?.tagline && <p className="mt-2 text-sm">{school.tagline}</p>}
          </div>
          <div className="text-sm space-y-1.5">
            <p className="font-semibold text-white mb-2">পাতাসমূহ</p>
            {links.map((l) => <Link key={l.to} to={l.to} className="block hover:text-white">{l.label}</Link>)}
          </div>
          <div className="text-sm space-y-1.5">
            <p className="font-semibold text-white mb-2">যোগাযোগ</p>
            {school?.address && <p>{school.address}</p>}
            {school?.phone && <p>ফোন {school.phone}</p>}
            {school?.email && <p>{school.email}</p>}
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs">
          © {new Date().getFullYear()} {name}। সর্বস্বত্ব সংরক্ষিত।
        </div>
      </footer>
    </div>
  );
}
