import { useCallback, useEffect, useState } from "react";
import api from "../../api/axios";

const statusMeta = {
  pending: { text: "অপেক্ষমাণ", cls: "bg-amber-100 text-amber-700" },
  approved: { text: "গৃহীত", cls: "bg-green-100 text-green-700" },
  rejected: { text: "বাতিল", cls: "bg-red-100 text-red-700" },
};

const inputClass =
  "w-full border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500";

/* ---------- Approve-এর জানালা ---------- */
function ApproveModal({ application, classes, onClose, onDone }) {
  const [form, setForm] = useState({
    school_class_id: application.school_class_id,
    section_id: "",
    roll: "",
    admission_date: new Date().toISOString().slice(0, 10),
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const sections = classes.find((c) => String(c.id) === String(form.school_class_id))?.sections || [];

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    setMessage("");
    try {
      const res = await api.post(`/admin/admissions/${application.id}/approve`, form);
      onDone(res.data);
    } catch (err) {
      if (err.response?.status === 422 && err.response.data.errors) setErrors(err.response.data.errors);
      setMessage(err.response?.data?.message || "Approve করা যায়নি।");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 grid place-items-center p-4 overflow-y-auto">
      <form onSubmit={submit} className="w-full max-w-md bg-white rounded-2xl p-6 shadow-xl my-8">
        <h3 className="text-lg font-bold text-slate-800">আবেদন গ্রহণ করুন</h3>
        <div className="mt-3 p-3 rounded-xl bg-slate-50 text-sm">
          <p className="font-medium text-slate-800">{application.student_name}</p>
          <p className="text-slate-500">{application.application_no} · {application.class} · অভিভাবক {application.guardian_name}</p>
        </div>

        {message && <div className="mt-4 p-3 rounded-lg bg-red-50 text-red-600 text-sm">{message}</div>}

        <div className="mt-4 space-y-3">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Class</label>
            <select value={form.school_class_id} className={inputClass}
              onChange={(e) => setForm({ ...form, school_class_id: e.target.value, section_id: "" })}>
              {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            {errors.school_class_id && <p className="text-xs text-red-600 mt-1">{errors.school_class_id[0]}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Section</label>
              <select value={form.section_id} onChange={(e) => setForm({ ...form, section_id: e.target.value })} className={inputClass}>
                <option value="">-- বাছুন --</option>
                {sections.map((s) => <option key={s.id} value={s.id}>Section {s.name}</option>)}
              </select>
              {errors.section_id && <p className="text-xs text-red-600 mt-1">{errors.section_id[0]}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Roll</label>
              <input type="number" min="1" max="999" value={form.roll}
                onChange={(e) => setForm({ ...form, roll: e.target.value })} className={inputClass} />
              {errors.roll && <p className="text-xs text-red-600 mt-1">{errors.roll[0]}</p>}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">ভর্তির তারিখ</label>
            <input type="date" value={form.admission_date}
              onChange={(e) => setForm({ ...form, admission_date: e.target.value })} className={inputClass} />
            {errors.admission_date && <p className="text-xs text-red-600 mt-1">{errors.admission_date[0]}</p>}
          </div>
        </div>

        <p className="mt-4 text-xs text-slate-500">
          Approve করলে Student অ্যাকাউন্ট তৈরি হবে এবং Student ID ও অস্থায়ী পাসওয়ার্ড <b>একবারই</b> দেখানো হবে।
        </p>

        <div className="flex justify-end gap-3 mt-5">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50">বাতিল</button>
          <button disabled={saving} className="px-5 py-2 rounded-xl bg-green-600 text-white font-medium hover:bg-green-700 disabled:opacity-60">
            {saving ? "হচ্ছে..." : "গ্রহণ করুন"}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ---------- Reject-এর জানালা ---------- */
function RejectModal({ application, onClose, onDone }) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api.post(`/admin/admissions/${application.id}/reject`, { reason });
      onDone();
    } catch (err) {
      setError(err.response?.data?.errors?.reason?.[0] || err.response?.data?.message || "বাতিল করা যায়নি।");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 grid place-items-center p-4">
      <form onSubmit={submit} className="w-full max-w-md bg-white rounded-2xl p-6 shadow-xl">
        <h3 className="text-lg font-bold text-slate-800">আবেদন বাতিল করুন</h3>
        <p className="mt-1 text-sm text-slate-500">{application.student_name} ({application.application_no})</p>

        {error && <div className="mt-4 p-3 rounded-lg bg-red-50 text-red-600 text-sm">{error}</div>}

        <label className="block mt-4 text-sm font-medium text-slate-700 mb-1">বাতিলের কারণ</label>
        <textarea rows="3" value={reason} onChange={(e) => setReason(e.target.value)} className={inputClass}
          placeholder="অভিভাবক এটি আবেদনের অবস্থা দেখার সময় এবং SMS-এ জানতে পারবেন" />

        <div className="flex justify-end gap-3 mt-5">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50">ফিরে যান</button>
          <button disabled={saving} className="px-5 py-2 rounded-xl bg-red-600 text-white font-medium hover:bg-red-700 disabled:opacity-60">
            {saving ? "হচ্ছে..." : "বাতিল করুন"}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ---------- Student ID ও পাসওয়ার্ডের স্লিপ (একবারই) ---------- */
function CredentialSlip({ data, schoolName, onClose }) {
  const { student, credentials } = data;

  const close = () => {
    if (window.confirm("পাসওয়ার্ড লিখে বা ছাপিয়ে নিয়েছেন? বন্ধ করলে এটি আর দেখা যাবে না।")) onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 grid place-items-center p-4 overflow-y-auto">
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #slip-print, #slip-print * { visibility: visible; }
          #slip-print { position: absolute; left: 0; top: 0; width: 100%; box-shadow: none; }
          .no-print { display: none !important; }
        }
      `}</style>

      <div className="w-full max-w-md my-8">
        <div id="slip-print" className="bg-white rounded-2xl p-6 shadow-xl">
          <div className="text-center border-b border-dashed border-slate-300 pb-4">
            <h3 className="text-lg font-bold text-slate-800">{schoolName || "স্কুল"}</h3>
            <p className="mt-1 text-sm font-semibold text-slate-700">ভর্তি নিশ্চিতকরণ ও লগইন তথ্য</p>
          </div>

          <div className="py-4 text-sm space-y-2 border-b border-dashed border-slate-300">
            <Row k="শিক্ষার্থী" v={student.name} />
            <Row k="Class" v={`${student.class} · Section ${student.section} · Roll ${student.roll}`} />
          </div>

          <div className="py-4 space-y-3">
            <div>
              <p className="text-xs text-slate-500">Student ID</p>
              <p className="text-2xl font-bold tracking-wide text-slate-900 font-mono">{credentials.student_code}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">অস্থায়ী পাসওয়ার্ড</p>
              <p className="text-2xl font-bold tracking-widest text-slate-900 font-mono">{credentials.password}</p>
            </div>
          </div>

          <ul className="text-xs text-slate-600 space-y-1 list-disc pl-4">
            <li>ওয়েবসাইটে Login → <b>Student</b> ট্যাবে Student ID ও এই পাসওয়ার্ড দিন।</li>
            <li>প্রথমবার ঢুকেই নিজের নতুন পাসওয়ার্ড বানাতে হবে।</li>
            <li>এই কাগজটি নিরাপদে রাখুন বা পাসওয়ার্ড বদলের পর নষ্ট করে ফেলুন।</li>
          </ul>
        </div>

        <div className="no-print mt-4 p-3 rounded-xl bg-amber-50 text-amber-800 text-sm">
          ⚠️ {credentials.note}
        </div>

        <div className="no-print flex justify-end gap-3 mt-4">
          <button onClick={() => window.print()} className="px-5 py-2 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700">🖨️ ছাপুন</button>
          <button onClick={close} className="px-4 py-2 rounded-xl bg-white text-slate-700 hover:bg-slate-100">শেষ</button>
        </div>
      </div>
    </div>
  );
}

function Row({ k, v }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-slate-500">{k}</span>
      <span className="text-right text-slate-800">{v}</span>
    </div>
  );
}

/* ---------- মূল পাতা ---------- */
export default function Admissions() {
  const [classes, setClasses] = useState([]);
  const [schoolName, setSchoolName] = useState("");
  const [items, setItems] = useState([]);
  const [counts, setCounts] = useState({ pending: 0, approved: 0, rejected: 0 });
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [status, setStatus] = useState("pending");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [approving, setApproving] = useState(null);
  const [rejecting, setRejecting] = useState(null);
  const [slip, setSlip] = useState(null);

  useEffect(() => {
    api.get("/admin/classes").then((r) => setClasses(r.data.classes)).catch(() => {});
    api.get("/school-info").then((r) => setSchoolName(r.data.school?.name || "")).catch(() => {});
  }, []);

  const fetchList = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/admin/admissions", { params: { status, search, page } });
      setItems(res.data.applications);
      setMeta(res.data.meta);
      setCounts(res.data.counts);
    } catch (err) {
      setError(err.response?.data?.message || "তালিকা আনা যায়নি।");
    } finally {
      setLoading(false);
    }
  }, [status, search, page]);

  useEffect(() => {
    const t = setTimeout(fetchList, 400);
    return () => clearTimeout(t);
  }, [fetchList]);

  const flash = (text) => {
    setNotice(text);
    setTimeout(() => setNotice(""), 3500);
  };

  const tabs = [
    { key: "pending", label: "অপেক্ষমাণ", n: counts.pending },
    { key: "approved", label: "গৃহীত", n: counts.approved },
    { key: "rejected", label: "বাতিল", n: counts.rejected },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">ভর্তির আবেদন</h2>
        <p className="text-sm text-slate-500">ওয়েবসাইটে জমা পড়া আবেদন যাচাই করে গ্রহণ বা বাতিল করুন</p>
      </div>

      {notice && <div className="p-3 rounded-lg bg-green-50 text-green-700 text-sm">{notice}</div>}
      {error && <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm">{error}</div>}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2 border-b border-slate-200 w-full md:w-auto overflow-x-auto">
          {tabs.map((t) => (
            <button key={t.key} onClick={() => { setStatus(t.key); setPage(1); }}
              className={`px-4 py-2.5 text-sm font-medium -mb-px border-b-2 whitespace-nowrap ${
                status === t.key ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500 hover:text-slate-700"}`}>
              {t.label} <span className="ml-1 text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{t.n}</span>
            </button>
          ))}
        </div>
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="🔎 নাম, আবেদন নম্বর বা ফোন"
          className="border border-slate-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 w-full md:w-72" />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-left">
              <tr>
                <th className="px-5 py-3 font-medium">আবেদন</th>
                <th className="px-5 py-3 font-medium">শিক্ষার্থী</th>
                <th className="px-5 py-3 font-medium">অভিভাবক</th>
                <th className="px-5 py-3 font-medium">অবস্থা</th>
                <th className="px-5 py-3 font-medium text-right">কাজ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan="5" className="px-5 py-10 text-center text-slate-400">লোড হচ্ছে...</td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan="5" className="px-5 py-10 text-center text-slate-400">কোনো আবেদন নেই</td></tr>
              ) : items.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50 align-top">
                  <td className="px-5 py-3">
                    <p className="font-medium text-slate-800">{a.application_no}</p>
                    <p className="text-xs text-slate-400">{a.created_at}</p>
                  </td>
                  <td className="px-5 py-3">
                    <p className="font-medium text-slate-800">{a.student_name}</p>
                    <p className="text-xs text-slate-500">{a.class} · জন্ম {a.date_of_birth}</p>
                    {a.previous_school && <p className="text-xs text-slate-400">আগের স্কুল: {a.previous_school}</p>}
                  </td>
                  <td className="px-5 py-3">
                    <p className="text-slate-800">{a.guardian_name}</p>
                    <p className="text-xs text-slate-500">{a.guardian_phone}</p>
                    {a.address && <p className="text-xs text-slate-400">{a.address}</p>}
                  </td>
                  <td className="px-5 py-3">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusMeta[a.status].cls}`}>{statusMeta[a.status].text}</span>
                    {a.status === "approved" && <p className="mt-1 text-xs text-slate-500">ID {a.student_code}</p>}
                    {a.status === "rejected" && <p className="mt-1 text-xs text-slate-500 max-w-[14rem]">{a.reject_reason}</p>}
                    {a.reviewed_by && <p className="text-xs text-slate-400">দেখেছেন {a.reviewed_by}</p>}
                  </td>
                  <td className="px-5 py-3 text-right whitespace-nowrap">
                    {a.status === "pending" && (
                      <>
                        <button onClick={() => setApproving(a)} className="px-3 py-1.5 text-xs rounded-lg bg-green-600 text-white hover:bg-green-700 mr-2">গ্রহণ</button>
                        <button onClick={() => setRejecting(a)} className="px-3 py-1.5 text-xs rounded-lg border border-red-200 text-red-600 hover:bg-red-50">বাতিল</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100 text-sm text-slate-500">
          <span>মোট {meta.total} টি · page {meta.current_page}/{meta.last_page}</span>
          <div className="flex gap-2">
            <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40">← আগের</button>
            <button disabled={page >= meta.last_page} onClick={() => setPage(page + 1)} className="px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40">পরের →</button>
          </div>
        </div>
      </div>

      {approving && (
        <ApproveModal application={approving} classes={classes} onClose={() => setApproving(null)}
          onDone={(data) => { setApproving(null); setSlip(data); fetchList(); }} />
      )}
      {rejecting && (
        <RejectModal application={rejecting} onClose={() => setRejecting(null)}
          onDone={() => { setRejecting(null); flash("আবেদন বাতিল করা হয়েছে।"); fetchList(); }} />
      )}
      {slip && <CredentialSlip data={slip} schoolName={schoolName} onClose={() => { setSlip(null); flash("Student তৈরি হয়েছে।"); }} />}
    </div>
  );
}
