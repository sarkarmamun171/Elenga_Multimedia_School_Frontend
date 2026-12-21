import { useEffect, useState } from "react";
import api from "../../api/axios";

const statusLabel = {
  present: { text: "উপস্থিত", cls: "bg-green-100 text-green-700" },
  absent: { text: "অনুপস্থিত", cls: "bg-red-100 text-red-700" },
  late: { text: "দেরি", cls: "bg-amber-100 text-amber-700" },
  leave: { text: "ছুটি", cls: "bg-blue-100 text-blue-700" },
};

export default function StudentAttendance() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/student/attendance")
      .then((res) => setData(res.data))
      .catch(() => setError("তথ্য আনা যায়নি।"));
  }, []);

  if (error) return <div className="p-6 rounded-2xl bg-red-50 text-red-600">{error}</div>;
  if (!data) return <div className="p-6 text-slate-500">লোড হচ্ছে...</div>;

  const s = data.summary;
  if (!s || s.total === 0) {
    return <div className="p-10 bg-white rounded-2xl border border-slate-200 text-center text-slate-400">এখনো কোনো উপস্থিতির রেকর্ড নেই</div>;
  }

  const cards = [
    { label: "উপস্থিতির হার", value: `${s.percent}%`, cls: "bg-orange-50 text-orange-700" },
    { label: "উপস্থিত", value: s.present, cls: "bg-green-50 text-green-700" },
    { label: "অনুপস্থিত", value: s.absent, cls: "bg-red-50 text-red-700" },
    { label: "দেরি", value: s.late, cls: "bg-amber-50 text-amber-700" },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">আমার উপস্থিতি</h2>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div key={c.label} className={`rounded-2xl p-5 ${c.cls}`}>
            <p className="text-sm">{c.label}</p>
            <p className="text-3xl font-bold mt-1">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl p-6 border border-slate-200">
          <h3 className="font-bold text-slate-800 mb-5">মাসভিত্তিক হার</h3>
          <div className="flex items-end justify-between gap-3 h-44">
            {data.months.map((m) => (
              <div key={m.month} className="flex-1 flex flex-col items-center justify-end h-full gap-2">
                <span className="text-xs font-semibold text-slate-600">{m.percent}%</span>
                <div className={`w-full rounded-t-lg ${m.percent >= 90 ? "bg-orange-500" : "bg-orange-300"}`} style={{ height: `${m.percent}%` }} />
                <span className="text-xs text-slate-500">{m.month.slice(5)}/{m.month.slice(2, 4)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200">
          <h3 className="font-bold text-slate-800 mb-4">সাম্প্রতিক ১০ দিন</h3>
          <ul className="divide-y divide-slate-100">
            {data.recent.map((r) => (
              <li key={r.date} className="flex items-center justify-between py-2.5 text-sm">
                <span className="text-slate-600">{r.date}</span>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusLabel[r.status].cls}`}>
                  {statusLabel[r.status].text}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}