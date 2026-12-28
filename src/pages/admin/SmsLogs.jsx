import { useEffect, useState } from "react";
import api from "../../api/axios";

const eventLabel = {
  "admission.received": "আবেদন জমা",
  "admission.approved": "ভর্তি গৃহীত",
  "admission.rejected": "আবেদন বাতিল",
};

const statusMeta = {
  logged: { text: "শুধু লগ", cls: "bg-slate-100 text-slate-600" },
  sent: { text: "পাঠানো হয়েছে", cls: "bg-green-100 text-green-700" },
  failed: { text: "ব্যর্থ", cls: "bg-red-100 text-red-700" },
};

export default function SmsLogs() {
  const [logs, setLogs] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [driver, setDriver] = useState("log");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    api.get("/admin/sms-logs", { params: { page } })
      .then((r) => { setLogs(r.data.logs); setMeta(r.data.meta); setDriver(r.data.driver); })
      .catch((err) => setError(err.response?.data?.message || "তালিকা আনা যায়নি।"))
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">SMS Log</h2>
        <p className="text-sm text-slate-500">সিস্টেম থেকে যাওয়া (বা যাওয়ার কথা) সব বার্তা</p>
      </div>

      {driver === "log" && (
        <div className="p-4 rounded-xl bg-amber-50 text-amber-800 text-sm">
          এখন <b>শুধু লগ মোড</b> চালু। বার্তাগুলো এখানে জমা হচ্ছে, কিন্তু আসলে কারও ফোনে যাচ্ছে না। SMS provider যুক্ত হলে আসল পাঠানো শুরু হবে।
        </div>
      )}
      {error && <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm">{error}</div>}

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-left">
              <tr>
                <th className="px-5 py-3 font-medium">সময়</th>
                <th className="px-5 py-3 font-medium">কাকে</th>
                <th className="px-5 py-3 font-medium">কেন</th>
                <th className="px-5 py-3 font-medium">বার্তা</th>
                <th className="px-5 py-3 font-medium">অবস্থা</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan="5" className="px-5 py-10 text-center text-slate-400">লোড হচ্ছে...</td></tr>
              ) : logs.length === 0 ? (
                <tr><td colSpan="5" className="px-5 py-10 text-center text-slate-400">এখনো কোনো বার্তা নেই</td></tr>
              ) : logs.map((l) => (
                <tr key={l.id} className="align-top hover:bg-slate-50">
                  <td className="px-5 py-3 whitespace-nowrap text-slate-500">{new Date(l.created_at).toLocaleString("bn-BD")}</td>
                  <td className="px-5 py-3 whitespace-nowrap">{l.to}</td>
                  <td className="px-5 py-3 whitespace-nowrap">{eventLabel[l.event] || l.event}</td>
                  <td className="px-5 py-3 text-slate-600 min-w-[18rem]">{l.message}</td>
                  <td className="px-5 py-3">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusMeta[l.status].cls}`}>{statusMeta[l.status].text}</span>
                    {l.error && <p className="mt-1 text-xs text-red-600">{l.error}</p>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100 text-sm text-slate-500">
          <span>মোট {meta.total} টি · page {meta.current_page}/{meta.last_page}</span>
          <div className="flex gap-2">
            <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40">← আগের</button>
            <button disabled={page >= meta.last_page} onClick={() => setPage(page + 1)} className="px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40">পরের →</button>
          </div>
        </div>
      </div>
    </div>
  );
}
