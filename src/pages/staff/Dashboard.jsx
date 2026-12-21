import { useEffect, useState } from "react";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import StatCard from "../../components/StatCard";

// ===== নমুনা data (পরে API থেকে আসবে) =====
const initialTasks = [
  { id: 1, title: "Class 7-এর আজকের Attendance entry", due: "সকাল ১১টা", priority: "জরুরি", done: false },
  { id: 2, title: "নতুন ভর্তি ৫ জন Student-এর তথ্য যাচাই", due: "দুপুর ১টা", priority: "জরুরি", done: false },
  { id: 3, title: "ডিসেম্বর মাসের Fee রশিদ প্রিন্ট", due: "বিকাল ৩টা", priority: "সাধারণ", done: false },
  { id: 4, title: "পরীক্ষার Admit Card বিতরণের তালিকা", due: "আগামীকাল", priority: "সাধারণ", done: true },
  { id: 5, title: "Library বইয়ের হিসাব হালনাগাদ", due: "এই সপ্তাহে", priority: "কম", done: false },
];

const duties = [
  { time: "০৮:৩০", title: "প্রধান ফটকে Student প্রবেশ তদারকি", place: "Main Gate" },
  { time: "১০:০০", title: "অফিসে Fee আদায়", place: "Office Room" },
  { time: "১২:৩০", title: "টিফিন বিরতিতে তদারকি", place: "School Ground" },
  { time: "০২:০০", title: "Admit Card বিতরণ", place: "Office Room" },
];

const notices = [
  { title: "অর্ধবার্ষিক পরীক্ষায় সকল Staff-এর উপস্থিতি বাধ্যতামূলক", date: "১২ ডিসেম্বর" },
  { title: "বিজয় দিবস অনুষ্ঠানের প্রস্তুতি সভা", date: "১৪ ডিসেম্বর" },
  { title: "Staff মিটিং: অফিস কক্ষে বিকাল ৩টা", date: "১০ ডিসেম্বর" },
];

const quickActions = [
  { icon: "🗓️", label: "Attendance Entry", desc: "আজকের উপস্থিতি" },
  { icon: "🔎", label: "Student খুঁজুন", desc: "নাম বা Roll দিয়ে" },
  { icon: "💳", label: "Fee আদায়", desc: "টাকা জমা নিন" },
  { icon: "👤", label: "আমার Profile", desc: "নিজের তথ্য" },
];

const priorityStyle = {
  "জরুরি": "bg-red-100 text-red-700",
  "সাধারণ": "bg-blue-100 text-blue-700",
  "কম": "bg-slate-100 text-slate-600",
};
// ==========================================

export default function StaffDashboard() {
  const { user } = useAuth();
  const [backend, setBackend] = useState("checking");
  const [tasks, setTasks] = useState(initialTasks);
  const [profile, setProfile] = useState(null);

  // Laravel role middleware পরীক্ষা
  useEffect(() => {
    api.get("/staff/dashboard")
      .then((res) => { setProfile(res.data.profile); setBackend("ok"); })
      .catch(() => setBackend("error"));
  }, []);

  // কাজ শেষ / অশেষ চিহ্নিত করা (আপাতত শুধু screen-এ)
  const toggleTask = (id) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const doneCount = tasks.filter((t) => t.done).length;
  const pendingCount = tasks.length - doneCount;
  const progress = Math.round((doneCount / tasks.length) * 100);

  const stats = [
    { icon: "📝", label: "আজকের কাজ", value: tasks.length, note: "Admin-এর দেওয়া", color: "bg-teal-50" },
    { icon: "⏳", label: "অপেক্ষমাণ", value: pendingCount, note: "এখনো বাকি", color: "bg-amber-50" },
    { icon: "✅", label: "সম্পন্ন", value: doneCount, note: `${progress}% শেষ`, color: "bg-green-50" },
    { icon: "🗓️", label: "Attendance Entry", value: "3/5", note: "আজ ৫টি class-এর মধ্যে", color: "bg-blue-50" },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-teal-600 via-teal-500 to-emerald-500 p-6 md:p-8 text-white shadow-lg">
        <div className="absolute -right-10 -top-10 w-48 h-48 rounded-full bg-white/10" />
        <div className="absolute right-24 -bottom-16 w-40 h-40 rounded-full bg-white/10" />
        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
          <p className="text-teal-100 text-sm">
            {profile ? `${profile.designation} · ${profile.type === "teacher" ? "শিক্ষক" : "অফিস কর্মী"}` : "Staff Panel"}
          </p>
            <h2 className="mt-1 text-2xl md:text-3xl font-bold">
              আসসালামু আলাইকুম, {user?.name} 👋
            </h2>
            <p className="mt-2 text-teal-50 max-w-xl">
              আজ আপনার <span className="font-bold">{pendingCount}টি কাজ</span> বাকি আছে। শুভকামনা!
            </p>
          </div>
          <span
            className={`self-start md:self-center text-xs font-medium px-3 py-1.5 rounded-full ${
              backend === "ok" ? "bg-white/20" : backend === "error" ? "bg-red-500/80" : "bg-white/10"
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

      {/* Tasks + Quick Actions */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-bold text-slate-800">আমার কাজের তালিকা</h3>
            <span className="text-xs text-slate-500">
              {doneCount}/{tasks.length} সম্পন্ন
            </span>
          </div>

          {/* Progress bar */}
          <div className="h-2 rounded-full bg-slate-100 overflow-hidden mb-5">
            <div
              className="h-full rounded-full bg-teal-500 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>

          <ul className="space-y-2">
            {tasks.map((t) => (
              <li
                key={t.id}
                className={`flex items-center gap-4 p-3 rounded-xl border transition ${
                  t.done ? "bg-slate-50 border-slate-100" : "bg-white border-slate-200 hover:border-teal-300"
                }`}
              >
                <button
                  onClick={() => toggleTask(t.id)}
                  className={`w-6 h-6 rounded-lg border-2 grid place-items-center text-xs font-bold transition ${
                    t.done
                      ? "bg-teal-500 border-teal-500 text-white"
                      : "border-slate-300 hover:border-teal-500"
                  }`}
                  aria-label="কাজ শেষ চিহ্নিত করুন"
                >
                  {t.done && "✓"}
                </button>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium ${t.done ? "text-slate-400 line-through" : "text-slate-800"}`}>
                    {t.title}
                  </p>
                  <p className="text-xs text-slate-400">⏰ {t.due}</p>
                </div>
                <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${priorityStyle[t.priority]}`}>
                  {t.priority}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((q) => (
              <button
                key={q.label}
                className="text-left p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-teal-300 hover:bg-teal-50 transition"
              >
                <span className="text-2xl">{q.icon}</span>
                <p className="mt-2 text-sm font-semibold text-slate-800">{q.label}</p>
                <p className="text-xs text-slate-500">{q.desc}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Duty Schedule + Notices */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-4">আজকের Duty</h3>
          <ol className="relative border-l-2 border-teal-100 ml-3 space-y-5">
            {duties.map((d) => (
              <li key={d.time} className="ml-6">
                <span className="absolute -left-[9px] w-4 h-4 rounded-full bg-teal-500 border-4 border-white" />
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{d.title}</p>
                    <p className="text-xs text-slate-500">📍 {d.place}</p>
                  </div>
                  <span className="self-start text-xs font-semibold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-full">
                    {d.time}
                  </span>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-4">📢 Notice</h3>
          <ul className="space-y-3">
            {notices.map((n) => (
              <li key={n.title} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <p className="text-xs text-slate-400 mb-1">{n.date}</p>
                <p className="text-sm font-medium text-slate-700">{n.title}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}