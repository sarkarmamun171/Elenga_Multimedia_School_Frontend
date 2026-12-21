import { useEffect, useState } from "react";
import api from "../api/axios";

const statusOptions = [
  { value: "present", label: "উপস্থিত", on: "bg-green-500 text-white border-green-500" },
  { value: "absent", label: "অনুপস্থিত", on: "bg-red-500 text-white border-red-500" },
  { value: "late", label: "দেরি", on: "bg-amber-500 text-white border-amber-500" },
  { value: "leave", label: "ছুটি", on: "bg-blue-500 text-white border-blue-500" },
];

const today = () => new Date().toISOString().slice(0, 10);

export default function AttendanceSheet({ base }) {
  const [classes, setClasses] = useState([]);
  const [classId, setClassId] = useState("");
  const [sectionId, setSectionId] = useState("");
  const [date, setDate] = useState(today());

  const [rows, setRows] = useState([]);
  const [taken, setTaken] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);

  // Class ও Section তালিকা: admin ও staff দুজনের route-ই আলাদা
  useEffect(() => {
    api.get(`/${base}/classes`).then((res) => setClasses(res.data.classes)).catch(() => {});
  }, [base]);

  const sections = classes.find((c) => String(c.id) === String(classId))?.sections || [];

  // Class/Section/তারিখ বদলালে আগের তালিকা সরিয়ে ফেলা
  useEffect(() => { setLoaded(false); setRows([]); setNotice(null); }, [classId, sectionId, date]);

  const load = async () => {
    setLoading(true);
    setNotice(null);
    try {
      const res = await api.get(`/${base}/attendance`, {
        params: { class_id: classId, section_id: sectionId, date },
      });
      // আগে কিছু জমা না থাকলে ডিফল্ট "উপস্থিত"
      setRows(res.data.students.map((s) => ({ ...s, status: s.status || "present" })));
      setTaken(res.data.taken);
      setLoaded(true);
    } catch (err) {
      setNotice({ type: "error", text: err.response?.data?.message || "তালিকা আনা যায়নি।" });
    } finally {
      setLoading(false);
    }
  };

  const setStatus = (id, status) =>
    setRows((prev) => prev.map((r) => (r.student_id === id ? { ...r, status } : r)));

  const setAll = (status) => setRows((prev) => prev.map((r) => ({ ...r, status })));

  const save = async () => {
    setSaving(true);
    setNotice(null);
    try {
      const res = await api.post(`/${base}/attendance`, {
        school_class_id: classId,
        section_id: sectionId,
        date,
        records: rows.map((r) => ({ student_id: r.student_id, status: r.status, note: r.note || null })),
      });
      setNotice({ type: "ok", text: res.data.message });
      setTaken(true);
    } catch (err) {
      const errs = err.response?.data?.errors;
      const first = errs ? Object.values(errs)[0][0] : null;
      setNotice({ type: "error", text: first || err.response?.data?.message || "সংরক্ষণ হয়নি।" });
    } finally {
      setSaving(false);
    }
  };

  const count = (s) => rows.filter((r) => r.status === s).length;
  const selectClass = "border border-slate-300 rounded-xl px-4 py-2.5 text-sm";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">উপস্থিতি (Attendance)</h2>
        <p className="text-sm text-slate-500">Class, Section ও তারিখ বেছে উপস্থিতি নিন</p>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-slate-200 grid grid-cols-1 md:grid-cols-4 gap-3">
        <select value={classId} onChange={(e) => { setClassId(e.target.value); setSectionId(""); }} className={selectClass}>
          <option value="">-- Class --</option>
          {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={sectionId} onChange={(e) => setSectionId(e.target.value)} className={selectClass} disabled={!classId}>
          <option value="">-- Section --</option>
          {sections.map((s) => <option key={s.id} value={s.id}>Section {s.name}</option>)}
        </select>
        <input type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} className={selectClass} />
        <button onClick={load} disabled={!classId || !sectionId || !date || loading}
          className="px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50">
          {loading ? "আনা হচ্ছে..." : "তালিকা দেখুন"}
        </button>
      </div>

      {notice && (
        <div className={`p-3 rounded-lg text-sm ${notice.type === "ok" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>
          {notice.text}
        </div>
      )}

      {loaded && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm text-slate-600 flex flex-wrap gap-4">
              <span>✅ {count("present")}</span>
              <span>❌ {count("absent")}</span>
              <span>⏰ {count("late")}</span>
              <span>📝 {count("leave")}</span>
              {taken && <span className="text-amber-600">⚠️ এই দিনের উপস্থিতি আগে জমা হয়েছে, সংরক্ষণ করলে হালনাগাদ হবে</span>}
            </div>
            <div className="flex gap-2">
              <button onClick={() => setAll("present")} className="px-3 py-1.5 text-xs rounded-lg border border-green-200 text-green-700 hover:bg-green-50">সবাই উপস্থিত</button>
              <button onClick={() => setAll("absent")} className="px-3 py-1.5 text-xs rounded-lg border border-red-200 text-red-600 hover:bg-red-50">সবাই অনুপস্থিত</button>
            </div>
          </div>

          {rows.length === 0 ? (
            <p className="p-10 text-center text-slate-400">এই Class-Section-এ কোনো Student নেই</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {rows.map((r) => (
                <li key={r.student_id} className="p-4 flex flex-col md:flex-row md:items-center gap-3">
                  <div className="flex-1">
                    <p className="font-medium text-slate-800">{r.name}</p>
                    <p className="text-xs text-slate-500">Roll {r.roll}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {statusOptions.map((o) => (
                      <button key={o.value} type="button" onClick={() => setStatus(r.student_id, o.value)}
                        className={`px-3 py-1.5 text-xs rounded-lg border transition ${r.status === o.value ? o.on : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
                        {o.label}
                      </button>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          )}

          {rows.length > 0 && (
            <div className="p-4 border-t border-slate-100 text-right">
              <button onClick={save} disabled={saving}
                className="px-6 py-2.5 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-60">
                {saving ? "সংরক্ষণ হচ্ছে..." : "উপস্থিতি সংরক্ষণ করুন"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}