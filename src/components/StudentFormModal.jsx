import { useState } from "react";
import api from "../api/axios";

const inputClass =
  "w-full border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500";

export default function StudentFormModal({ student, classes, onClose, onSaved }) {
  const isEdit = Boolean(student);

  const [form, setForm] = useState({
    name: student?.name || "",
    email: student?.email || "",
    password: "",
    school_class_id: student?.school_class_id || "",
    section_id: student?.section_id || "",
    roll: student?.roll || "",
    guardian_name: student?.guardian_name || "",
    guardian_phone: student?.guardian_phone || "",
    date_of_birth: student?.date_of_birth || "",
    gender: student?.gender || "",
    address: student?.address || "",
    admission_date: student?.admission_date || new Date().toISOString().slice(0, 10),
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  // নির্বাচিত Class-এর Section-গুলো (Class বদলালে নিজে থেকে বদলায়)
  const sections = classes.find((c) => String(c.id) === String(form.school_class_id))?.sections || [];

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // Class বদলালে আগের Section মুছে দেওয়া, নইলে ভুল জুটি যেত
  const handleClassChange = (e) =>
    setForm({ ...form, school_class_id: e.target.value, section_id: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    setMessage("");
    try {
      if (isEdit) await api.put(`/admin/students/${student.id}`, form);
      else await api.post("/admin/students", form);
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

  // এক লাইনে label + input + error
  const Field = ({ label, name, children }) => (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
      {children}
      {errors[name] && <p className="text-xs text-red-600 mt-1">{errors[name][0]}</p>}
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/50 grid place-items-center p-4 overflow-y-auto">
      <form onSubmit={handleSubmit} className="w-full max-w-2xl bg-white rounded-2xl p-6 shadow-xl my-8">
        <h3 className="text-lg font-bold text-slate-800 mb-5">
          {isEdit ? "Student সম্পাদনা" : "নতুন Student ভর্তি"}
        </h3>

        {message && <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-600 text-sm">{message}</div>}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="নাম" name="name">
            <input name="name" value={form.name} onChange={handleChange} className={inputClass} required />
          </Field>
          <Field label="Email (login-এর জন্য)" name="email">
            <input type="email" name="email" value={form.email} onChange={handleChange} className={inputClass} required />
          </Field>
          <Field label={isEdit ? "Password (বদলাতে না চাইলে খালি)" : "Password"} name="password">
            <input type="password" name="password" value={form.password} onChange={handleChange}
              className={inputClass} required={!isEdit} />
          </Field>
          <Field label="Roll" name="roll">
            <input type="number" name="roll" value={form.roll} onChange={handleChange} className={inputClass} required />
          </Field>

          <Field label="Class" name="school_class_id">
            <select value={form.school_class_id} onChange={handleClassChange} className={inputClass} required>
              <option value="">-- বেছে নিন --</option>
              {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Section" name="section_id">
            <select name="section_id" value={form.section_id} onChange={handleChange}
              className={inputClass} required disabled={!form.school_class_id}>
              <option value="">-- বেছে নিন --</option>
              {sections.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </Field>

          <Field label="অভিভাবকের নাম" name="guardian_name">
            <input name="guardian_name" value={form.guardian_name} onChange={handleChange} className={inputClass} required />
          </Field>
          <Field label="অভিভাবকের ফোন" name="guardian_phone">
            <input name="guardian_phone" value={form.guardian_phone} onChange={handleChange} className={inputClass} required />
          </Field>

          <Field label="জন্মতারিখ" name="date_of_birth">
            <input type="date" name="date_of_birth" value={form.date_of_birth} onChange={handleChange} className={inputClass} />
          </Field>
          <Field label="লিঙ্গ" name="gender">
            <select name="gender" value={form.gender} onChange={handleChange} className={inputClass}>
              <option value="">-- বেছে নিন --</option>
              <option value="male">ছেলে</option>
              <option value="female">মেয়ে</option>
              <option value="other">অন্যান্য</option>
            </select>
          </Field>

          <Field label="ভর্তির তারিখ" name="admission_date">
            <input type="date" name="admission_date" value={form.admission_date} onChange={handleChange} className={inputClass} required />
          </Field>
          <Field label="ঠিকানা" name="address">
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