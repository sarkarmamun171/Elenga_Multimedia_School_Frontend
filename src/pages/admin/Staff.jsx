import { useCallback, useEffect, useState } from "react";
import api from "../../api/axios";
import StaffFormModal from "../../components/StaffFormModal";

const typeLabel = { teacher: "শিক্ষক", office: "অফিস কর্মী" };
const typeBadge = { teacher: "bg-purple-100 text-purple-700", office: "bg-teal-100 text-teal-700" };

export default function Staff() {
  const [list, setList] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [page, setPage] = useState(1);

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);

  const fetchStaff = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/admin/staff", { params: { search, type, page } });
      setList(res.data.staff);
      setMeta(res.data.meta);
    } catch (err) {
      setError(err.response?.data?.message || "তালিকা আনা যায়নি।");
    } finally {
      setLoading(false);
    }
  }, [search, type, page]);

  useEffect(() => {
    const t = setTimeout(fetchStaff, 400);
    return () => clearTimeout(t);
  }, [fetchStaff]);

  const openCreate = () => { setEditing(null); setShowModal(true); };
  const openEdit = (s) => { setEditing(s); setShowModal(true); };
  const handleSaved = () => { setShowModal(false); fetchStaff(); };

  const toggleStatus = async (s) => {
    const action = s.is_active ? "বন্ধ" : "চালু";
    if (!window.confirm(`${s.name}-এর account ${action} করবেন?`)) return;
    try {
      await api.patch(`/admin/staff/${s.id}/toggle-status`);
      fetchStaff();
    } catch (err) {
      alert(err.response?.data?.message || "কাজটি করা যায়নি।");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Teachers & Staff</h2>
          <p className="text-sm text-slate-500">শিক্ষক ও অফিস কর্মী পরিচালনা</p>
        </div>
        <button onClick={openCreate} className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 shadow">
          ➕ নতুন কর্মী
        </button>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-3">
        <input
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="🔎 নাম, email, পদবি বা ফোন"
          className="border border-slate-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select value={type} onChange={(e) => { setType(e.target.value); setPage(1); }}
          className="border border-slate-300 rounded-xl px-4 py-2.5 text-sm">
          <option value="">সব ধরন</option>
          <option value="teacher">শিক্ষক</option>
          <option value="office">অফিস কর্মী</option>
        </select>
      </div>

      {error && <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm">{error}</div>}

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-left">
              <tr>
                <th className="px-5 py-3 font-medium">নাম</th>
                <th className="px-5 py-3 font-medium">ধরন</th>
                <th className="px-5 py-3 font-medium">পদবি</th>
                <th className="px-5 py-3 font-medium">ফোন</th>
                <th className="px-5 py-3 font-medium">অবস্থা</th>
                <th className="px-5 py-3 font-medium text-right">কাজ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan="6" className="px-5 py-10 text-center text-slate-400">লোড হচ্ছে...</td></tr>
              ) : list.length === 0 ? (
                <tr><td colSpan="6" className="px-5 py-10 text-center text-slate-400">কোনো কর্মী পাওয়া যায়নি</td></tr>
              ) : (
                list.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3">
                      <p className="font-medium text-slate-800">{s.name}</p>
                      <p className="text-xs text-slate-500">{s.email}</p>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${typeBadge[s.type]}`}>
                        {typeLabel[s.type]}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-slate-700">{s.designation}</td>
                    <td className="px-5 py-3 text-slate-600">{s.phone}</td>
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

      {showModal && <StaffFormModal staff={editing} onClose={() => setShowModal(false)} onSaved={handleSaved} />}
    </div>
  );
}