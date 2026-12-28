import { useState } from "react";
import { Link } from "react-router-dom";

// ১২৩ -> ১২৩ (বাংলা অঙ্ক), খালি হলে "—"
export const bn = (n) =>
  n === null || n === undefined || n === ""
    ? "—"
    : Number(n).toLocaleString("bn-BD", { useGrouping: false });

// "2026-12-25" -> { day: "২৫", month: "ডিসেম্বর" }
export function dateParts(str) {
  const d = new Date(`${str}T00:00:00`);
  if (Number.isNaN(d.getTime())) return { day: "", month: "" };
  return {
    day: d.toLocaleDateString("bn-BD", { day: "numeric" }),
    month: d.toLocaleDateString("bn-BD", { month: "long" }),
  };
}

const initial = (name = "") => name.trim().charAt(0).toUpperCase() || "?";

export function Seal({ name }) {
  return <span className="seal font-display" aria-hidden="true">{initial(name)}</span>;
}

// eyebrow আগের পাতাগুলো পাঠায়, কিন্তু নতুন নকশায় আলাদা ছোট লেবেল নেই
export function SectionTitle({ title, subtitle }) {
  return (
    <div className="mb-8 max-w-2xl">
      <h2 className="font-display font-bold text-2xl md:text-3xl leading-snug">{title}</h2>
      <span className="block mt-3 h-[3px] w-14 bg-[var(--red)]" />
      {subtitle && <p className="mt-4 text-[var(--muted)]">{subtitle}</p>}
    </div>
  );
}

// শিক্ষক পাতার কার্ড
export function TeacherCard({ teacher }) {
  return (
    <div className="flex items-center gap-4 p-4 bg-[var(--slip)] border border-[var(--line)] rounded-md">
      <span className="mono font-display">{initial(teacher.name)}</span>
      <div className="min-w-0">
        <p className="font-display font-semibold leading-snug">{teacher.name}</p>
        {teacher.designation && <p className="text-sm text-[var(--red)] font-medium">{teacher.designation}</p>}
        {teacher.qualification && <p className="text-sm text-[var(--muted)]">{teacher.qualification}</p>}
      </div>
    </div>
  );
}

// Home-এর শিক্ষক তালিকার এক সারি
export function TeacherRow({ teacher }) {
  return (
    <div className="grid gap-x-6 gap-y-0.5 py-4 border-b border-[var(--line)] sm:grid-cols-[1.2fr_1fr_1.3fr] sm:items-baseline">
      <p className="font-display font-semibold text-lg">{teacher.name}</p>
      <p className="text-[var(--red)] font-medium">{teacher.designation}</p>
      <p className="text-sm text-[var(--muted)]">{teacher.qualification}</p>
    </div>
  );
}

// Home-এর বোর্ডে পিন করা নোটিশ-কাগজ
export function NoticeSlip({ notice, tilt = 0 }) {
  const { day, month } = dateParts(notice.created_at);
  return (
    <Link to="/notices" className={`slip ${notice.is_pinned ? "slip--pinned" : ""}`} style={{ "--tilt": `${tilt}deg` }}>
      <span className="pin" aria-hidden="true" />
      <p className="font-display font-bold leading-snug">{notice.title}</p>
      <p className="mt-1 text-sm text-[var(--muted)] clamp-2 whitespace-pre-line">{notice.body}</p>
      <p className="mt-2 text-xs text-[var(--muted)]">{day} {month}</p>
    </Link>
  );
}

// নোটিশ পাতার তালিকা: চাপলে পুরোটা খোলে
export function NoticeCard({ notice }) {
  const [open, setOpen] = useState(false);
  const { day, month } = dateParts(notice.created_at);

  return (
    <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}
      className={`notice-row w-full text-left ${notice.is_pinned ? "notice-row--pinned" : ""}`}>
      <span className="notice-date font-display">
        <b>{day}</b>
        <small>{month}</small>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display font-bold leading-snug">{notice.is_pinned && "📌 "}{notice.title}</span>
        <span className={`block mt-1 text-[var(--muted)] whitespace-pre-line ${open ? "" : "clamp-2"}`}>{notice.body}</span>
        <span className="block mt-2 text-sm font-medium text-[var(--red)]">{open ? "সংক্ষেপ করুন" : "পুরোটা পড়ুন"}</span>
      </span>
    </button>
  );
}

export function EmptyBox({ text }) {
  return (
    <div className="p-10 text-center text-[var(--muted)] bg-[var(--slip)] border border-dashed border-[var(--line)] rounded-md">
      {text}
    </div>
  );
}
