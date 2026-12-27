import { useState } from "react";

const colors = [
  "bg-indigo-100 text-indigo-700",
  "bg-teal-100 text-teal-700",
  "bg-orange-100 text-orange-700",
  "bg-pink-100 text-pink-700",
  "bg-cyan-100 text-cyan-700",
  "bg-amber-100 text-amber-700",
];

// নামের প্রথম অক্ষর
const initial = (name = "") => name.trim().charAt(0).toUpperCase() || "?";

export function SectionTitle({ eyebrow, title, subtitle }) {
  return (
    <div className="text-center max-w-2xl mx-auto mb-10">
      {eyebrow && <p className="text-sm font-semibold text-indigo-600 mb-2">{eyebrow}</p>}
      <h2 className="text-2xl md:text-3xl font-bold text-slate-800">{title}</h2>
      {subtitle && <p className="mt-3 text-slate-500">{subtitle}</p>}
    </div>
  );
}

export function TeacherCard({ teacher }) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200 text-center hover:shadow-md transition">
      <div className={`w-20 h-20 mx-auto rounded-full grid place-items-center text-3xl font-bold ${colors[teacher.id % colors.length]}`}>
        {initial(teacher.name)}
      </div>
      <h3 className="mt-4 font-semibold text-slate-800">{teacher.name}</h3>
      {teacher.designation && <p className="text-sm text-indigo-600 mt-1">{teacher.designation}</p>}
      {teacher.qualification && <p className="text-xs text-slate-500 mt-1">{teacher.qualification}</p>}
    </div>
  );
}

// ক্লিক করলে পুরো নোটিশ খোলে/বন্ধ হয়
export function NoticeCard({ notice, startOpen = false }) {
  const [open, setOpen] = useState(startOpen);

  return (
    <button onClick={() => setOpen(!open)}
      className={`w-full text-left rounded-2xl p-5 border transition hover:shadow-sm ${
        notice.is_pinned ? "bg-amber-50/60 border-amber-300" : "bg-white border-slate-200"}`}>
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-semibold text-slate-800">{notice.is_pinned && "📌 "}{notice.title}</h3>
        <span className="text-xs text-slate-400 whitespace-nowrap">{notice.created_at}</span>
      </div>
      <p className={`mt-2 text-sm text-slate-600 whitespace-pre-line ${open ? "" : "line-clamp-2"}`}>{notice.body}</p>
      <p className="mt-2 text-xs text-indigo-600">{open ? "সংক্ষেপ করুন ▲" : "পুরোটা পড়ুন ▼"}</p>
    </button>
  );
}

export function EmptyBox({ text }) {
  return <div className="p-10 bg-white rounded-2xl border border-slate-200 text-center text-slate-400">{text}</div>;
}