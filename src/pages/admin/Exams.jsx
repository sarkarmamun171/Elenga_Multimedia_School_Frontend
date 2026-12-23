import { useCallback, useEffect, useState } from "react";
import api from "../../api/axios";
import MarksEntry from "../../components/MarksEntry";

const inputClass =
  "w-full border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500";

/* ---------- ট্যাব ১: পরীক্ষা ---------- */
function ExamList() {
  const [exams, setExams] = useState([]);
  const [session, setSession] = useState(null);
  const [form, setForm] = useState({ name: "", full_marks: 100, start_date: "", end_date: "" });
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    api.get("/admin/exams").then((r) => { setExams(r.data.exams); setSession(r.data.session); }).catch(() => {});
  }, []);
  useEffect(() => { load(); }, [load]);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true); setErrors({}); setNotice(null);
    try {
      const res = await api.post("/admin/exams", form);
      setNotice({ type: "ok", text: res.data.message });
      setForm({ name: "", full_marks: 100, start_date: "", end_date: "" });
      load();
    } catch (err) {
      if (err.response?.status === 422 && err.response.data.errors) setErrors(err.response.data.errors);
      else setNotice({ type: "error", text: err.response?.data?.message || "তৈরি হয়নি।" });
    } finally { setSaving(false); }
  };

  const act = async (request, confirmText) => {
    if (confirmText && !window.confirm(confirmText)) return;
    try {
      const res = await request();
      setNotice({ type: "ok", text: res.data.message });
      load();
    } catch (err) {
      setNotice({ type: "error", text: err.response?.data?.message || "কাজটি করা যায়নি।" });
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
      <form onSubmit={submit} className="bg-white rounded-2xl p-5 border border-slate-200 space-y-3 h-fit">
        <h3 className="font-bold text-slate-800">নতুন পরীক্ষা</h3>
        <p className="text-xs text-slate-500">{session ? `Session: ${session}` : "⚠️ চলতি Session নেই"}</p>
        <div>
          <input name="name" value={form.name} onChange={change} placeholder="প্রথম সাময়িক পরীক্ষা" className={inputClass} required />
          {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name[0]}</p>}
        </div>
        <div>
          <input type="number" name="full_marks" value={form.full_marks} onChange={change} placeholder="পূর্ণমান" className={inputClass} required />
          {errors.full_marks && <p className="text-xs text-red-600 mt-1">{errors.full_marks[0]}</p>}
        </div>
        <div>
          <label className="text-xs text-slate-500">শুরু</label>
          <input type="date" name="start_date" value={form.start_date} onChange={change} className={inputClass} required />
          {errors.start_date && <p className="text-xs text-red-600 mt-1">{errors.start_date[0]}</p>}
        </div>
        <div>
          <label className="text-xs text-slate-500">শেষ</label>
          <input type="date" name="end_date" value={form.end_date} onChange={change} className={inputClass} required />
          {errors.end_date && <p className="text-xs text-red-600 mt-1">{errors.end_date[0]}</p>}
        </div>
        <button disabled={saving} className="w-full py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-60">
          ➕ পরীক্ষা তৈরি
        </button>
      </form>

      <div className="xl:col-span-2 space-y-3">
        {notice && (
          <div className={`p-3 rounded-lg text-sm ${notice.type === "ok" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>{notice.text}</div>
        )}
        {exams.length === 0 && <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center text-slate-400">এখনো কোনো পরীক্ষা নেই</div>}
        {exams.map((x) => (
          <div key={x.id} className="bg-white rounded-2xl p-5 border border-slate-200 flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex-1">
              <p className="font-semibold text-slate-800">{x.name}</p>
              <p className="text-xs text-slate-500">{x.start_date} → {x.end_date} · পূর্ণমান {x.full_marks} · {x.marks_count} টি নম্বর-এন্ট্রি</p>
            </div>
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${x.is_published ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"}`}>
              {x.is_published ? "প্রকাশিত" : "অপ্রকাশিত"}
            </span>
            <button onClick={() => act(() => api.patch(`/admin/exams/${x.id}/toggle-publish`),
                x.is_published ? "ফল অপ্রকাশিত করবেন? Student-রা আর দেখতে পাবে না।" : "ফল প্রকাশ করবেন? Student-রা দেখতে পাবে এবং নম্বর আর বদলানো যাবে না।")}
              className="px-3 py-1.5 text-xs rounded-lg border border-blue-200 text-blue-600 hover:bg-blue-50">
              {x.is_published ? "অপ্রকাশিত করুন" : "ফল প্রকাশ"}
            </button>
            <button onClick={() => act(() => api.delete(`/admin/exams/${x.id}`), `${x.name} মুছবেন?`)}
              className="px-3 py-1.5 text-xs rounded-lg border border-red-200 text-red-600 hover:bg-red-50">মুছুন</button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- ট্যাব ৩: মেধাতালিকা ---------- */
function Merit() {
  const [exams, setExams] = useState([]);
  const [classes, setClasses] = useState([]);
  const [examId, setExamId] = useState("");
  const [classId, setClassId] = useState("");
  const [sectionId, setSectionId] = useState("");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/admin/exams").then((r) => setExams(r.data.exams)).catch(() => {});
    api.get("/admin/classes").then((r) => setClasses(r.data.classes)).catch(() => {});
  }, []);

  useEffect(() => { setData(null); setError(""); }, [examId, classId, sectionId]);

  const sections = classes.find((c) => String(c.id) === String(classId))?.sections || [];

  const load = async () => {
    setError("");
    try {
      const res = await api.get("/admin/results", { params: { exam_id: examId, class_id: classId, section_id: sectionId } });
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "ফল আনা যায়নি।");
    }
  };

  const selectClass = "border border-slate-300 rounded-xl px-4 py-2.5 text-sm";

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl p-4 border border-slate-200 grid grid-cols-1 md:grid-cols-4 gap-3">
        <select value={examId} onChange={(e) => setExamId(e.target.value)} className={selectClass}>
          <option value="">-- পরীক্ষা --</option>
          {exams.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
        </select>
        <select value={classId} onChange={(e) => { setClassId(e.target.value); setSectionId(""); }} className={selectClass}>
          <option value="">-- Class --</option>
          {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={sectionId} onChange={(e) => setSectionId(e.target.value)} className={selectClass} disabled={!classId}>
          <option value="">-- Section --</option>
          {sections.map((s) => <option key={s.id} value={s.id}>Section {s.name}</option>)}
        </select>
        <button onClick={load} disabled={!examId || !classId || !sectionId}
          className="px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50">ফল দেখুন</button>
      </div>

      {error && <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm">{error}</div>}

      {data && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-left">
              <tr>
                <th className="px-5 py-3 font-medium">মেধাক্রম</th>
                <th className="px-5 py-3 font-medium">Roll</th>
                <th className="px-5 py-3 font-medium">নাম</th>
                <th className="px-5 py-3 font-medium">মোট নম্বর</th>
                <th className="px-5 py-3 font-medium">GPA</th>
                <th className="px-5 py-3 font-medium">ফলাফল</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.results.length === 0 && <tr><td colSpan="6" className="px-5 py-10 text-center text-slate-400">কোনো Student নেই</td></tr>}
              {data.results.map((r) => (
                <tr key={r.student_id}>
                  <td className="px-5 py-3 font-semibold">{r.rank ?? "—"}</td>
                  <td className="px-5 py-3">{r.roll}</td>
                  <td className="px-5 py-3 font-medium text-slate-800">{r.name}</td>
                  <td className="px-5 py-3">{r.complete ? r.total : "—"}</td>
                  <td className="px-5 py-3">{r.gpa !== null ? r.gpa.toFixed(2) : "—"}</td>
                  <td className="px-5 py-3">
                    {!r.complete ? (
                      <span className="text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-500">নম্বর অসম্পূর্ণ</span>
                    ) : r.passed ? (
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-green-100 text-green-700">উত্তীর্ণ</span>
                    ) : (
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-red-100 text-red-700">অকৃতকার্য</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="px-5 py-3 text-xs text-slate-400 border-t border-slate-100">
            Class-এর মোট {data.subjects} টি বিষয়ের সব নম্বর না থাকলে GPA ও মেধাক্রম দেখানো হয় না।
          </p>
        </div>
      )}
    </div>
  );
}

/* ---------- মূল পাতা ---------- */
const tabs = [
  { key: "exams", label: "📝 পরীক্ষা" },
  { key: "marks", label: "✍️ নম্বর প্রদান" },
  { key: "merit", label: "🏅 মেধাতালিকা" },
];

export default function Exams() {
  const [tab, setTab] = useState("exams");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Exams & Results</h2>
        <p className="text-sm text-slate-500">পরীক্ষা, নম্বর ও ফলাফল পরিচালনা</p>
      </div>

      <div className="flex gap-2 border-b border-slate-200">
        {tabs.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`px-4 py-2.5 text-sm font-medium -mb-px border-b-2 transition ${
              tab === t.key ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500 hover:text-slate-700"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "exams" && <ExamList />}
      {tab === "marks" && <MarksEntry base="admin" />}
      {tab === "merit" && <Merit />}
    </div>
  );
}