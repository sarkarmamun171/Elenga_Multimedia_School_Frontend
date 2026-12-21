import { useState } from "react";
import api from "../api/axios";

const inputClass =
  "w-full border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500";

// label + input + error, ফাইলের বাইরে বলে focus হারায় না
function Field({ label, error, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
      {children}
      {error && <p className="text-xs text-red-600 mt-1">{error[0]}</p>}
    </div>
  );
}

export default function StaffFormModal({ staff, onClose, onSaved }) {
  const isEdit = Boolean(staff);

  const [form, setForm] = useState({
    name: staff?.name || "",
    email: staff?.email || "",
    password: "",
    type: staff?.type || "teacher",
    designation: staff?.designation || "",
    phone: staff?.phone || "",
    qualification: staff?.qualification || "",
    salary: staff?.salary ?? "",
    joining_date: staff?.joining_date || new Date().toISOString().slice(0, 10),
    date_of_birth: staff?.date_of_birth || "",
    gender: staff?.gender || "",
    address: staff?.address || "",
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    setMessage("");
    try {
      if (isEdit) await api.put(`/admin/staff/${staff.id}`, form);
      else await api.post("/admin/staff", form);
      onSaved();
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

  return (
    <div className="fixed inset-0 z-50 bg-black/50 grid place-items-center p-4 overflow-y-auto">
      <form onSubmit={handleSubmit} className="w-full max-w-2xl bg-white rounded-2xl p-6 shadow-xl my-8">
        <h3 className="text-lg font-bold text-slate-800 mb-5">
          {isEdit ? "কর্মী সম্পাদনা" : "নতুন কর্মী যুক্ত করুন"}
        </h3>

        {message && <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-600 text-sm">{message}</div>}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="নাম" error={errors.name}>
            <input name="name" value={form.name} onChange={handleChange} className={inputClass} required />
          </Field>
          <Field label="Email (login-এর জন্য)" error={errors.email}>
            <input type="email" name="email" value={form.email} onChange={handleChange} className={inputClass} required />
          </Field>
          <Field label={isEdit ? "Password (বদলাতে না চাইলে খালি)" : "Password"} error={errors.password}>
            <input type="password" name="password" value={form.password} onChange={handleChange}
              className={inputClass} required={!isEdit} />
          </Field>
          <Field label="ধরন" error={errors.type}>
            <select name="type" value={form.type} onChange={handleChange} className={inputClass}>
              <option value="teacher">শিক্ষক</option>
              <option value="office">অফিস কর্মী</option>
            </select>
          </Field>

          <Field label="পদবি" error={errors.designation}>
            <input name="designation" value={form.designation} onChange={handleChange} className={inputClass} required />
          </Field>
          <Field label="ফোন" error={errors.phone}>
            <input name="phone" value={form.phone} onChange={handleChange} className={inputClass} required />
          </Field>

          <Field label="শিক্ষাগত যোগ্যতা" error={errors.qualification}>
            <input name="qualification" value={form.qualification} onChange={handleChange} className={inputClass} />
          </Field>
          <Field label="বেতন (৳)" error={errors.salary}>
            <input type="number" name="salary" value={form.salary} onChange={handleChange} className={inputClass} />
          </Field>

          <Field label="যোগদানের তারিখ" error={errors.joining_date}>
            <input type="date" name="joining_date" value={form.joining_date} onChange={handleChange} className={inputClass} required />
          </Field>
          <Field label="জন্মতারিখ" error={errors.date_of_birth}>
            <input type="date" name="date_of_birth" value={form.date_of_birth} onChange={handleChange} className={inputClass} />
          </Field>

          <Field label="লিঙ্গ" error={errors.gender}>
            <select name="gender" value={form.gender} onChange={handleChange} className={inputClass}>
              <option value="">-- বেছে নিন --</option>
              <option value="male">পুরুষ</option>
              <option value="female">নারী</option>
              <option value="other">অন্যান্য</option>
            </select>
          </Field>
          <Field label="ঠিকানা" error={errors.address}>
            <input name="address" value={form.address} onChange={handleChange} className={inputClass} />
          </Field>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50">বাতিল</button>
          <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-60">
            {saving ? "সংরক্ষণ হচ্ছে..." : "সংরক্ষণ"}
          </button>
        </div>
      </form>
    </div>
  );
}