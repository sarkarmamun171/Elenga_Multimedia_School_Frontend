import { useCallback, useEffect, useState } from "react";
import api from "../../api/axios";

const inputClass =
  "w-full border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500";

export default function Classes() {
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);
  const [errors, setErrors] = useState({});

  // তিনটি form-এর state
  const [classForm, setClassForm] = useState({ name: "", numeric_order: "" });
  const [sectionForm, setSectionForm] = useState({ name: "", capacity: "" });
  const [subjectForm, setSubjectForm] = useState({ name: "", code: "" });

  const loadClasses = useCallback(async () => {
    try {
      const res = await api.get("/admin/classes");
      setClasses(res.data.classes);
      // প্রথমবার প্রথম class নির্বাচন
      setSelectedId((prev) => prev ?? res.data.classes[0]?.id ?? null);
    } catch {
      setNotice({ type: "error", text: "Class তালিকা আনা যায়নি।" });
    } finally {
      setLoading(false);
    }
  }, []);

  const loadSubjects = useCallback(async (classId) => {
    if (!classId) return setSubjects([]);
    try {
      const res = await api.get("/admin/subjects", { params: { class_id: classId } });
      setSubjects(res.data.subjects);
    } catch {
      setNotice({ type: "error", text: "বিষয় তালিকা আনা যায়নি।" });
    }
  }, []);

  useEffect(() => { loadClasses(); }, [loadClasses]);
  useEffect(() => { loadSubjects(selectedId); }, [selectedId, loadSubjects]);

  const selected = classes.find((c) => c.id === selectedId);

  // সব সংরক্ষণ/মোছার কাজ এক function দিয়ে
  const run = async (request, { onDone, reset } = {}) => {
    setErrors({});
    setNotice(null);
    try {
      const res = await request();
      setNotice({ type: "ok", text: res.data.message });
      reset?.();
      await loadClasses();
      await loadSubjects(selectedId);
      onDone?.(res);
    } catch (err) {
      if (err.response?.status === 422 && err.response.data.errors) {
        setErrors(err.response.data.errors);
      } else {
        setNotice({ type: "error", text: err.response?.data?.message || "কাজটি করা যায়নি।" });
      }
    }
  };

  const addClass = (e) => {
    e.preventDefault();
    run(() => api.post("/admin/classes", classForm), {
      reset: () => setClassForm({ name: "", numeric_order: "" }),
      onDone: (res) => setSelectedId(res.data.class.id),
    });
  };

  const addSection = (e) => {
    e.preventDefault();
    run(() => api.post("/admin/sections", { ...sectionForm, school_class_id: selectedId }), {
      reset: () => setSectionForm({ name: "", capacity: "" }),
    });
  };

  const addSubject = (e) => {
    e.preventDefault();
    run(() => api.post("/admin/subjects", { ...subjectForm, school_class_id: selectedId }), {
      reset: () => setSubjectForm({ name: "", code: "" }),
    });
  };

  const confirmDelete = (text, request, options) => {
    if (window.confirm(text)) run(request, options);
  };

  const deleteClass = (c) =>
    confirmDelete(`${c.name} মুছবেন?`, () => api.delete(`/admin/classes/${c.id}`), {
      onDone: () => setSelectedId(null),
    });

  if (loading) return <div className="p-6 text-slate-500">লোড হচ্ছে...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Classes & Subjects</h2>
        <p className="text-sm text-slate-500">Class, Section ও বিষয় পরিচালনা</p>
      </div>

      {notice && (
        <div className={`p-3 rounded-lg text-sm ${notice.type === "ok" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>
          {notice.text}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* বাম: Class তালিকা */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 h-fit space-y-4">
          <h3 className="font-bold text-slate-800">Class তালিকা</h3>

          <ul className="space-y-2">
            {classes.length === 0 && <li className="text-sm text-slate-400">এখনো কোনো Class নেই</li>}
            {classes.map((c) => (
              <li
                key={c.id}
                onClick={() => setSelectedId(c.id)}
                className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition ${
                  c.id === selectedId ? "bg-blue-50 border-blue-300" : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div>
                  <p className="text-sm font-semibold text-slate-800">{c.name}</p>
                  <p className="text-xs text-slate-500">{c.sections_count} Section · {c.subjects_count} বিষয়</p>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); deleteClass(c); }}
                  className="text-xs text-red-500 hover:underline"
                >
                  মুছুন
                </button>
              </li>
            ))}
          </ul>

          <form onSubmit={addClass} className="pt-4 border-t border-slate-100 space-y-3">
            <p className="text-sm font-medium text-slate-700">নতুন Class</p>
            <input className={inputClass} placeholder="Class 8" value={classForm.name}
              onChange={(e) => setClassForm({ ...classForm, name: e.target.value })} required />
            {errors.name && <p className="text-xs text-red-600">{errors.name[0]}</p>}
            <input className={inputClass} type="number" placeholder="ক্রম (যেমন 8)" value={classForm.numeric_order}
              onChange={(e) => setClassForm({ ...classForm, numeric_order: e.target.value })} required />
            {errors.numeric_order && <p className="text-xs text-red-600">{errors.numeric_order[0]}</p>}
            <button className="w-full py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700">
              ➕ Class যোগ
            </button>
          </form>
        </div>

        {/* ডান: Section ও Subject */}
        <div className="xl:col-span-2 space-y-5">
          {!selected ? (
            <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center text-slate-400">
              বাম থেকে একটি Class বেছে নিন বা নতুন বানান
            </div>
          ) : (
            <>
              {/* Section */}
              <div className="bg-white rounded-2xl p-5 border border-slate-200">
                <h3 className="font-bold text-slate-800 mb-3">{selected.name} — Section</h3>
                <div className="flex flex-wrap gap-2 mb-4">
                  {selected.sections.length === 0 && <span className="text-sm text-slate-400">কোনো Section নেই</span>}
                  {selected.sections.map((s) => (
                    <span key={s.id} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 text-sm">
                      Section {s.name}{s.capacity ? ` (${s.capacity})` : ""}
                      <button
                        onClick={() => confirmDelete(`Section ${s.name} মুছবেন?`, () => api.delete(`/admin/sections/${s.id}`))}
                        className="text-red-500 text-xs"
                        aria-label="মুছুন"
                      >✕</button>
                    </span>
                  ))}
                </div>
                <form onSubmit={addSection} className="flex flex-wrap gap-3 items-start">
                  <div>
                    <input className={inputClass} placeholder="নাম (A)" value={sectionForm.name}
                      onChange={(e) => setSectionForm({ ...sectionForm, name: e.target.value })} required />
                    {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name[0]}</p>}
                  </div>
                  <input className={inputClass + " !w-40"} type="number" placeholder="ধারণক্ষমতা" value={sectionForm.capacity}
                    onChange={(e) => setSectionForm({ ...sectionForm, capacity: e.target.value })} />
                  <button className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700">
                    ➕ Section
                  </button>
                </form>
              </div>

              {/* Subject */}
              <div className="bg-white rounded-2xl p-5 border border-slate-200">
                <h3 className="font-bold text-slate-800 mb-3">{selected.name} — বিষয়</h3>
                <div className="overflow-x-auto mb-4">
                  <table className="w-full text-sm">
                    <thead className="text-left text-slate-500">
                      <tr><th className="py-2 font-medium">বিষয়</th><th className="py-2 font-medium">Code</th><th /></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {subjects.length === 0 && (
                        <tr><td colSpan="3" className="py-4 text-slate-400">কোনো বিষয় নেই</td></tr>
                      )}
                      {subjects.map((s) => (
                        <tr key={s.id}>
                          <td className="py-2 font-medium text-slate-800">{s.name}</td>
                          <td className="py-2 text-slate-500">{s.code || "—"}</td>
                          <td className="py-2 text-right">
                            <button
                              onClick={() => confirmDelete(`${s.name} মুছবেন?`, () => api.delete(`/admin/subjects/${s.id}`))}
                              className="text-xs text-red-500 hover:underline"
                            >মুছুন</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <form onSubmit={addSubject} className="flex flex-wrap gap-3 items-start">
                  <div>
                    <input className={inputClass} placeholder="বিষয়ের নাম" value={subjectForm.name}
                      onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })} required />
                    {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name[0]}</p>}
                  </div>
                  <input className={inputClass + " !w-40"} placeholder="Code (ঐচ্ছিক)" value={subjectForm.code}
                    onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value })} />
                  <button className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700">
                    ➕ বিষয়
                  </button>
                </form>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}