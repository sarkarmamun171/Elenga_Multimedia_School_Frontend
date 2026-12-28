import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import api from "../../api/axios";
import { EmptyBox, NoticeSlip, SectionTitle, TeacherRow, bn } from "../../components/public/parts";

const tilts = [-1.2, 0.9, -0.6];

export default function Home() {
  const { info } = useOutletContext();
  const school = info?.school;
  const stats = info?.stats;
  const name = school?.name || "Elenga Multimedia School";

  const [notices, setNotices] = useState(null);
  const [teachers, setTeachers] = useState(null);

  useEffect(() => {
    api.get("/public/notices", { params: { limit: 3 } })
      .then((r) => setNotices(r.data.notices)).catch(() => setNotices([]));
    api.get("/public/teachers")
      .then((r) => setTeachers(r.data.teachers)).catch(() => setTeachers([]));
  }, []);

  const ledger = [
    { label: "শিক্ষার্থী", value: bn(stats?.students) },
    { label: "শিক্ষক", value: bn(stats?.teachers) },
    { label: "শ্রেণি", value: bn(stats?.classes) },
    { label: "প্রতিষ্ঠার বছর", value: bn(school?.established_year) },
  ];

  return (
    <>
      {/* ===== Hero: বাঁয়ে পরিচয়, ডানে সত্যিকারের নোটিশ বোর্ড ===== */}
      <section className="hero-khata">
        <div className="max-w-6xl mx-auto px-4 pt-14 pb-16 md:pt-20 md:pb-24 grid gap-14 lg:grid-cols-[1.15fr_1fr] lg:items-center">
          <div className="lg:pl-6">
            <h1 className="font-display font-extrabold text-[clamp(2.3rem,5.5vw,4.25rem)] leading-[1.15] tracking-tight">
              {name}
            </h1>
            <p className="mt-5 text-lg md:text-xl text-[var(--muted)] max-w-[34rem]">
              {school?.tagline || "জ্ঞান, নৈতিকতা ও আধুনিক শিক্ষার এক অনন্য মিলনস্থল"}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/admission" className="btn btn-solid">অনলাইনে ভর্তির আবেদন</Link>
              <Link to="/login" className="btn btn-line">পোর্টালে ঢুকুন</Link>
            </div>

            <dl className="ledger mt-12 max-w-xl">
              {ledger.map((l) => (
                <div key={l.label}>
                  <dt>{l.label}</dt>
                  <dd>{l.value}</dd>
                </div>
              ))}
            </dl>
            {info?.session && (
              <p className="mt-3 text-sm text-[var(--muted)]">চলতি শিক্ষাবর্ষ {info.session}</p>
            )}
          </div>

          <aside aria-label="সাম্প্রতিক নোটিশ" className="w-full max-w-md lg:max-w-none mx-auto">
            <div className="board">
              <p className="font-display font-bold text-xl text-[var(--chalk)] mb-6">নোটিশ বোর্ড</p>
              <div className="space-y-6">
                {notices === null ? (
                  <p className="text-sm py-6 text-center">লোড হচ্ছে...</p>
                ) : notices.length === 0 ? (
                  <div className="slip" style={{ "--tilt": "-0.8deg" }}>
                    <span className="pin" aria-hidden="true" />
                    <p className="font-display font-bold">এখনো কোনো নোটিশ নেই</p>
                    <p className="mt-1 text-sm text-[var(--muted)]">নতুন নোটিশ এলে এখানে সবার আগে দেখা যাবে।</p>
                  </div>
                ) : (
                  notices.map((n, i) => <NoticeSlip key={n.id} notice={n} tilt={tilts[i % tilts.length]} />)
                )}
              </div>
            </div>
            <Link to="/notices" className="inline-block mt-4 font-medium underline underline-offset-4 decoration-[var(--red)] hover:text-[var(--red)]">
              সব নোটিশ দেখুন
            </Link>
          </aside>
        </div>
      </section>

      {/* ===== অধ্যক্ষের বাণী ===== */}
      {school?.principal_message && (
        <section className="border-t border-[var(--line)]">
          <div className="max-w-6xl mx-auto px-4 py-16 md:py-24 grid gap-8 md:grid-cols-[14rem_1fr]">
            <div>
              <span className="mono font-display">{(school.principal_name || "অ").trim().charAt(0)}</span>
              {school.principal_name && <p className="mt-4 font-display font-bold text-lg leading-snug">{school.principal_name}</p>}
              <p className="text-sm text-[var(--muted)]">অধ্যক্ষ</p>
            </div>
            <blockquote className="font-display text-[1.2rem] md:text-[1.3rem] leading-[1.95] max-w-[40rem] whitespace-pre-line">
              {school.principal_message}
            </blockquote>
          </div>
        </section>
      )}

      {/* ===== শিক্ষক ===== */}
      <section className="border-t border-[var(--line)]">
        <div className="max-w-6xl mx-auto px-4 py-16 md:py-24">
          <SectionTitle title="আমাদের শিক্ষকমণ্ডলী" />
          {teachers === null ? (
            <p className="text-[var(--muted)]">লোড হচ্ছে...</p>
          ) : teachers.length === 0 ? (
            <EmptyBox text="শিক্ষকদের তথ্য শীঘ্রই যোগ হবে" />
          ) : (
            <div className="max-w-4xl border-t-2 border-[var(--ink)]">
              {teachers.slice(0, 6).map((t) => <TeacherRow key={t.id} teacher={t} />)}
            </div>
          )}
          {teachers?.length > 6 && (
            <Link to="/teachers" className="inline-block mt-6 font-medium underline underline-offset-4 decoration-[var(--red)] hover:text-[var(--red)]">
              সব শিক্ষকের তালিকা
            </Link>
          )}
        </div>
      </section>

      {/* ===== যোগাযোগের আহ্বান ===== */}
      <section className="cta-band">
        <div className="max-w-6xl mx-auto px-4 py-14 grid gap-8 md:grid-cols-[1.4fr_1fr] md:items-center">
          <div>
            <h2 className="font-display font-bold text-2xl md:text-3xl leading-snug">
              ঘরে বসে ভর্তির আবেদন করুন, অথবা সরাসরি স্কুল অফিসে আসুন
            </h2>
            <div className="mt-4 space-y-1 text-[#c4d0ca]">
              {school?.address && <p>{school.address}</p>}
              {school?.phone && <p>ফোন {school.phone}</p>}
            </div>
          </div>
          <div className="flex flex-wrap gap-3 md:justify-end">
            <Link to="/admission" className="btn btn-chalk">ভর্তির আবেদন করুন</Link>
            <Link to="/contact" className="btn btn-line-light">যোগাযোগের তথ্য</Link>
          </div>
        </div>
      </section>
    </>
  );
}
