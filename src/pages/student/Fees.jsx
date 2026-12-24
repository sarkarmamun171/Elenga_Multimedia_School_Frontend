import { useEffect, useState } from "react";
import api from "../../api/axios";
import { methodLabel, taka } from "../../utils/format";

export default function StudentFees() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/student/fees").then((r) => setData(r.data)).catch(() => setError("তথ্য আনা যায়নি।"));
  }, []);

  if (error) return <div className="p-6 rounded-2xl bg-red-50 text-red-600">{error}</div>;
  if (!data) return <div className="p-6 text-slate-500">লোড হচ্ছে...</div>;

  const s = data.summary;
  if (!s || data.invoices.length === 0) {
    return <div className="p-10 bg-white rounded-2xl border border-slate-200 text-center text-slate-400">এখনো কোনো বিল তৈরি হয়নি</div>;
  }

  const percent = s.billed > 0 ? Math.round((s.paid / s.billed) * 100) : 0;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">আমার Fees</h2>

      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-2xl p-4 bg-blue-50 text-blue-700"><p className="text-sm">মোট বিল</p><p className="text-xl md:text-2xl font-bold">{taka(s.billed)}</p></div>
        <div className="rounded-2xl p-4 bg-green-50 text-green-700"><p className="text-sm">পরিশোধিত</p><p className="text-xl md:text-2xl font-bold">{taka(s.paid)}</p></div>
        <div className="rounded-2xl p-4 bg-red-50 text-red-700"><p className="text-sm">বকেয়া</p><p className="text-xl md:text-2xl font-bold">{taka(s.due)}</p></div>
      </div>

      <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
        <div className="h-full rounded-full bg-green-500" style={{ width: `${percent}%` }} />
      </div>

      <div className="space-y-3">
        {data.invoices.map((i) => (
          <div key={i.id} className="bg-white rounded-2xl p-5 border border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-semibold text-slate-800">{i.title}</p>
                <p className={`text-xs ${i.overdue ? "text-red-600 font-medium" : "text-slate-400"}`}>
                  শেষ তারিখ {i.due_date}{i.overdue && " · মেয়াদ পার"}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-slate-600">{taka(i.paid)} / {taka(i.amount)}</p>
                {i.due > 0
                  ? <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-red-100 text-red-700">বকেয়া {taka(i.due)}</span>
                  : <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-green-100 text-green-700">পরিশোধিত</span>}
              </div>
            </div>

            {i.payments.length > 0 && (
              <ul className="mt-3 pt-3 border-t border-slate-100 space-y-1 text-xs text-slate-500">
                {i.payments.map((p) => (
                  <li key={p.receipt_no} className="flex justify-between">
                    <span>{p.paid_on} · {methodLabel[p.method]} · {p.receipt_no}</span>
                    <span className="text-slate-700 font-medium">{taka(p.amount)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}