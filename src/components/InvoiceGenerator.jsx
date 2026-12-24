import { useEffect, useState } from "react";
import api from "../api/axios";

const selectClass = "border border-slate-300 rounded-xl px-4 py-2.5 text-sm w-full";

export default function InvoiceGenerator() {
  const [classes, setClasses] = useState([]);
  const [classId, setClassId] = useState("");
  const [sectionId, setSectionId] = useState("");
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [notice, setNotice] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => { api.get("/admin/classes").then((r) => setClasses(r.data.classes)).catch(() => {}); }, []);

  const sections = classes.find((c) => String(c.id) === String(classId))?.sections || [];

  const generate = async (e) => {
    e.preventDefault();
    const cls = classes.find((c) => String(c.id) === String(classId));
    if (!window.confirm(`${cls?.name}${sectionId ? " (নির্বাচিত Section)" : " (সব Section)"}-এর ${month} মাসের বিল তৈরি করবেন?`)) return;

    setBusy(true); setNotice(null); setErrors({});
    try {
      const res = await api.post("/admin/invoices/generate", {
        school_class_id: classId,
        section_id: sectionId || null,
        month,
      });
      setNotice({ type: "ok", text: res.data.message + (res.data.skipped ? ` (${res.data.skipped} টি আগেই ছিল)` : "") });
    } catch (err) {
      if (err.response?.status === 422 && err.response.data.errors) setErrors(err.response.data.errors);
      setNotice({ type: "error", text: err.response?.data?.message || "বিল তৈরি হয়নি।" });
    } finally { setBusy(false); }
  };

  return (
    <form onSubmit={generate} className="bg-white rounded-2xl p-6 border border-slate-200 max-w-xl space-y-4">
      <div>
        <h3 className="font-bold text-slate-800">মাসিক বিল তৈরি</h3>
        <p className="text-sm text-slate-500 mt-1">
          Class-এর নির্ধারিত সব ফি থেকে সক্রিয় Student-দের নামে বিল তৈরি হবে। আবার চালালে আগের বিল ডুপ্লিকেট হয় না।
        </p>
      </div>

      {notice && (
        <div className={`p-3 rounded-lg text-sm ${notice.type === "ok" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>{notice.text}</div>
      )}

      <div>
        <select value={classId} onChange={(e) => { setClassId(e.target.value); setSectionId(""); }} className={selectClass} required>
          <option value="">-- Class --</option>
          {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        {errors.school_class_id && <p className="text-xs text-red-600 mt-1">{errors.school_class_id[0]}</p>}
      </div>
      <div>
        <select value={sectionId} onChange={(e) => setSectionId(e.target.value)} className={selectClass} disabled={!classId}>
          <option value="">সব Section</option>
          {sections.map((s) => <option key={s.id} value={s.id}>Section {s.name}</option>)}
        </select>
        {errors.section_id && <p className="text-xs text-red-600 mt-1">{errors.section_id[0]}</p>}
      </div>
      <div>
        <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className={selectClass} required />
        {errors.month && <p className="text-xs text-red-600 mt-1">{errors.month[0]}</p>}
      </div>

      <button disabled={busy || !classId} className="px-6 py-2.5 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-50">
        {busy ? "তৈরি হচ্ছে..." : "🧾 বিল তৈরি করুন"}
      </button>
    </form>
  );
}