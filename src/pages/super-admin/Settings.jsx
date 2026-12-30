import { useEffect, useState } from "react";
import api from "../../api/axios";

const empty = {
  name: "", address: "", phone: "", email: "", established_year: "",
  school_code: "ELG", tagline: "", about_text: "",
  principal_name: "", principal_message: "", facebook_url: "",
  show_results_on_website: false,
};

const basic = [
  { name: "name", label: "স্কুলের নাম", type: "text", required: true },
  { name: "address", label: "ঠিকানা", type: "text" },
  { name: "phone", label: "ফোন", type: "text" },
  { name: "email", label: "Email", type: "email" },
  { name: "established_year", label: "প্রতিষ্ঠার বছর", type: "number" },
  { name: "school_code", label: "স্কুল কোড (Student ID-র শুরুতে বসে)", type: "text", help: "যেমন ELG → ELG-2026-0001। বদলালে শুধু নতুন Student-দের ID-তে প্রভাব পড়বে।" },
];

const website = [
  { name: "tagline", label: "Slogan (Home Page-এর শিরোনামের নিচে)", type: "text" },
  { name: "about_text", label: "স্কুলের পরিচিতি", type: "textarea", rows: 5 },
  { name: "principal_name", label: "অধ্যক্ষের নাম", type: "text" },
  { name: "principal_message", label: "অধ্যক্ষের বাণী", type: "textarea", rows: 5 },
  { name: "facebook_url", label: "Facebook পেজের লিংক", type: "url" },
];

const inputClass =
  "w-full border border-slate-300 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500";

export default function Settings() {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    api.get("/super-admin/settings")
      .then((res) => {
        const s = res.data.settings;
        // null মান input-এ দিলে React warning দেয়, তাই "" করা
        const filled = {};
        Object.keys(empty).forEach((k) => { filled[k] = s[k] ?? empty[k]; });
        // database থেকে 1/0 আসতে পারে, চেকবক্সের জন্য true/false
        filled.show_results_on_website = Boolean(s.show_results_on_website);
        setForm(filled);
      })
      .catch(() => setNotice({ type: "error", text: "তথ্য আনা যায়নি।" }))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // চেকবক্সের মান value থেকে নয়, checked থেকে আসে
  const handleToggle = (e) => setForm({ ...form, [e.target.name]: e.target.checked });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    setNotice(null);
    try {
      const res = await api.put("/super-admin/settings", form);
      setNotice({ type: "ok", text: res.data.message });
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors || {});
        setNotice({ type: "error", text: "কিছু ঘরে ভুল আছে, নিচে লাল লেখাগুলো দেখুন।" });
      } else {
        setNotice({ type: "error", text: err.response?.data?.message || "সংরক্ষণ হয়নি।" });
      }
    } finally {
      setSaving(false);
    }
  };

  // component নয়, শুধু JSX ফেরত দেয়, তাই টাইপ করার সময় focus হারায় না
  const renderField = (f) => (
    <div key={f.name}>
      <label className="block text-sm font-medium text-slate-700 mb-1">{f.label}</label>
      {f.type === "textarea" ? (
        <textarea name={f.name} rows={f.rows} value={form[f.name]} onChange={handleChange} className={inputClass} />
      ) : (
        <input type={f.type} name={f.name} value={form[f.name]} onChange={handleChange}
          required={f.required} className={inputClass} />
      )}
      {f.help && <p className="text-xs text-slate-400 mt-1">{f.help}</p>}
      {errors[f.name] && <p className="text-xs text-red-600 mt-1">{errors[f.name][0]}</p>}
    </div>
  );

  if (loading) return <div className="p-6 text-slate-500">লোড হচ্ছে...</div>;

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">School Settings</h2>
        <p className="text-sm text-slate-500">স্কুলের তথ্য ও ওয়েবসাইটের বিষয়বস্তু</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {notice && (
          <div className={`p-3 rounded-lg text-sm ${notice.type === "ok" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>
            {notice.text}
          </div>
        )}

        <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
          <h3 className="font-bold text-slate-800">🏫 মূল তথ্য</h3>
          {basic.map(renderField)}
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
          <h3 className="font-bold text-slate-800">🌐 ওয়েবসাইটের তথ্য</h3>
          <p className="text-xs text-slate-400 -mt-2">এগুলো লগইন ছাড়া সবাই Home ও পরিচিতি পাতায় দেখবে।</p>
          {website.map(renderField)}
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-3">
          <h3 className="font-bold text-slate-800">📋 ফল প্রকাশ</h3>
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              name="show_results_on_website"
              checked={form.show_results_on_website}
              onChange={handleToggle}
              className="mt-1 h-4 w-4 accent-indigo-600"
            />
            <span>
              <span className="block text-sm font-medium text-slate-700">Website-এ ফল দেখার সুবিধা চালু রাখুন</span>
              <span className="block text-xs text-slate-400 mt-0.5">
                চালু থাকলে অভিভাবক Class, Roll ও নিজের মোবাইল নম্বর দিয়ে প্রকাশিত ফল দেখতে পারবেন।
                ফল দেখার সময় পেরোলে এটি বন্ধ করে রাখুন।
              </span>
            </span>
          </label>
          {errors.show_results_on_website && (
            <p className="text-xs text-red-600">{errors.show_results_on_website[0]}</p>
          )}
        </div>

        <button type="submit" disabled={saving}
          className="px-6 py-2.5 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:opacity-60">
          {saving ? "সংরক্ষণ হচ্ছে..." : "সংরক্ষণ করুন"}
        </button>
      </form>
    </div>
  );
}