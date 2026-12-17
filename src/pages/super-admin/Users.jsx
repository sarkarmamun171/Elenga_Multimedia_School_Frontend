import { useCallback, useEffect, useState } from "react";
import api from "../../api/axios";
import UserFormModal from "../../components/UserFormModal";
import { roleLabels } from "../../config/roles";

const roleBadge = {
  super_admin: "bg-indigo-100 text-indigo-700",
  admin: "bg-blue-100 text-blue-700",
  staff: "bg-teal-100 text-teal-700",
  student: "bg-orange-100 text-orange-700",
};

export default function Users() {
  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [counts, setCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // filter ও page
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  // modal: null = বন্ধ, {} = নতুন, user object = সম্পাদনা
  const [modalUser, setModalUser] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // Laravel থেকে তালিকা আনা
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/super-admin/users", {
        params: { search, role, status, page },
      });
      setUsers(res.data.data);
      setMeta(res.data.meta);
      setCounts(res.data.counts);
    } catch (err) {
      setError(err.response?.data?.message || "তালিকা আনা যায়নি।");
    } finally {
      setLoading(false);
    }
  }, [search, role, status, page]);

  // search-এ প্রতি অক্ষরে request না গিয়ে ০.৪ সেকেন্ড থেমে যাবে
  useEffect(() => {
    const timer = setTimeout(fetchUsers, 400);
    return () => clearTimeout(timer);
  }, [fetchUsers]);

  // filter বদলালে প্রথম page-এ ফেরা
  const changeFilter = (setter) => (e) => {
    setter(e.target.value);
    setPage(1);
  };

  const openCreate = () => {
    setModalUser(null);
    setShowModal(true);
  };

  const openEdit = (user) => {
    setModalUser(user);
    setShowModal(true);
  };

  const handleSaved = () => {
    setShowModal(false);
    fetchUsers();
  };

  const toggleStatus = async (user) => {
    const action = user.is_active ? "বন্ধ" : "চালু";
    if (!window.confirm(`${user.name}-এর account ${action} করবেন?`)) return;
    try {
      await api.patch(`/super-admin/users/${user.id}/toggle-status`);
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || "কাজটি করা যায়নি।");
    }
  };

  const summary = [
    { label: "Admin", key: "admin", color: "bg-blue-50 text-blue-700" },
    { label: "Staff", key: "staff", color: "bg-teal-50 text-teal-700" },
    { label: "Student", key: "student", color: "bg-orange-50 text-orange-700" },
  ];

  return (
    <div className="space-y-6">
      {/* শিরোনাম + নতুন button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">User Management</h2>
          <p className="text-sm text-slate-500">Admin, Staff ও Student account পরিচালনা</p>
        </div>
        <button
          onClick={openCreate}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 shadow"
        >
          ➕ নতুন User
        </button>
      </div>

      {/* সংখ্যা */}
      <div className="grid grid-cols-3 gap-4">
        {summary.map((s) => (
          <div key={s.key} className={`rounded-2xl p-4 ${s.color}`}>
            <p className="text-sm">{s.label}</p>
            <p className="text-2xl font-bold">{counts[s.key] ?? 0}</p>
          </div>
        ))}
      </div>

      {/* Search + Filter */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-3">
        <input
          value={search}
          onChange={changeFilter(setSearch)}
          placeholder="🔎 নাম বা email দিয়ে খুঁজুন"
          className="border border-slate-300 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <select value={role} onChange={changeFilter(setRole)} className="border border-slate-300 rounded-xl px-4 py-2.5">
          <option value="">সব Role</option>
          <option value="admin">Admin</option>
          <option value="staff">Staff</option>
          <option value="student">Student</option>
        </select>
        <select value={status} onChange={changeFilter(setStatus)} className="border border-slate-300 rounded-xl px-4 py-2.5">
          <option value="">সব অবস্থা</option>
          <option value="active">চালু</option>
          <option value="inactive">বন্ধ</option>
        </select>
      </div>

      {error && <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm">{error}</div>}

      {/* তালিকা */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-left">
              <tr>
                <th className="px-5 py-3 font-medium">নাম</th>
                <th className="px-5 py-3 font-medium">Role</th>
                <th className="px-5 py-3 font-medium">অবস্থা</th>
                <th className="px-5 py-3 font-medium">তৈরি</th>
                <th className="px-5 py-3 font-medium text-right">কাজ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan="5" className="px-5 py-10 text-center text-slate-400">লোড হচ্ছে...</td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan="5" className="px-5 py-10 text-center text-slate-400">কোনো User পাওয়া যায়নি</td></tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3">
                      <p className="font-medium text-slate-800">{u.name}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${roleBadge[u.role]}`}>
                        {roleLabels[u.role]}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${u.is_active ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                        {u.is_active ? "চালু" : "বন্ধ"}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-slate-500">{u.created_at}</td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      {u.role === "super_admin" ? (
                        <span className="text-xs text-slate-400">সুরক্ষিত</span>
                      ) : (
                        <>
                          <button onClick={() => openEdit(u)} className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 hover:bg-slate-50 mr-2">
                            সম্পাদনা
                          </button>
                          <button
                            onClick={() => toggleStatus(u)}
                            className={`px-3 py-1.5 text-xs rounded-lg border ${u.is_active ? "border-red-200 text-red-600 hover:bg-red-50" : "border-green-200 text-green-600 hover:bg-green-50"}`}
                          >
                            {u.is_active ? "বন্ধ করুন" : "চালু করুন"}
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Page */}
        <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100 text-sm text-slate-500">
          <span>মোট {meta.total} জন · page {meta.current_page}/{meta.last_page}</span>
          <div className="flex gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40"
            >
              ← আগের
            </button>
            <button
              disabled={page >= meta.last_page}
              onClick={() => setPage(page + 1)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40"
            >
              পরের →
            </button>
          </div>
        </div>
      </div>

      {showModal && (
        <UserFormModal user={modalUser} onClose={() => setShowModal(false)} onSaved={handleSaved} />
      )}
    </div>
  );
}