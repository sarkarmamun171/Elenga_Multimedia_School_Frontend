import { useEffect, useState } from "react";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import StatCard from "../../components/StatCard";

// ===== নমুনা data (পরে API থেকে আসবে) =====
const stats = [
  { icon: "👥", label: "মোট Users", value: "1,249", note: "সব role মিলিয়ে", color: "bg-indigo-50" },
  { icon: "🛡️", label: "Admins", value: "6", note: "স্কুল পরিচালনা", color: "bg-blue-50" },
  { icon: "🧑‍💼", label: "Staff", value: "42", note: "অফিস ও সহায়ক", color: "bg-teal-50" },
  { icon: "🎓", label: "Students", value: "1,200", note: "চলতি session", color: "bg-orange-50" },
];

const distribution = [
  { label: "Students", count: 1200, bar: "bg-orange-500" },
  { label: "Staff", count: 42, bar: "bg-teal-500" },
  { label: "Admins", count: 6, bar: "bg-blue-500" },
  { label: "Super Admin", count: 1, bar: "bg-indigo-500" },
];

const quickActions = [
  { icon: "➕", label: "নতুন Admin তৈরি", desc: "Admin account খুলুন" },
  { icon: "🔐", label: "Roles & Permissions", desc: "অনুমতি নির্ধারণ" },
  { icon: "⚙️", label: "School Settings", desc: "নাম, logo, ঠিকানা" },
  { icon: "📊", label: "System Reports", desc: "পুরো স্কুলের রিপোর্ট" },
];

const recentActivity = [
  { icon: "➕", text: "নতুন Admin account তৈরি হয়েছে", time: "১০ মিনিট আগে" },
  { icon: "🎓", text: "২৫ জন নতুন Student ভর্তি হয়েছে", time: "১ ঘণ্টা আগে" },
  { icon: "🔐", text: "Staff role-এর permission পরিবর্তন", time: "৩ ঘণ্টা আগে" },
  { icon: "⚙️", text: "Academic Session 2026 চালু হয়েছে", time: "গতকাল" },
];
// ==========================================

export default function SuperAdminDashboard() {
  const { user } = useAuth();
  const [backend, setBackend] = useState("checking"); // checking | ok | error

  // Laravel role middleware সত্যিই কাজ করছে কি না পরীক্ষা
  useEffect(() => {
    api
      .get("/super-admin/dashboard")
      .then(() => setBackend("ok"))
      .catch(() => setBackend("error"));
  }, []);

  const total = distribution.reduce((sum, d) => sum + d.count, 0);

  const systemStatus = [
    {
      label: "Backend API",
      value:
        backend === "ok" ? "সংযুক্ত" : backend === "error" ? "সমস্যা" : "যাচাই হচ্ছে...",
      dot:
        backend === "ok" ? "bg-green-500" : backend === "error" ? "bg-red-500" : "bg-yellow-400",
    },
    { label: "Academic Session", value: "2026", dot: "bg-green-500" },
    { label: "Database", value: "সক্রিয়", dot: "bg-green-500" },
    { label: "শেষ Backup", value: "এখনো নেওয়া হয়নি", dot: "bg-yellow-400" },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-purple-600 to-fuchsia-600 p-6 md:p-8 text-white shadow-lg">
        <div className="absolute -right-10 -top-10 w-48 h-48 rounded-full bg-white/10" />
        <div className="absolute right-20 -bottom-16 w-40 h-40 rounded-full bg-white/10" />
        <div className="relative">
          <p className="text-indigo-100 text-sm">Super Admin Panel</p>
          <h2 className="mt-1 text-2xl md:text-3xl font-bold">
            আসসালামু আলাইকুম, {user?.name} 👋
          </h2>
          <p className="mt-2 text-indigo-100 max-w-xl">
            Elenga Multimedia School-এর পুরো system এখান থেকে নিয়ন্ত্রণ করুন: users, roles,
            settings ও reports।
          </p>
        </div>
      </section>

      {/* Stat Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {stats.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </section>

      {/* User Distribution + Quick Actions */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-bold text-slate-800">Role অনুযায়ী Users</h3>
            <span className="text-xs text-slate-400">মোট {total.toLocaleString()} জন</span>
          </div>
          <div className="space-y-4">
            {distribution.map((d) => {
              const percent = (d.count / total) * 100;
              return (
                <div key={d.label}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="font-medium text-slate-700">{d.label}</span>
                    <span className="text-slate-500">
                      {d.count.toLocaleString()} ({percent.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${d.bar}`}
                      style={{ width: `${Math.max(percent, 2)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((q) => (
              <button
                key={q.label}
                className="text-left p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 transition"
              >
                <span className="text-2xl">{q.icon}</span>
                <p className="mt-2 text-sm font-semibold text-slate-800">{q.label}</p>
                <p className="text-xs text-slate-500">{q.desc}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Activity + System Status */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-4">সাম্প্রতিক কার্যক্রম</h3>
          <ul className="divide-y divide-slate-100">
            {recentActivity.map((a) => (
              <li key={a.text} className="flex items-center gap-4 py-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 grid place-items-center text-lg">
                  {a.icon}
                </div>
                <p className="flex-1 text-sm text-slate-700">{a.text}</p>
                <span className="text-xs text-slate-400 whitespace-nowrap">{a.time}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-4">System Status</h3>
          <ul className="space-y-4">
            {systemStatus.map((s) => (
              <li key={s.label} className="flex items-center justify-between text-sm">
                <span className="text-slate-600">{s.label}</span>
                <span className="flex items-center gap-2 font-medium text-slate-800">
                  <span className={`w-2.5 h-2.5 rounded-full ${s.dot}`} />
                  {s.value}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}