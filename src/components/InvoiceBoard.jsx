import { useCallback, useEffect, useState } from "react";
import api from "../api/axios";
import PaymentModal from "./PaymentModal";
import ReceiptModal from "./ReceiptModal";
import { taka } from "../utils/format";

const statusStyle = {
  paid: { text: "পরিশোধিত", cls: "bg-green-100 text-green-700" },
  partial: { text: "আংশিক", cls: "bg-amber-100 text-amber-700" },
  unpaid: { text: "বকেয়া", cls: "bg-red-100 text-red-700" },
};

const selectClass = "border border-slate-300 rounded-xl px-4 py-2.5 text-sm";

export default function InvoiceBoard({ base }) {
  const [classes, setClasses] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [summary, setSummary] = useState({ billed: 0, collected: 0, due: 0 });
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [classId, setClassId] = useState("");
  const [sectionId, setSectionId] = useState("");
  const [status, setStatus] = useState("");
  const [month, setMonth] = useState("");
  const [page, setPage] = useState(1);

  const [paying, setPaying] = useState(null);
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    api.get(`/${base}/classes`).then((r) => setClasses(r.data.classes)).catch(() => {});
  }, [base]);

  const sections = classes.find((c) => String(c.id) === String(classId))?.sections || [];

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get(`/${base}/invoices`, {
        params: { search, class_id: classId, section_id: sectionId, status, month, page },
      });
      setInvoices(res.data.invoices);
      setMeta(res.data.meta);
      setSummary(res.data.summary);
      setSession(res.data.session);
    } catch (err) {
      setError(err.response?.data?.message || "তালিকা আনা যায়নি।");
    } finally {
      setLoading(false);
    }
  }, [base, search, classId, sectionId, status, month, page]);

  useEffect(() => {
    const t = setTimeout(fetchInvoices, 400);
    return () => clearTimeout(t);
  }, [fetchInvoices]);

  // যেকোনো ছাঁকনি বদলালে প্রথম পাতায় ফেরা
  const filter = (setter) => (e) => { setter(e.target.value); setPage(1); };

  const handlePaid = (r) => {
    setPaying(null);
    setReceipt(r);
    fetchInvoices();
  };

  const cards = [
    { label: "মোট বিল", value: summary.billed, cls: "bg-blue-50 text-blue-700" },
    { label: "আদায়", value: summary.collected, cls: "bg-green-50 text-green-700" },
    { label: "বকেয়া", value: summary.due, cls: "bg-red-50 text-red-700" },
  ];

  return (
    <div className="space-y-5">
      <p className="text-sm text-slate-500">{session ? `চলতি Session: ${session}` : "⚠️ কোনো চলতি Session নেই"}</p>

      <div className="grid grid-cols-3 gap-4">
        {cards.map((c) => (
          <div key={c.label} className={`rounded-2xl p-4 ${c.cls}`}>
            <p className="text-sm">{c.label}</p>
            <p className="text-xl md:text-2xl font-bold">{taka(c.value)}</p>
          </div>
        ))}
      </div>
      <p className="text-xs text-slate-400 -mt-3">* উপরের হিসাব নিচের ছাঁকনি অনুযায়ী</p>

      <div className="bg-white rounded-2xl p-4 border border-slate-200 grid grid-cols-1 md:grid-cols-5 gap-3">
        <input value={search} onChange={filter(setSearch)} placeholder="🔎 নাম বা Roll"
          className="border border-slate-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500" />
        <select value={classId} onChange={(e) => { setClassId(e.target.value); setSectionId(""); setPage(1); }} className={selectClass}>
          <option value="">সব Class</option>
          {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={sectionId} onChange={filter(setSectionId)} className={selectClass} disabled={!classId}>
          <option value="">সব Section</option>
          {sections.map((s) => <option key={s.id} value={s.id}>Section {s.name}</option>)}
        </select>
        <select value={status} onChange={filter(setStatus)} className={selectClass}>
          <option value="">সব অবস্থা</option>
          <option value="unpaid">বকেয়া</option>
          <option value="partial">আংশিক</option>
          <option value="paid">পরিশোধিত</option>
        </select>
        <input type="month" value={month} onChange={filter(setMonth)} className={selectClass} />
      </div>

      {error && <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm">{error}</div>}

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-left">
              <tr>
                <th className="px-5 py-3 font-medium">Student</th>
                <th className="px-5 py-3 font-medium">বিল</th>
                <th className="px-5 py-3 font-medium text-right">মোট</th>
                <th className="px-5 py-3 font-medium text-right">জমা</th>
                <th className="px-5 py-3 font-medium text-right">বকেয়া</th>
                <th className="px-5 py-3 font-medium">অবস্থা</th>
                <th className="px-5 py-3 font-medium text-right">কাজ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan="7" className="px-5 py-10 text-center text-slate-400">লোড হচ্ছে...</td></tr>
              ) : invoices.length === 0 ? (
                <tr><td colSpan="7" className="px-5 py-10 text-center text-slate-400">কোনো বিল পাওয়া যায়নি</td></tr>
              ) : (
                invoices.map((i) => (
                  <tr key={i.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3">
                      <p className="font-medium text-slate-800">{i.student}</p>
                      <p className="text-xs text-slate-500">{i.class} · {i.section} · Roll {i.roll}</p>
                    </td>
                    <td className="px-5 py-3">
                      <p className="text-slate-700">{i.title}</p>
                      <p className={`text-xs ${i.overdue ? "text-red-600 font-medium" : "text-slate-400"}`}>
                        শেষ তারিখ {i.due_date}{i.overdue && " · মেয়াদ পার"}
                      </p>
                    </td>
                    <td className="px-5 py-3 text-right">{taka(i.amount)}</td>
                    <td className="px-5 py-3 text-right text-green-700">{taka(i.paid)}</td>
                    <td className="px-5 py-3 text-right font-semibold text-red-600">{taka(i.due)}</td>
                    <td className="px-5 py-3">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusStyle[i.status].cls}`}>
                        {statusStyle[i.status].text}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      {i.due > 0 && (
                        <button onClick={() => setPaying(i)}
                          className="px-3 py-1.5 text-xs rounded-lg bg-green-600 text-white hover:bg-green-700">
                          জমা নিন
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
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

      {paying && <PaymentModal invoice={paying} base={base} onClose={() => setPaying(null)} onPaid={handlePaid} />}
      {receipt && <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />}
    </div>
  );
}