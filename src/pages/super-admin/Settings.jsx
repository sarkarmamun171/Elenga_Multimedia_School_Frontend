import { useEffect, useState } from "react";
import api from "../../api/axios";

const empty = { name: "", address: "", phone: "", email: "", established_year: "" };

export default function Settings() {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null); // { type, text }

  useEffect(() => {
    api.get("/super-admin/settings")
      .then((res) => {
        const s = res.data.settings;
        // null মান input-এ দিলে React warning দেয়, তাই "" করা
        setForm({
          name: s.name ?? "",
          address: s.address ?? "",
          phone: s.phone ?? "",
          email: s.email ?? "",
          established_year: s.established_year ?? "",
        });
      })
      .catch(() => setNotice({ type: "error", text: "তথ্য আনা যায়নি।" }))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    setNotice(null);
    try {
      const res = await api.put("/super-admin/settings", form);
      setNotice({ type: "ok", text: res.data.message });
    } catch (err) {
      if (err.response?.status === 422) setErrors(err.response.data.errors || {});
      else setNotice({ type: "error", text: err.response?.data?.message || "সংরক্ষণ হয়নি।" });
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full border border-slate-300 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500";

  const fields = [
    { name: "name", label: "স্কুলের নাম", type: "text", required: true },
    { name: "address", label: "ঠিকানা", type: "text" },
    { name: "phone", label: "ফোন", type: "text" },
    { name: "email", label: "Email", type: "email" },
    { name: "established_year", label: "প্রতিষ্ঠার বছর", type: "number" },
  ];

  if (loading) return <div className="p-6 text-slate-500">লোড হচ্ছে...</div>;

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">School Settings</h2>
        <p className="text-sm text-slate-500">স্কুলের সাধারণ তথ্য</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
        {notice && (
          <div className={`p-3 rounded-lg text-sm ${notice.type === "ok" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>
            {notice.text}
          </div>
        )}

        {fields.map((f) => (
          <div key={f.name}>
            <label className="block text-sm font-medium text-slate-700 mb-1">{f.label}</label>
            <input
              type={f.type}
              name={f.name}
              value={form[f.name]}
              onChange={handleChange}
              required={f.required}
              className={inputClass}
            />
            {errors[f.name] && <p className="text-xs text-red-600 mt-1">{errors[f.name][0]}</p>}
          </div>
        ))}

        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:opacity-60"
        >
          {saving ? "সংরক্ষণ হচ্ছে..." : "সংরক্ষণ করুন"}
        </button>
      </form>
    </div>
  );
}