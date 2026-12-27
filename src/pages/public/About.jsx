import { useOutletContext } from "react-router-dom";
import { SectionTitle } from "../../components/public/parts";

export default function About() {
  const { info } = useOutletContext();
  const s = info?.school;

  return (
    <div className="max-w-4xl mx-auto px-4 py-14">
      <SectionTitle eyebrow="ℹ️ পরিচিতি" title={s?.name || "আমাদের সম্পর্কে"} subtitle={s?.tagline} />

      <div className="bg-white rounded-3xl p-8 border border-slate-200 space-y-6">
        {s?.about_text ? (
          <p className="text-slate-600 leading-relaxed whitespace-pre-line">{s.about_text}</p>
        ) : (
          <p className="text-slate-400">স্কুলের পরিচিতি শীঘ্রই যোগ করা হবে।</p>
        )}

        <div className="grid sm:grid-cols-3 gap-4 pt-2">
          {s?.established_year && (
            <div className="rounded-2xl bg-indigo-50 p-4 text-center">
              <p className="text-2xl font-bold text-indigo-700">{s.established_year}</p>
              <p className="text-sm text-slate-500">প্রতিষ্ঠিত</p>
            </div>
          )}
          {info?.stats && (
            <>
              <div className="rounded-2xl bg-teal-50 p-4 text-center">
                <p className="text-2xl font-bold text-teal-700">{info.stats.students}</p>
                <p className="text-sm text-slate-500">শিক্ষার্থী</p>
              </div>
              <div className="rounded-2xl bg-orange-50 p-4 text-center">
                <p className="text-2xl font-bold text-orange-700">{info.stats.teachers}</p>
                <p className="text-sm text-slate-500">শিক্ষক</p>
              </div>
            </>
          )}
        </div>
      </div>

      {s?.principal_message && (
        <div className="mt-8 bg-white rounded-3xl p-8 border border-slate-200">
          <p className="text-sm font-semibold text-indigo-600">✍️ অধ্যক্ষের বাণী</p>
          <p className="mt-4 text-slate-600 leading-relaxed whitespace-pre-line">{s.principal_message}</p>
          {s.principal_name && <p className="mt-5 font-semibold text-slate-800">— {s.principal_name}</p>}
        </div>
      )}
    </div>
  );
}