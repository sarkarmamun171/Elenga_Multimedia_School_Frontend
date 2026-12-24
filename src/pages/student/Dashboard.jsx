import { useEffect, useState } from "react";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import StatCard from "../../components/StatCard";
import { taka } from "../../utils/format";

// ===== এখনো নমুনা (মডিউল ১১-১২-এ আসল হবে) =====
const routine = [
  { period: "১ম", time: "০৯:০০ – ০৯:৪৫", subject: "বাংলা", teacher: "রহিমা খাতুন" },
  { period: "২য়", time: "০৯:৪৫ – ১০:৩০", subject: "English", teacher: "Kamrul Hasan" },
  { period: "৩য়", time: "১০:৩০ – ১১:১৫", subject: "গণিত", teacher: "আব্দুল করিম" },
  { period: "৪র্থ", time: "১১:৩০ – ১২:১৫", subject: "বিজ্ঞান", teacher: "নাসরিন সুলতানা" },
  { period: "৫ম", time: "১২:১৫ – ০১:০০", subject: "ICT", teacher: "মাহমুদুল হক" },
  { period: "৬ষ্ঠ", time: "০১:৩০ – ০২:১৫", subject: "ধর্ম", teacher: "হাফেজ সাইফুল" },
];
const currentPeriod = "৩য়";

const notices = [
  { title: "অর্ধবার্ষিক পরীক্ষা শীঘ্রই শুরু", date: "নমুনা" },
  { title: "বার্ষিক ক্রীড়া প্রতিযোগিতায় নাম জমা দিন", date: "নমুনা" },
  { title: "বিজয় দিবস উপলক্ষে স্কুল বন্ধ থাকবে", date: "নমুনা" },
];
// ==============================================

const gradeStyle = {
  "A+": "bg-green-100 text-green-700",
  "A": "bg-blue-100 text-blue-700",
  "A-": "bg-cyan-100 text-cyan-700",
  "B": "bg-amber-100 text-amber-700",
  "C": "bg-orange-100 text-orange-700",
  "D": "bg-orange-100 text-orange-800",
  "F": "bg-red-100 text-red-700",
};

export default function StudentDashboard() {
  const { user } = useAuth();
  const [backend, setBackend] = useState("checking");
  const [profile, setProfile] = useState(null);
  const [att, setAtt] = useState(null);
  const [res, setRes] = useState(null);
  const [fees, setFees] = useState(null);

  useEffect(() => {
    api.get("/student/dashboard")
      .then((r) => { setProfile(r.data.profile); setBackend("ok"); })
      .catch(() => setBackend("error"));
    api.get("/student/attendance").then((r) => setAtt(r.data)).catch(() => {});
    api.get("/student/results").then((r) => setRes(r.data.results)).catch(() => {});
    api.get("/student/fees").then((r) => setFees(r.data)).catch(() => {});
  }, []);

  const latest = res?.[0];                              // সর্বশেষ প্রকাশিত পরীক্ষা
  const nextDue = fees?.invoices?.find((i) => i.due > 0);
  const feeSummary = fees?.summary;
  const feePercent = feeSummary && feeSummary.billed > 0 ? Math.round((feeSummary.paid / feeSummary.billed) * 100) : 0;

  const stats = [
    {
      icon: "🗓️", label: "উপস্থিতি",
      value: att?.summary?.percent != null ? `${att.summary.percent}%` : "—",
      note: att?.summary?.total ? `${att.summary.total} দিনের মধ্যে ${att.summary.present} দিন` : "এখনো রেকর্ড নেই",
      color: "bg-green-50",
    },
    {
      icon: "🏆", label: "শেষ ফলাফল",
      value: latest?.complete ? `GPA ${latest.gpa.toFixed(2)}` : "—",
      note: latest ? latest.exam : "এখনো ফল প্রকাশিত হয়নি",
      color: "bg-orange-50",
    },
    { icon: "📚", label: "আজকের ক্লাস", value: "6", note: "নমুনা তথ্য", color: "bg-blue-50" },
    {
      icon: "💳", label: "বকেয়া Fees",
      value: feeSummary ? taka(feeSummary.due) : "—",
      note: nextDue ? `${nextDue.title} · শেষ তারিখ ${nextDue.due_date}` : feeSummary ? "কোনো বকেয়া নেই" : "এখনো বিল নেই",
      color: "bg-red-50",
    },
  ];

  const months = att?.months || [];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-orange-500 via-amber-500 to-yellow-500 p-6 md:p-8 text-white shadow-lg">
        <div className="absolute -right-10 -top-10 w-48 h-48 rounded-full bg-white/10" />
        <div className="absolute right-24 -bottom-16 w-40 h-40 rounded-full bg-white/10" />
        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-orange-100 text-sm">Student Portal</p>
            <h2 className="mt-1 text-2xl md:text-3xl font-bold">আসসালামু আলাইকুম, {user?.name} 👋</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {profile ? (
                <>
                  <span className="text-xs font-medium bg-white/20 px-3 py-1 rounded-full">📘 {profile.class}</span>
                  <span className="text-xs font-medium bg-white/20 px-3 py-1 rounded-full">Section {profile.section}</span>
                  <span className="text-xs font-medium bg-white/20 px-3 py-1 rounded-full">Roll {profile.roll}</span>
                </>
              ) : (
                <span className="text-xs font-medium bg-white/20 px-3 py-1 rounded-full">Class এখনো নির্ধারিত নয়</span>
              )}
            </div>
          </div>
          <span className={`self-start md:self-center text-xs font-medium px-3 py-1.5 rounded-full ${
            backend === "ok" ? "bg-white/20" : backend === "error" ? "bg-red-500/80" : "bg-white/10"}`}>
            {backend === "ok" ? "🟢 Backend সংযুক্ত" : backend === "error" ? "🔴 Backend সমস্যা" : "⏳ যাচাই হচ্ছে..."}
          </span>
        </div>
      </section>

      {/* Stat Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {stats.map((s) => <StatCard key={s.label} {...s} />)}
      </section>

      {/* Routine + Fee + Notice */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-800">আজকের Class Routine <span className="text-xs font-normal text-slate-400">(নমুনা)</span></h3>
            <span className="text-xs text-slate-400">{profile ? `${profile.class} – ${profile.section}` : ""}</span>
          </div>
          <div className="space-y-2">
            {routine.map((r) => {
              const isNow = r.period === currentPeriod;
              return (
                <div key={r.period}
                  className={`flex items-center gap-4 p-3 rounded-xl border transition ${isNow ? "bg-orange-50 border-orange-300 shadow-sm" : "bg-white border-slate-200"}`}>
                  <div className={`w-12 h-12 rounded-xl grid place-items-center text-sm font-bold ${isNow ? "bg-orange-500 text-white" : "bg-slate-100 text-slate-600"}`}>
                    {r.period}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800">{r.subject}</p>
                    <p className="text-xs text-slate-500">👩‍🏫 {r.teacher}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">{r.time}</p>
                    {isNow && <span className="text-[11px] font-semibold text-orange-600">● এখন চলছে</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-5">
          {/* Fee Status (আসল) */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
            <h3 className="font-bold text-slate-800 mb-4">💳 Fee অবস্থা</h3>
            {feeSummary && fees.invoices.length > 0 ? (
              <div className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-slate-500">মোট বিল</span><span className="font-semibold text-slate-800">{taka(feeSummary.billed)}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">পরিশোধিত</span><span className="font-semibold text-green-600">{taka(feeSummary.paid)}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">বকেয়া</span><span className="font-semibold text-red-600">{taka(feeSummary.due)}</span></div>
                <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full rounded-full bg-green-500" style={{ width: `${feePercent}%` }} />
                </div>
                <p className="text-xs text-slate-400">{feePercent}% পরিশোধিত</p>
              </div>
            ) : (
              <p className="text-sm text-slate-400">এখনো কোনো বিল তৈরি হয়নি</p>
            )}
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
            <h3 className="font-bold text-slate-800 mb-4">📢 Notice <span className="text-xs font-normal text-slate-400">(নমুনা)</span></h3>
            <ul className="space-y-3">
              {notices.map((n) => (
                <li key={n.title} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-sm font-medium text-slate-700">{n.title}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Results + Attendance (আসল) */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-800">🏆 সাম্প্রতিক ফলাফল</h3>
            <span className="text-xs text-slate-400">{latest ? latest.exam : ""}</span>
          </div>
          {!latest ? (
            <p className="text-sm text-slate-400 py-6 text-center">এখনো কোনো ফল প্রকাশিত হয়নি</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500 border-b border-slate-100">
                  <th className="pb-3 font-medium">বিষয়</th>
                  <th className="pb-3 font-medium">নম্বর</th>
                  <th className="pb-3 font-medium text-right">Grade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {latest.subjects.map((r) => (
                  <tr key={r.subject}>
                    <td className="py-3 font-medium text-slate-800">{r.subject}</td>
                    <td className="py-3">
                      {r.absent ? "অনুপস্থিত" : (
                        <div className="flex items-center gap-2">
                          <div className="w-24 h-2 rounded-full bg-slate-100 overflow-hidden">
                            <div className="h-full rounded-full bg-orange-400" style={{ width: `${((r.marks ?? 0) / latest.full_marks) * 100}%` }} />
                          </div>
                          <span className="text-slate-600">{r.marks ?? "—"}</span>
                        </div>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      {r.grade ? <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${gradeStyle[r.grade] || ""}`}>{r.grade}</span> : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-6">🗓️ মাসভিত্তিক উপস্থিতি</h3>
          {months.length === 0 ? (
            <p className="text-sm text-slate-400 py-6 text-center">এখনো উপস্থিতির রেকর্ড নেই</p>
          ) : (
            <>
              <div className="flex items-end justify-between gap-3 h-48">
                {months.map((m) => (
                  <div key={m.month} className="flex-1 flex flex-col items-center justify-end h-full gap-2">
                    <span className="text-xs font-semibold text-slate-600">{m.percent}%</span>
                    <div className={`w-full rounded-t-lg ${m.percent >= 90 ? "bg-orange-500" : "bg-orange-300"}`} style={{ height: `${m.percent}%` }} />
                    <span className="text-xs text-slate-500">{m.month.slice(5)}/{m.month.slice(2, 4)}</span>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs text-slate-400">গাঢ় রং = ৯০% বা তার বেশি উপস্থিতি</p>
            </>
          )}
        </div>
      </section>
    </div>
  );
}