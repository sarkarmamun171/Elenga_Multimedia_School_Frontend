import { useCallback, useEffect, useState } from "react";
import api from "../../api/axios";

export default function Sessions() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: "", start_date: "", end_date: "" });
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    api.get("/super-admin/sessions")
      .then((res) => setSessions(res.data.sessions))
      .catch(() => setNotice({ type: "error", text: "তালিকা আনা যায়নি।" }))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    setNotice(null);
    try {
      const res = await api.post("/super-admin/sessions", form);
      setNotice({ type: "ok", text: res.data.message });
      setForm({ name: "", start_date: "", end_date: "" });
      load();
    } catch (err) {
      if (err.response?.status === 422) setErrors(err.response.data.errors || {});
      else setNotice({ type: "error", text: err.response?.data?.message || "তৈরি হয়নি।" });
    } finally {
      setSaving(false);
    }
  };

  const setCurrent = async (s) => {
    if (!window.confirm(`${s.name}-কে চলতি session করবেন?`)) return;
    try {
      await api.patch(`/super-admin/sessions/${s.id}/set-current`);
      load();
    } catch (err) {
      setNotice({ type: "error", text: err.response?.data?.message || "করা যায়নি।" });
    }
  };

  const inputClass =
    "w-full border border-slate-300 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Academic Session</h2>
        <p className="text-sm text-slate-500">শিক্ষাবর্ষ পরিচালনা। একসাথে একটাই চলতি থাকবে।</p>
      </div>

      {notice && (
        <div className={`p-3 rounded-lg text-sm ${notice.type === "ok" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>
          {notice.text}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* নতুন Session */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4 h-fit">
          <h3 className="font-bold text-slate-800">নতুন Session</h3>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">নাম</label>
            <input name="name" value={form.name} onChange={handleChange} placeholder="2026" className={inputClass} required />
            {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name[0]}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">শুরুর তারিখ</label>
            <input type="date" name="start_date" value={form.start_date} onChange={handleChange} className={inputClass} required />
            {errors.start_date && <p className="text-xs text-red-600 mt-1">{errors.start_date[0]}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">শেষের তারিখ</label>
            <input type="date" name="end_date" value={form.end_date} onChange={handleChange} className={inputClass} required />
            {errors.end_date && <p className="text-xs text-red-600 mt-1">{errors.end_date[0]}</p>}
          </div>
          <button type="submit" disabled={saving} className="w-full py-2.5 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:opacity-60">
            {saving ? "তৈরি হচ্ছে..." : "তৈরি করুন"}
          </button>
        </form>

        {/* তালিকা */}
        <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-left">
              <tr>
                <th className="px-5 py-3 font-medium">Session</th>
                <th className="px-5 py-3 font-medium">সময়কাল</th>
                <th className="px-5 py-3 font-medium">অবস্থা</th>
                <th className="px-5 py-3 font-medium text-right">কাজ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan="4" className="px-5 py-10 text-center text-slate-400">লোড হচ্ছে...</td></tr>
              ) : sessions.length === 0 ? (
                <tr><td colSpan="4" className="px-5 py-10 text-center text-slate-400">এখনো কোনো session নেই</td></tr>
              ) : (
                sessions.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3 font-semibold text-slate-800">{s.name}</td>
                    <td className="px-5 py-3 text-slate-500">{s.start_date} → {s.end_date}</td>
                    <td className="px-5 py-3">
                      {s.is_current ? (
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-green-100 text-green-700">● চলতি</span>
                      ) : (
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-500">অতীত/ভবিষ্যৎ</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {!s.is_current && (
                        <button onClick={() => setCurrent(s)} className="px-3 py-1.5 text-xs rounded-lg border border-indigo-200 text-indigo-600 hover:bg-indigo-50">
                          চলতি করুন
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}