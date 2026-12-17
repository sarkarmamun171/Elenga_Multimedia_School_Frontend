import { useState } from "react";
import api from "../api/axios";

const roleOptions = [
  { value: "admin", label: "Admin" },
  { value: "staff", label: "Staff" },
  { value: "student", label: "Student" },
];

export default function UserFormModal({ user, onClose, onSaved }) {
  const isEdit = Boolean(user);

  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    password: "",
    role: user?.role || "student",
  });
  const [errors, setErrors] = useState({}); // field অনুযায়ী error
  const [message, setMessage] = useState(""); // সাধারণ error
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    setMessage("");

    try {
      // সম্পাদনা হলে PUT, নতুন হলে POST
      if (isEdit) {
        await api.put(`/super-admin/users/${user.id}`, form);
      } else {
        await api.post("/super-admin/users", form);
      }
      onSaved(); // তালিকা আবার আনতে বলা
    } catch (err) {
      if (err.response?.status === 422) {
        // Laravel validation error: { errors: { email: ["..."] } }
        setErrors(err.response.data.errors || {});
      } else {
        setMessage(err.response?.data?.message || "কিছু একটা ভুল হয়েছে।");
      }
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full border border-slate-300 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500";

  return (
    <div className="fixed inset-0 z-50 bg-black/50 grid place-items-center p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white rounded-2xl p-6 shadow-xl"
      >
        <h3 className="text-lg font-bold text-slate-800 mb-5">
          {isEdit ? "User সম্পাদনা" : "নতুন User তৈরি"}
        </h3>

        {message && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-600 text-sm">{message}</div>
        )}

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">নাম</label>
            <input name="name" value={form.name} onChange={handleChange} className={inputClass} required />
            {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name[0]}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input type="email" name="email" value={form.email} onChange={handleChange} className={inputClass} required />
            {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email[0]}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Password {isEdit && <span className="text-slate-400 font-normal">(বদলাতে না চাইলে খালি রাখুন)</span>}
            </label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              className={inputClass}
              required={!isEdit}
              minLength={isEdit ? undefined : 8}
            />
            {errors.password && <p className="text-xs text-red-600 mt-1">{errors.password[0]}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
            <select name="role" value={form.role} onChange={handleChange} className={inputClass}>
              {roleOptions.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
            {errors.role && <p className="text-xs text-red-600 mt-1">{errors.role[0]}</p>}
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50">
            বাতিল
          </button>
          <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:opacity-60">
            {saving ? "সংরক্ষণ হচ্ছে..." : "সংরক্ষণ"}
          </button>
        </div>
      </form>
    </div>
  );
}