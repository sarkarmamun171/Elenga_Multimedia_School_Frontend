import { useCallback, useEffect, useState } from "react";
import api from "../api/axios";
import { taka } from "../utils/format";

const inputClass =
  "w-full border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500";

const empty = { school_class_id: "", name: "", amount: "", frequency: "monthly", due_day: 10 };

export default function FeeStructures() {
  const [classes, setClasses] = useState([]);
  const [items, setItems] = useState([]);
  const [session, setSession] = useState(null);
  const [filterClass, setFilterClass] = useState("");
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    api.get("/admin/fee-structures", { params: { class_id: filterClass } })
      .then((r) => { setItems(r.data.fee_structures); setSession(r.data.session); })
      .catch(() => setNotice({ type: "error", text: "তালিকা আনা যায়নি।" }));
  }, [filterClass]);

  useEffect(() => { api.get("/admin/classes").then((r) => setClasses(r.data.classes)).catch(() => {}); }, []);
  useEffect(() => { load(); }, [load]);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true); setErrors({}); setNotice(null);
    try {
      const res = editingId
        ? await api.put(`/admin/fee-structures/${editingId}`, form)
        : await api.post("/admin/fee-structures", form);
      setNotice({ type: "ok", text: res.data.message });
      setForm(empty); setEditingId(null);
      load();
    } catch (err) {
      if (err.response?.status === 422 && err.response.data.errors) setErrors(err.response.data.errors);
      else setNotice({ type: "error", text: err.response?.data?.message || "সংরক্ষণ হয়নি।" });
    } finally { setSaving(false); }
  };

  const startEdit = (f) => {
    setEditingId(f.id);
    setForm({ school_class_id: f.school_class_id, name: f.name, amount: f.amount, frequency: f.frequency, due_day: f.due_day });
    setErrors({}); setNotice(null);
  };

  const remove = async (f) => {
    if (!window.confirm(`${f.school_class.name} — ${f.name} মুছবেন?`)) return;
    try {
      const res = await api.delete(`/admin/fee-structures/${f.id}`);
      setNotice({ type: "ok", text: res.data.message });
      load();
    } catch (err) {
      setNotice({ type: "error", text: err.response?.data?.message || "মোছা যায়নি।" });
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
      <form onSubmit={submit} className="bg-white rounded-2xl p-5 border border-slate-200 space-y-3 h-fit">
        <h3 className="font-bold text-slate-800">{editingId ? "ফি সম্পাদনা" : "নতুন ফি"}</h3>
        <p className="text-xs text-slate-500">{session ? `Session: ${session}` : "⚠️ চলতি Session নেই"}</p>

        <div>
          <select name="school_class_id" value={form.school_class_id} onChange={change} className={inputClass} required>
            <option value="">-- Class --</option>
            {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          {errors.school_class_id && <p className="text-xs text-red-600 mt-1">{errors.school_class_id[0]}</p>}
        </div>
        <div>
          <input name="name" value={form.name} onChange={change} placeholder="মাসিক বেতন" className={inputClass} required />
          {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name[0]}</p>}
        </div>
        <div>
          <input type="number" name="amount" value={form.amount} onChange={change} placeholder="টাকা" className={inputClass} required />
          {errors.amount && <p className="text-xs text-red-600 mt-1">{errors.amount[0]}</p>}
        </div>
        <div>
          <select name="frequency" value={form.frequency} onChange={change} className={inputClass}>
            <option value="monthly">প্রতি মাসে</option>
            <option value="once">একবার (যেমন ভর্তি ফি)</option>
          </select>
          {errors.frequency && <p className="text-xs text-red-600 mt-1">{errors.frequency[0]}</p>}
        </div>
        <div>
          <label className="text-xs text-slate-500">মাসের কত তারিখের মধ্যে জমা (১–২৮)</label>
          <input type="number" min="1" max="28" name="due_day" value={form.due_day} onChange={change} className={inputClass} />
          {errors.due_day && <p className="text-xs text-red-600 mt-1">{errors.due_day[0]}</p>}
        </div>

        <div className="flex gap-2">
          <button disabled={saving} className="flex-1 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-60">
            {editingId ? "হালনাগাদ" : "➕ যোগ করুন"}
          </button>
          {editingId && (
            <button type="button" onClick={() => { setEditingId(null); setForm(empty); setErrors({}); }}
              className="px-4 rounded-xl border border-slate-200 text-slate-600 text-sm">বাতিল</button>
          )}
        </div>
      </form>

      <div className="xl:col-span-2 space-y-3">
        {notice && (
          <div className={`p-3 rounded-lg text-sm ${notice.type === "ok" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>{notice.text}</div>
        )}

        <select value={filterClass} onChange={(e) => setFilterClass(e.target.value)}
          className="border border-slate-300 rounded-xl px-4 py-2.5 text-sm">
          <option value="">সব Class</option>
          {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>

        <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-left">
              <tr>
                <th className="px-5 py-3 font-medium">Class</th>
                <th className="px-5 py-3 font-medium">ফি</th>
                <th className="px-5 py-3 font-medium text-right">টাকা</th>
                <th className="px-5 py-3 font-medium">ধরন</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.length === 0 && <tr><td colSpan="5" className="px-5 py-10 text-center text-slate-400">কোনো ফি নির্ধারণ করা নেই</td></tr>}
              {items.map((f) => (
                <tr key={f.id}>
                  <td className="px-5 py-3 text-slate-600">{f.school_class.name}</td>
                  <td className="px-5 py-3 font-medium text-slate-800">{f.name}</td>
                  <td className="px-5 py-3 text-right">{taka(f.amount)}</td>
                  <td className="px-5 py-3 text-slate-600">{f.frequency === "monthly" ? `মাসিক (${f.due_day} তারিখ)` : "একবার"}</td>
                  <td className="px-5 py-3 text-right whitespace-nowrap">
                    <button onClick={() => startEdit(f)} className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 hover:bg-slate-50 mr-2">সম্পাদনা</button>
                    <button onClick={() => remove(f)} className="px-3 py-1.5 text-xs rounded-lg border border-red-200 text-red-600 hover:bg-red-50">মুছুন</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-400">ফি বদলালে আগে তৈরি হওয়া বিলের টাকা বদলায় না, শুধু নতুন বিলে নতুন টাকা যায়।</p>
      </div>
    </div>
  );
}