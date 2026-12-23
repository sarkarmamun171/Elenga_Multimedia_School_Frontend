import { useEffect, useState } from "react";
import api from "../api/axios";

const selectClass = "border border-slate-300 rounded-xl px-4 py-2.5 text-sm";

export default function MarksEntry({ base }) {
  const [exams, setExams] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const [examId, setExamId] = useState("");
  const [classId, setClassId] = useState("");
  const [sectionId, setSectionId] = useState("");
  const [subjectId, setSubjectId] = useState("");

  const [rows, setRows] = useState([]);
  const [fullMarks, setFullMarks] = useState(100);
  const [published, setPublished] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    api.get(`/${base}/exams`).then((r) => setExams(r.data.exams)).catch(() => {});
    api.get(`/${base}/classes`).then((r) => setClasses(r.data.classes)).catch(() => {});
  }, [base]);

  // Class বদলালে সেই Class-এর বিষয় আনা
  useEffect(() => {
    setSubjects([]);
    setSubjectId("");
    if (!classId) return;
    api.get(`/${base}/subjects`, { params: { class_id: classId } })
      .then((r) => setSubjects(r.data.subjects)).catch(() => {});
  }, [classId, base]);

  // কোনো নির্বাচন বদলালে আগের তালিকা সরানো
  useEffect(() => { setLoaded(false); setRows([]); setNotice(null); }, [examId, classId, sectionId, subjectId]);

  const sections = classes.find((c) => String(c.id) === String(classId))?.sections || [];

  const load = async () => {
    setLoading(true);
    setNotice(null);
    try {
      const res = await api.get(`/${base}/marks`, {
        params: { exam_id: examId, class_id: classId, section_id: sectionId, subject_id: subjectId },
      });
      setRows(res.data.students.map((s) => ({ ...s, marks: s.marks ?? "" })));
      setFullMarks(res.data.full_marks);
      setPublished(res.data.is_published);
      setLoaded(true);
    } catch (err) {
      setNotice({ type: "error", text: err.response?.data?.message || "তালিকা আনা যায়নি।" });
    } finally {
      setLoading(false);
    }
  };

  const update = (id, patch) =>
    setRows((prev) => prev.map((r) => (r.student_id === id ? { ...r, ...patch } : r)));

  const save = async () => {
    setSaving(true);
    setNotice(null);
    try {
      const res = await api.post(`/${base}/marks`, {
        exam_id: examId,
        school_class_id: classId,
        section_id: sectionId,
        subject_id: subjectId,
        records: rows.map((r) => ({
          student_id: r.student_id,
          marks: r.is_absent || r.marks === "" ? null : r.marks,
          is_absent: r.is_absent,
        })),
      });
      setNotice({ type: "ok", text: res.data.message });
    } catch (err) {
      const errs = err.response?.data?.errors;
      const first = errs ? Object.values(errs)[0][0] : null;
      setNotice({ type: "error", text: first || err.response?.data?.message || "সংরক্ষণ হয়নি।" });
    } finally {
      setSaving(false);
    }
  };

  const ready = examId && classId && sectionId && subjectId;

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl p-4 border border-slate-200 grid grid-cols-1 md:grid-cols-5 gap-3">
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
        <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)} className={selectClass} disabled={!classId}>
          <option value="">-- বিষয় --</option>
          {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <button onClick={load} disabled={!ready || loading}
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
          <div className="p-4 border-b border-slate-100 text-sm text-slate-600 flex flex-wrap gap-4 justify-between">
            <span>পূর্ণমান: <b>{fullMarks}</b></span>
            {published && <span className="text-amber-600">🔒 ফল প্রকাশিত, নম্বর বদলাতে আগে অপ্রকাশিত করতে হবে</span>}
          </div>

          {rows.length === 0 ? (
            <p className="p-10 text-center text-slate-400">এই Class-Section-এ কোনো Student নেই</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {rows.map((r) => (
                <li key={r.student_id} className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="flex-1">
                    <p className="font-medium text-slate-800">{r.name}</p>
                    <p className="text-xs text-slate-500">Roll {r.roll}</p>
                  </div>
                  <label className="flex items-center gap-2 text-sm text-slate-600">
                    <input type="checkbox" checked={r.is_absent} disabled={published}
                      onChange={(e) => update(r.student_id, { is_absent: e.target.checked })} />
                    অনুপস্থিত
                  </label>
                  <input type="number" min="0" max={fullMarks} step="0.01"
                    value={r.is_absent ? "" : r.marks} disabled={r.is_absent || published}
                    onChange={(e) => update(r.student_id, { marks: e.target.value })}
                    placeholder={`/ ${fullMarks}`}
                    className="w-28 border border-slate-300 rounded-xl px-3 py-2 text-sm disabled:bg-slate-100" />
                </li>
              ))}
            </ul>
          )}

          {rows.length > 0 && !published && (
            <div className="p-4 border-t border-slate-100 text-right">
              <button onClick={save} disabled={saving}
                className="px-6 py-2.5 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-60">
                {saving ? "সংরক্ষণ হচ্ছে..." : "নম্বর সংরক্ষণ করুন"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}