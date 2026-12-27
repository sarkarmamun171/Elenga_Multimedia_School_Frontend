import { useState } from "react";
import api from "../api/axios";

const inputClass =
  "w-full border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500";

export default function NoticeFormModal({ notice, classes, onClose, onSaved }) {
  const editing = Boolean(notice);
  const [form, setForm] = useState({
    title: notice?.title || "",
    body: notice?.body || "",
    audience: notice?.audience || "all",
    school_class_id: notice?.school_class_id || "",
    is_pinned: notice?.is_pinned || false,
    show_on_website: notice?.show_on_website || false,
    expires_on: notice?.expires_on || "",
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const change = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    setMessage("");

    const payload = {
      ...form,
      school_class_id: form.audience === "class" ? form.school_class_id : null,
      expires_on: form.expires_on || null,
      show_on_website: form.audience === "all" && form.show_on_website,
    };

    try {
      const res = editing
        ? await api.put(`/admin/notices/${notice.id}`, payload)
        : await api.post("/admin/notices", payload);
      onSaved(res.data.message);
    } catch (err) {
      if (err.response?.status === 422 && err.response.data.errors) {
        setErrors(err.response.data.errors);
      } else {
        setMessage(err.response?.data?.message || "কিছু একটা ভুল হয়েছে।");
      }
    } finally {
      setSaving(false);
    }
  };

  const err = (name) =>
    errors[name] && <p className="text-xs text-red-600 mt-1">{errors[name][0]}</p>;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 grid place-items-center p-4 overflow-y-auto">
      <form onSubmit={submit} className="w-full max-w-lg bg-white rounded-2xl p-6 shadow-xl my-8">
        <h3 className="text-lg font-bold text-slate-800">{editing ? "নোটিশ সম্পাদনা" : "নতুন নোটিশ"}</h3>

        {message && <div className="mt-4 p-3 rounded-lg bg-red-50 text-red-600 text-sm">{message}</div>}

        <div className="mt-4 space-y-3">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">শিরোনাম</label>
            <input name="title" value={form.title} onChange={change} className={inputClass} />
            {err("title")}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">বিস্তারিত</label>
            <textarea name="body" rows="5" value={form.body} onChange={change} className={inputClass} />
            {err("body")}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">কাদের জন্য</label>
              <select name="audience" value={form.audience} onChange={change} className={inputClass}>
                <option value="all">সবাই</option>
                <option value="student">শুধু Student</option>
                <option value="staff">শুধু Staff</option>
                <option value="class">নির্দিষ্ট Class</option>
              </select>
              {err("audience")}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">মেয়াদ (ঐচ্ছিক)</label>
              <input type="date" name="expires_on" min={new Date().toISOString().slice(0, 10)}
                value={form.expires_on} onChange={change} className={inputClass} />
              {err("expires_on")}
            </div>
          </div>

          {form.audience === "class" && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Class</label>
              <select name="school_class_id" value={form.school_class_id} onChange={change} className={inputClass}>
                <option value="">-- Class বাছুন --</option>
                {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              {err("school_class_id")}
            </div>
          )}

          <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input type="checkbox" name="is_pinned" checked={form.is_pinned} onChange={change} className="w-4 h-4" />
            📌 উপরে পিন করে রাখুন
          </label>
          {form.audience === "all" && (
          <label className="flex items-start gap-2 text-sm text-slate-700 cursor-pointer">
            <input type="checkbox" name="show_on_website" checked={form.show_on_website}
              onChange={change} className="w-4 h-4 mt-0.5" />
            <span>
              🌐 ওয়েবসাইটেও দেখাও
              <span className="block text-xs text-slate-400">লগইন ছাড়া সবাই দেখতে পাবে। শুধু "সবাই"-এর নোটিশে এটা সম্ভব।</span>
                </span>
              </label>
            )}
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50">বাতিল</button>
          <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-60">
            {saving ? "সংরক্ষণ হচ্ছে..." : editing ? "হালনাগাদ" : "প্রকাশ করুন"}
          </button>
        </div>
      </form>
    </div>
  );
}