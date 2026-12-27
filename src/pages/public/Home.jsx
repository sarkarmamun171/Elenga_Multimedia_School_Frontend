import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import api from "../../api/axios";
import { EmptyBox, NoticeCard, SectionTitle, TeacherCard } from "../../components/public/parts";

export default function Home() {
  const { info } = useOutletContext();
  const school = info?.school;
  const stats = info?.stats;

  const [notices, setNotices] = useState(null);
  const [teachers, setTeachers] = useState(null);

  useEffect(() => {
    api.get("/public/notices", { params: { limit: 4 } })
      .then((r) => setNotices(r.data.notices)).catch(() => setNotices([]));
    api.get("/public/teachers")
      .then((r) => setTeachers(r.data.teachers)).catch(() => setTeachers([]));
  }, []);

  const cards = [
    { icon: "🎓", label: "শিক্ষার্থী", value: stats?.students },
    { icon: "👩‍🏫", label: "শিক্ষক", value: stats?.teachers },
    { icon: "📘", label: "শ্রেণি", value: stats?.classes },
    { icon: "🏛️", label: "প্রতিষ্ঠাকাল", value: school?.established_year },
  ];

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-700 via-blue-700 to-cyan-600 text-white">
        <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-white/10" />
        <div className="absolute -left-20 -bottom-24 w-80 h-80 rounded-full bg-white/10" />
        <div className="relative max-w-6xl mx-auto px-4 py-20 md:py-28 text-center">
          {info?.session && (
            <span className="inline-block text-xs font-medium bg-white/20 px-4 py-1.5 rounded-full mb-5">
              📅 শিক্ষাবর্ষ {info.session}
            </span>
          )}
          <h1 className="text-3xl md:text-5xl font-bold leading-tight">
            {school?.name || "Elenga Multimedia School"}
          </h1>
          <p className="mt-5 text-lg md:text-xl text-blue-100 max-w-2xl mx-auto">
            {school?.tagline || "জ্ঞান, নৈতিকতা ও আধুনিক শিক্ষার এক অনন্য মিলনস্থল"}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/login" className="px-6 py-3 rounded-xl bg-white text-indigo-700 font-semibold hover:bg-blue-50">
              🔑 পোর্টালে প্রবেশ
            </Link>
            <Link to="/about" className="px-6 py-3 rounded-xl border border-white/40 font-semibold hover:bg-white/10">
              আমাদের সম্পর্কে
            </Link>
          </div>
        </div>
      </section>

      {/* পরিসংখ্যান */}
      <section className="max-w-6xl mx-auto px-4 -mt-10 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {cards.map((c) => (
            <div key={c.label} className="bg-white rounded-2xl p-5 shadow-md border border-slate-100 text-center">
              <div className="text-3xl">{c.icon}</div>
              <p className="mt-2 text-2xl font-bold text-slate-800">{c.value ?? "—"}</p>
              <p className="text-sm text-slate-500">{c.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* অধ্যক্ষের বাণী */}
      {school?.principal_message && (
        <section className="max-w-4xl mx-auto px-4 pt-20">
          <div className="bg-white rounded-3xl p-8 md:p-10 border border-slate-200 shadow-sm">
            <p className="text-sm font-semibold text-indigo-600">✍️ অধ্যক্ষের বাণী</p>
            <p className="mt-4 text-slate-600 leading-relaxed whitespace-pre-line">{school.principal_message}</p>
            {school.principal_name && (
              <p className="mt-6 font-semibold text-slate-800">— {school.principal_name}</p>
            )}
          </div>
        </section>
      )}

      {/* নোটিশ */}
      <section className="max-w-4xl mx-auto px-4 pt-20">
        <SectionTitle eyebrow="📢 নোটিশ বোর্ড" title="সাম্প্রতিক নোটিশ" />
        {notices === null ? (
          <p className="text-center text-slate-400">লোড হচ্ছে...</p>
        ) : notices.length === 0 ? (
          <EmptyBox text="এখন কোনো নোটিশ নেই" />
        ) : (
          <div className="space-y-3">{notices.map((n) => <NoticeCard key={n.id} notice={n} />)}</div>
        )}
        <div className="text-center mt-6">
          <Link to="/notices" className="text-sm font-medium text-indigo-600 hover:underline">সব নোটিশ দেখুন →</Link>
        </div>
      </section>

      {/* শিক্ষক */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <SectionTitle eyebrow="👩‍🏫 আমাদের শিক্ষক" title="অভিজ্ঞ ও নিবেদিত শিক্ষকমণ্ডলী" />
        {teachers === null ? (
          <p className="text-center text-slate-400">লোড হচ্ছে...</p>
        ) : teachers.length === 0 ? (
          <EmptyBox text="শিক্ষকদের তথ্য শীঘ্রই যোগ হবে" />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {teachers.slice(0, 4).map((t) => <TeacherCard key={t.id} teacher={t} />)}
          </div>
        )}
        {teachers?.length > 4 && (
          <div className="text-center mt-6">
            <Link to="/teachers" className="text-sm font-medium text-indigo-600 hover:underline">সব শিক্ষক দেখুন →</Link>
          </div>
        )}
      </section>
    </>
  );
}