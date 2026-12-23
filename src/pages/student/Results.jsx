import { useEffect, useState } from "react";
import api from "../../api/axios";

const gradeStyle = {
  "A+": "bg-green-100 text-green-700",
  "A": "bg-blue-100 text-blue-700",
  "A-": "bg-cyan-100 text-cyan-700",
  "B": "bg-amber-100 text-amber-700",
  "C": "bg-orange-100 text-orange-700",
  "D": "bg-orange-100 text-orange-800",
  "F": "bg-red-100 text-red-700",
};

export default function StudentResults() {
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/student/results").then((r) => setResults(r.data.results)).catch(() => setError("ফল আনা যায়নি।"));
  }, []);

  if (error) return <div className="p-6 rounded-2xl bg-red-50 text-red-600">{error}</div>;
  if (!results) return <div className="p-6 text-slate-500">লোড হচ্ছে...</div>;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">আমার ফলাফল</h2>

      {results.length === 0 && (
        <div className="p-10 bg-white rounded-2xl border border-slate-200 text-center text-slate-400">
          এখনো কোনো ফল প্রকাশিত হয়নি
        </div>
      )}

      {results.map((r) => (
        <div key={r.exam} className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-5 flex flex-wrap items-center justify-between gap-3 bg-orange-50 border-b border-orange-100">
            <div>
              <h3 className="font-bold text-slate-800">{r.exam}</h3>
              <p className="text-xs text-slate-500">পূর্ণমান প্রতি বিষয়ে {r.full_marks}</p>
            </div>
            {r.complete ? (
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-xs text-slate-500">GPA</p>
                  <p className="text-2xl font-bold text-orange-600">{r.gpa.toFixed(2)}</p>
                </div>
                <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${r.passed ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                  {r.passed ? "উত্তীর্ণ" : "অকৃতকার্য"}
                </span>
              </div>
            ) : (
              <span className="text-xs px-3 py-1.5 rounded-full bg-slate-100 text-slate-500">ফল অসম্পূর্ণ</span>
            )}
          </div>

          <table className="w-full text-sm">
            <thead className="text-left text-slate-500">
              <tr>
                <th className="px-5 py-3 font-medium">বিষয়</th>
                <th className="px-5 py-3 font-medium">নম্বর</th>
                <th className="px-5 py-3 font-medium">Grade</th>
                <th className="px-5 py-3 font-medium text-right">Point</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {r.subjects.map((s) => (
                <tr key={s.subject}>
                  <td className="px-5 py-3 font-medium text-slate-800">{s.subject}</td>
                  <td className="px-5 py-3">{s.absent ? "অনুপস্থিত" : s.marks ?? "—"}</td>
                  <td className="px-5 py-3">
                    {s.grade ? <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${gradeStyle[s.grade]}`}>{s.grade}</span> : "—"}
                  </td>
                  <td className="px-5 py-3 text-right">{s.point !== null ? s.point.toFixed(2) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}