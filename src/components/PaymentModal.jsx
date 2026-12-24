import { useState } from "react";
import api from "../api/axios";
import { taka } from "../utils/format";

const inputClass =
  "w-full border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500";

export default function PaymentModal({ invoice, base, onClose, onPaid }) {
  const [form, setForm] = useState({
    amount: invoice.due,
    paid_on: new Date().toISOString().slice(0, 10),
    method: "cash",
    reference: "",
    note: "",
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    setMessage("");
    try {
      const res = await api.post(`/${base}/payments`, { ...form, invoice_id: invoice.id });
      onPaid(res.data.receipt); // রশিদ নিয়ে মূল পাতায় ফেরা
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
      <form onSubmit={submit} className="w-full max-w-md bg-white rounded-2xl p-6 shadow-xl my-8">
        <h3 className="text-lg font-bold text-slate-800">টাকা জমা নিন</h3>

        <div className="mt-3 p-3 rounded-xl bg-slate-50 text-sm space-y-1">
          <p className="font-medium text-slate-800">{invoice.student} <span className="text-slate-500">(Roll {invoice.roll})</span></p>
          <p className="text-slate-600">{invoice.title}</p>
          <p className="text-slate-600">মোট {taka(invoice.amount)} · জমা {taka(invoice.paid)} · <b className="text-red-600">বকেয়া {taka(invoice.due)}</b></p>
        </div>

        {message && <div className="mt-4 p-3 rounded-lg bg-red-50 text-red-600 text-sm">{message}</div>}

        <div className="mt-4 space-y-3">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">টাকার পরিমাণ</label>
            <input type="number" step="0.01" min="0.01" max={invoice.due} name="amount"
              value={form.amount} onChange={change} className={inputClass} required />
            {errors.amount && <p className="text-xs text-red-600 mt-1">{errors.amount[0]}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">তারিখ</label>
              <input type="date" name="paid_on" max={new Date().toISOString().slice(0, 10)}
                value={form.paid_on} onChange={change} className={inputClass} required />
              {errors.paid_on && <p className="text-xs text-red-600 mt-1">{errors.paid_on[0]}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">পদ্ধতি</label>
              <select name="method" value={form.method} onChange={change} className={inputClass}>
                <option value="cash">নগদ</option>
                <option value="bkash">bKash</option>
                <option value="nagad">Nagad</option>
                <option value="bank">ব্যাংক</option>
              </select>
            </div>
          </div>
          {form.method !== "cash" && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">লেনদেন নম্বর</label>
              <input name="reference" value={form.reference} onChange={change} className={inputClass} />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">মন্তব্য (ঐচ্ছিক)</label>
            <input name="note" value={form.note} onChange={change} className={inputClass} />
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50">বাতিল</button>
          <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl bg-green-600 text-white font-medium hover:bg-green-700 disabled:opacity-60">
            {saving ? "জমা হচ্ছে..." : "জমা নিন"}
          </button>
        </div>
      </form>
    </div>
  );
}