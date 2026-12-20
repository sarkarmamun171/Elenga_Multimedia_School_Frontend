import { useCallback, useEffect, useState } from "react";
import api from "../../api/axios";
import StudentFormModal from "../../components/StudentFormModal";

export default function Students() {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [classId, setClassId] = useState("");
  const [sectionId, setSectionId] = useState("");
  const [page, setPage] = useState(1);

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);

  // Class ও Section একবারই আনা (filter ও form-এর জন্য)
  useEffect(() => {
    api.get("/admin/classes").then((res) => setClasses(res.data.classes)).catch(() => {});
  }, []);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/admin/students", {
        params: { search, class_id: classId, section_id: sectionId, page },
      });
      setStudents(res.data.students);
      setMeta(res.data.meta);
      setSession(res.data.session);
    } catch (err) {
      setError(err.response?.data?.message || "তালিকা আনা যায়নি।");
    } finally {
      setLoading(false);
    }
  }, [search, classId, sectionId, page]);

  // টাইপ করার সময় ০.৪ সেকেন্ড থামলে তবেই request
  useEffect(() => {
    const t = setTimeout(fetchStudents, 400);
    return () => clearTimeout(t);
  }, [fetchStudents]);

  const filterSections = classes.find((c) => String(c.id) === String(classId))?.sections || [];

  const openCreate = () => { setEditing(null); setShowModal(true); };
  const openEdit = (s) => { setEditing(s); setShowModal(true); };
  const handleSaved = () => { setShowModal(false); fetchStudents(); };

  const toggleStatus = async (s) => {
    const action = s.is_active ? "বন্ধ" : "চালু";
    if (!window.confirm(`${s.name}-এর account ${action} করবেন?`)) return;
    try {
      await api.patch(`/admin/students/${s.id}/toggle-status`);
      fetchStudents();
    } catch (err) {
      alert(err.response?.data?.message || "কাজটি করা যায়নি।");
    }
  };

  const selectClass = "border border-slate-300 rounded-xl px-4 py-2.5 text-sm";

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Students</h2>
          <p className="text-sm text-slate-500">
            {session ? `চলতি Session: ${session}` : "⚠️ কোনো চলতি Session নেই"}
          </p>
        </div>
        <button onClick={openCreate} className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 shadow">
          ➕ নতুন ভর্তি
        </button>
      </div>

      {/* Search + Filter */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-3">
        <input
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="🔎 নাম, email, roll বা ফোন"
          className="border border-slate-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select value={classId} onChange={(e) => { setClassId(e.target.value); setSectionId(""); setPage(1); }} className={selectClass}>
          <option value="">সব Class</option>
          {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={sectionId} onChange={(e) => { setSectionId(e.target.value); setPage(1); }} className={selectClass} disabled={!classId}>
          <option value="">সব Section</option>
          {filterSections.map((s) => <option key={s.id} value={s.id}>Section {s.name}</option>)}
        </select>
      </div>

      {error && <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm">{error}</div>}

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-left">
              <tr>
                <th className="px-5 py-3 font-medium">Roll</th>
                <th className="px-5 py-3 font-medium">নাম</th>
                <th className="px-5 py-3 font-medium">Class</th>
                <th className="px-5 py-3 font-medium">অভিভাবক</th>
                <th className="px-5 py-3 font-medium">অবস্থা</th>
                <th className="px-5 py-3 font-medium text-right">কাজ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan="6" className="px-5 py-10 text-center text-slate-400">লোড হচ্ছে...</td></tr>
              ) : students.length === 0 ? (
                <tr><td colSpan="6" className="px-5 py-10 text-center text-slate-400">কোনো Student পাওয়া যায়নি</td></tr>
              ) : (
                students.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3 font-semibold text-slate-700">{s.roll}</td>
                    <td className="px-5 py-3">
                      <p className="font-medium text-slate-800">{s.name}</p>
                      <p className="text-xs text-slate-500">{s.email}</p>
                    </td>
                    <td className="px-5 py-3 text-slate-600">{s.class} · {s.section}</td>
                    <td className="px-5 py-3">
                      <p className="text-slate-700">{s.guardian_name}</p>
                      <p className="text-xs text-slate-500">{s.guardian_phone}</p>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${s.is_active ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                        {s.is_active ? "চালু" : "বন্ধ"}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      <button onClick={() => openEdit(s)} className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 hover:bg-slate-50 mr-2">সম্পাদনা</button>
                      <button onClick={() => toggleStatus(s)}
                        className={`px-3 py-1.5 text-xs rounded-lg border ${s.is_active ? "border-red-200 text-red-600 hover:bg-red-50" : "border-green-200 text-green-600 hover:bg-green-50"}`}>
                        {s.is_active ? "বন্ধ করুন" : "চালু করুন"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100 text-sm text-slate-500">
          <span>মোট {meta.total} জন · page {meta.current_page}/{meta.last_page}</span>
          <div className="flex gap-2">
            <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40">← আগের</button>
            <button disabled={page >= meta.last_page} onClick={() => setPage(page + 1)} className="px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40">পরের →</button>
          </div>
        </div>
      </div>

      {showModal && (
        <StudentFormModal student={editing} classes={classes} onClose={() => setShowModal(false)} onSaved={handleSaved} />
      )}
    </div>
  );
}