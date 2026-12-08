import { useEffect, useState } from "react";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import StatCard from "../../components/StatCard";

// ===== নমুনা data (পরে API থেকে আসবে) =====
const stats = [
  { icon: "🎓", label: "মোট Students", value: "1,200", note: "চলতি session 2026", color: "bg-blue-50" },
  { icon: "👩‍🏫", label: "Teachers", value: "38", note: "৩৫ জন আজ উপস্থিত", color: "bg-purple-50" },
  { icon: "🗓️", label: "আজকের উপস্থিতি", value: "92%", note: "১,১০৪ জন উপস্থিত", color: "bg-green-50" },
  { icon: "💳", label: "বকেয়া Fees", value: "৳ 84,500", note: "৬৭ জন Student", color: "bg-red-50" },
];

const classAttendance = [
  { name: "Class 6", present: 118, total: 125 },
  { name: "Class 7", present: 110, total: 120 },
  { name: "Class 8", present: 101, total: 115 },
  { name: "Class 9", present: 95, total: 110 },
  { name: "Class 10", present: 88, total: 105 },
];

const notices = [
  { title: "বার্ষিক ক্রীড়া প্রতিযোগিতা", date: "১৫ ডিসেম্বর", tag: "অনুষ্ঠান", tagColor: "bg-green-100 text-green-700" },
  { title: "অর্ধবার্ষিক পরীক্ষার রুটিন প্রকাশ", date: "১২ ডিসেম্বর", tag: "পরীক্ষা", tagColor: "bg-blue-100 text-blue-700" },
  { title: "ডিসেম্বর মাসের বেতন জমার শেষ তারিখ", date: "১০ ডিসেম্বর", tag: "Fees", tagColor: "bg-red-100 text-red-700" },
  { title: "বিজয় দিবস উপলক্ষে ছুটি", date: "১৬ ডিসেম্বর", tag: "ছুটি", tagColor: "bg-amber-100 text-amber-700" },
];

const recentFees = [
  { name: "রাফি আহমেদ", cls: "Class 8", amount: "৳ 1,500", status: "পরিশোধিত" },
  { name: "নুসরাত জাহান", cls: "Class 10", amount: "৳ 1,800", status: "পরিশোধিত" },
  { name: "তানভীর হাসান", cls: "Class 6", amount: "৳ 1,200", status: "আংশিক" },
  { name: "সুমাইয়া আক্তার", cls: "Class 9", amount: "৳ 1,700", status: "পরিশোধিত" },
];

const events = [
  { day: "১২", month: "ডিসে", title: "অর্ধবার্ষিক পরীক্ষা শুরু", time: "সকাল ১০টা" },
  { day: "১৫", month: "ডিসে", title: "বার্ষিক ক্রীড়া প্রতিযোগিতা", time: "সকাল ৯টা" },
  { day: "২০", month: "ডিসে", title: "অভিভাবক সভা", time: "বিকাল ৩টা" },
];

const quickActions = [
  { icon: "➕", label: "নতুন Student", desc: "ভর্তি করুন" },
  { icon: "🗓️", label: "Attendance", desc: "আজকের উপস্থিতি" },
  { icon: "💳", label: "Fee আদায়", desc: "টাকা জমা নিন" },
  { icon: "📢", label: "নতুন Notice", desc: "নোটিশ প্রকাশ" },
];
// ==========================================

export default function AdminDashboard() {
  const { user } = useAuth();
  const [backend, setBackend] = useState("checking");

  // Laravel role middleware পরীক্ষা
  useEffect(() => {
    api
      .get("/admin/dashboard")
      .then(() => setBackend("ok"))
      .catch(() => setBackend("error"));
  }, []);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 p-6 md:p-8 text-white shadow-lg">
        <div className="absolute -right-10 -top-10 w-48 h-48 rounded-full bg-white/10" />
        <div className="absolute right-24 -bottom-16 w-40 h-40 rounded-full bg-white/10" />
        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-blue-100 text-sm">Admin Panel</p>
            <h2 className="mt-1 text-2xl md:text-3xl font-bold">
              আসসালামু আলাইকুম, {user?.name} 👋
            </h2>
            <p className="mt-2 text-blue-100 max-w-xl">
              আজকের স্কুলের সার্বিক অবস্থা: Students, Teachers, উপস্থিতি ও Fees এক নজরে।
            </p>
          </div>
          <span
            className={`self-start md:self-center text-xs font-medium px-3 py-1.5 rounded-full ${
              backend === "ok"
                ? "bg-white/20"
                : backend === "error"
                ? "bg-red-500/80"
                : "bg-white/10"
            }`}
          >
            {backend === "ok"
              ? "🟢 Backend সংযুক্ত"
              : backend === "error"
              ? "🔴 Backend সমস্যা"
              : "⏳ যাচাই হচ্ছে..."}
          </span>
        </div>
      </section>

      {/* Stat Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {stats.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </section>

      {/* Class Attendance + Quick Actions */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-bold text-slate-800">Class অনুযায়ী আজকের উপস্থিতি</h3>
            <span className="text-xs text-slate-400">আজ</span>
          </div>
          <div className="space-y-4">
            {classAttendance.map((c) => {
              const percent = Math.round((c.present / c.total) * 100);
              const bar =
                percent >= 90 ? "bg-green-500" : percent >= 80 ? "bg-blue-500" : "bg-amber-500";
              return (
                <div key={c.name}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="font-medium text-slate-700">{c.name}</span>
                    <span className="text-slate-500">
                      {c.present}/{c.total} ({percent}%)
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div className={`h-full rounded-full ${bar}`} style={{ width: `${percent}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-5 flex gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-green-500" /> ৯০%+</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> ৮০–৮৯%</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> ৮০%-এর কম</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((q) => (
              <button
                key={q.label}
                className="text-left p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-blue-300 hover:bg-blue-50 transition"
              >
                <span className="text-2xl">{q.icon}</span>
                <p className="mt-2 text-sm font-semibold text-slate-800">{q.label}</p>
                <p className="text-xs text-slate-500">{q.desc}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Fees + Notice Board */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-800">সাম্প্রতিক Fee আদায়</h3>
            <span className="text-xs text-blue-600 font-medium">সব দেখুন →</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500 border-b border-slate-100">
                  <th className="pb-3 font-medium">Student</th>
                  <th className="pb-3 font-medium">Class</th>
                  <th className="pb-3 font-medium">পরিমাণ</th>
                  <th className="pb-3 font-medium">অবস্থা</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentFees.map((f) => (
                  <tr key={f.name}>
                    <td className="py-3 font-medium text-slate-800">{f.name}</td>
                    <td className="py-3 text-slate-600">{f.cls}</td>
                    <td className="py-3 text-slate-800">{f.amount}</td>
                    <td className="py-3">
                      <span
                        className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                          f.status === "পরিশোধিত"
                            ? "bg-green-100 text-green-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {f.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-4">📢 Notice Board</h3>
          <ul className="space-y-3">
            {notices.map((n) => (
              <li key={n.title} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${n.tagColor}`}>
                    {n.tag}
                  </span>
                  <span className="text-xs text-slate-400">{n.date}</span>
                </div>
                <p className="text-sm font-medium text-slate-700">{n.title}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Upcoming Events */}
      <section className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
        <h3 className="font-bold text-slate-800 mb-4">আসন্ন পরীক্ষা ও অনুষ্ঠান</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {events.map((e) => (
            <div
              key={e.title}
              className="flex items-center gap-4 p-4 rounded-xl border border-slate-200 hover:border-blue-300 transition"
            >
              <div className="w-14 h-14 rounded-xl bg-blue-600 text-white flex flex-col items-center justify-center">
                <span className="text-lg font-bold leading-none">{e.day}</span>
                <span className="text-[11px]">{e.month}</span>
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-800">{e.title}</p>
                <p className="text-xs text-slate-500">{e.time}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}