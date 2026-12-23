
import { useEffect, useState } from "react";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import StatCard from "../../components/StatCard";

// ===== নমুনা Stats Data =====
const sampleStats = [
  {
    icon: "🏆",
    label: "শেষ ফলাফল",
    value: "GPA 4.67",
    note: "প্রথম সাময়িক পরীক্ষা",
    color: "bg-orange-50",
  },
  {
    icon: "📚",
    label: "আজকের ক্লাস",
    value: "6",
    note: "প্রথম ক্লাস সকাল ৯টায়",
    color: "bg-blue-50",
  },
  {
    icon: "💳",
    label: "বকেয়া Fees",
    value: "৳ 1,500",
    note: "শেষ তারিখ ১০ ডিসেম্বর",
    color: "bg-red-50",
  },
  
];

// ===== Class Routine =====
const routine = [
  { period: "১ম", time: "০৯:০০ – ০৯:৪৫", subject: "বাংলা", teacher: "রহিমা খাতুন" },
  { period: "২য়", time: "০৯:৪৫ – ১০:৩০", subject: "English", teacher: "Kamrul Hasan" },
  { period: "৩য়", time: "১০:৩০ – ১১:১৫", subject: "গণিত", teacher: "আব্দুল করিম" },
  { period: "৪র্থ", time: "১১:৩০ – ১২:১৫", subject: "বিজ্ঞান", teacher: "নাসরিন সুলতানা" },
  { period: "৫ম", time: "১২:১৫ – ০১:০০", subject: "ICT", teacher: "মাহমুদুল হক" },
  { period: "৬ষ্ঠ", time: "০১:৩০ – ০২:১৫", subject: "ধর্ম", teacher: "হাফেজ সাইফুল" },
];

const currentPeriod = "৩য়";

// ===== Results =====
const results = [
  { subject: "বাংলা", marks: 82, grade: "A+" },
  { subject: "English", marks: 76, grade: "A" },
  { subject: "গণিত", marks: 91, grade: "A+" },
  { subject: "বিজ্ঞান", marks: 85, grade: "A+" },
  { subject: "ICT", marks: 68, grade: "A-" },
];

// ===== Monthly Attendance =====
const monthlyAttendance = [
  { month: "জুলাই", percent: 88 },
  { month: "আগস্ট", percent: 92 },
  { month: "সেপ্টে", percent: 85 },
  { month: "অক্টো", percent: 96 },
  { month: "নভে", percent: 90 },
  { month: "ডিসে", percent: 94 },
];

// ===== Notices =====
const notices = [
  { title: "অর্ধবার্ষিক পরীক্ষা ১২ ডিসেম্বর থেকে শুরু", date: "১২ ডিসেম্বর" },
  { title: "বার্ষিক ক্রীড়া প্রতিযোগিতায় নাম জমা দিন", date: "১৫ ডিসেম্বর" },
  { title: "বিজয় দিবস উপলক্ষে স্কুল বন্ধ থাকবে", date: "১৬ ডিসেম্বর" },
];

// ===== Grade Style =====
const gradeStyle = {
  "A+": "bg-green-100 text-green-700",
  "A": "bg-blue-100 text-blue-700",
  "A-": "bg-amber-100 text-amber-700",
};

// ==========================================
// STUDENT DASHBOARD
// ==========================================

export default function StudentDashboard() {
  const { user } = useAuth();

  const [backend, setBackend] = useState("checking");
  const [profile, setProfile] = useState(null);
  const [att, setAtt] = useState(null);
  const [res, setRes] = useState(null);

    useEffect(() => {
      api.get("/student/results").then((r) => setRes(r.data.results)).catch(() => {});
    }, []);

    const latest = res?.[0]; // সবচেয়ে সাম্প্রতিক প্রকাশিত পরীক্ষা

  // ===== Dynamic Stats =====
  const stats = [
    {
      icon: "🗓️",
      label: "উপস্থিতি",
      value:
        att?.summary?.percent != null
          ? `${att.summary.percent}%`
          : "—",
      note: att?.summary?.total
        ? `${att.summary.total} দিনের মধ্যে ${att.summary.present} দিন`
        : "এখনো রেকর্ড নেই",
      color: "bg-green-50",
    },
    ...sampleStats,
  ];


  // ===== Laravel থেকে Student Profile আনা =====
  useEffect(() => {
    api
      .get("/student/dashboard")
      .then((res) => {
        setProfile(res.data.profile);
        setBackend("ok");
      })
      .catch((error) => {
        console.error("Dashboard API Error:", error);
        setBackend("error");
      });
  }, []);

  // ===== Laravel থেকে Attendance আনা =====
  useEffect(() => {
    api
      .get("/student/attendance")
      .then((res) => {
        setAtt(res.data);
      })
      .catch((error) => {
        console.error("Attendance API Error:", error);
      });
  }, []);

  return (
    <div className="space-y-6">

      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-orange-500 via-amber-500 to-yellow-500 p-6 md:p-8 text-white shadow-lg">

        <div className="absolute -right-10 -top-10 w-48 h-48 rounded-full bg-white/10" />

        <div className="absolute right-24 -bottom-16 w-40 h-40 rounded-full bg-white/10" />

        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4">

          <div>
            <p className="text-orange-100 text-sm">
              Student Portal
            </p>

            <h2 className="mt-1 text-2xl md:text-3xl font-bold">
              আসসালামু আলাইকুম, {user?.name} 👋
            </h2>

            <div className="mt-3 flex flex-wrap gap-2">

              {profile ? (
                <>
                  <span className="text-xs font-medium bg-white/20 px-3 py-1 rounded-full">
                    📘 {profile.class}
                  </span>

                  <span className="text-xs font-medium bg-white/20 px-3 py-1 rounded-full">
                    Section {profile.section}
                  </span>

                  <span className="text-xs font-medium bg-white/20 px-3 py-1 rounded-full">
                    Roll {profile.roll}
                  </span>
                </>
              ) : (
                <span className="text-xs font-medium bg-white/20 px-3 py-1 rounded-full">
                  Class এখনো নির্ধারিত নয়
                </span>
              )}

            </div>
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

      {/* Routine + Fee Status */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5">

        {/* Class Routine */}
        <div className="xl:col-span-2 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">

          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-800">
              আজকের Class Routine
            </h3>

            <span className="text-xs text-slate-400">
              {profile
                ? `${profile.class} – ${profile.section}`
                : ""}
            </span>
          </div>

          <div className="space-y-2">

            {routine.map((r) => {
              const isNow = r.period === currentPeriod;

              return (
                <div
                  key={r.period}
                  className={`flex items-center gap-4 p-3 rounded-xl border transition ${
                    isNow
                      ? "bg-orange-50 border-orange-300 shadow-sm"
                      : "bg-white border-slate-200"
                  }`}
                >

                  <div
                    className={`w-12 h-12 rounded-xl grid place-items-center text-sm font-bold ${
                      isNow
                        ? "bg-orange-500 text-white"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {r.period}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800">
                      {r.subject}
                    </p>

                    <p className="text-xs text-slate-500">
                      👩‍🏫 {r.teacher}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-slate-500">
                      {r.time}
                    </p>

                    {isNow && (
                      <span className="text-[11px] font-semibold text-orange-600">
                        ● এখন চলছে
                      </span>
                    )}
                  </div>

                </div>
              );
            })}

          </div>
        </div>

        {/* Fee Status + Notices */}
        <div className="space-y-5">

          {/* Fee Status */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">

            <h3 className="font-bold text-slate-800 mb-4">
              💳 Fee অবস্থা
            </h3>

            <div className="space-y-3 text-sm">

              <div className="flex justify-between">
                <span className="text-slate-500">
                  এই বছরের মোট
                </span>

                <span className="font-semibold text-slate-800">
                  ৳ 18,000
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-500">
                  পরিশোধিত
                </span>

                <span className="font-semibold text-green-600">
                  ৳ 16,500
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-500">
                  বকেয়া
                </span>

                <span className="font-semibold text-red-600">
                  ৳ 1,500
                </span>
              </div>

              <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-green-500"
                  style={{ width: "92%" }}
                />
              </div>

              <p className="text-xs text-slate-400">
                ৯২% পরিশোধিত · শেষ তারিখ ১০ ডিসেম্বর
              </p>

            </div>
          </div>

          {/* Notices */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">

            <h3 className="font-bold text-slate-800 mb-4">
              📢 Notice
            </h3>

            <ul className="space-y-3">

              {notices.map((n) => (
                <li
                  key={n.title}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-100"
                >
                  <p className="text-xs text-slate-400 mb-1">
                    {n.date}
                  </p>

                  <p className="text-sm font-medium text-slate-700">
                    {n.title}
                  </p>
                </li>
              ))}

            </ul>
          </div>

        </div>
      </section>

      {/* Results + Monthly Attendance */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-5">

        {/* Results */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">

          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-800">
              🏆 সাম্প্রতিক ফলাফল
            </h3>

            <span className="text-xs text-slate-400">
              প্রথম সাময়িক পরীক্ষা
            </span>
          </div>

          <table className="w-full text-sm">

            <thead>
              <tr className="text-left text-slate-500 border-b border-slate-100">
                <th className="pb-3 font-medium">
                  বিষয়
                </th>

                <th className="pb-3 font-medium">
                  নম্বর
                </th>

                <th className="pb-3 font-medium text-right">
                  Grade
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {results.map((r) => (
                <tr key={r.subject}>

                  <td className="py-3 font-medium text-slate-800">
                    {r.subject}
                  </td>

                  <td className="py-3">
                    <div className="flex items-center gap-2">

                      <div className="w-24 h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-orange-400"
                          style={{ width: `${r.marks}%` }}
                        />
                      </div>

                      <span className="text-slate-600">
                        {r.marks}
                      </span>

                    </div>
                  </td>

                  <td className="py-3 text-right">
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                        gradeStyle[r.grade]
                      }`}
                    >
                      {r.grade}
                    </span>
                  </td>

                </tr>
              ))}

            </tbody>
          </table>
        </div>

        {/* Monthly Attendance Chart */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">

          <h3 className="font-bold text-slate-800 mb-6">
            🗓️ মাসভিত্তিক উপস্থিতি
          </h3>

          <div className="flex items-end justify-between gap-3 h-48">

            {monthlyAttendance.map((m) => (
              <div
                key={m.month}
                className="flex-1 flex flex-col items-center justify-end h-full gap-2"
              >

                <span className="text-xs font-semibold text-slate-600">
                  {m.percent}%
                </span>

                <div
                  className={`w-full rounded-t-lg ${
                    m.percent >= 90
                      ? "bg-orange-500"
                      : "bg-orange-300"
                  }`}
                  style={{ height: `${m.percent}%` }}
                />

                <span className="text-xs text-slate-500">
                  {m.month}
                </span>

              </div>
            ))}

          </div>

          <p className="mt-4 text-xs text-slate-400">
            গাঢ় রং = ৯০% বা তার বেশি উপস্থিতি
          </p>

        </div>

      </section>

    </div>
  );
}
