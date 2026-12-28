import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../../api/axios";
import { SectionTitle } from "../../components/public/parts";

// component-এর বাইরে, যাতে টাইপ করার সময় focus না হারায়
function Field({ label, error, hint, children }) {
  return (
    <div>
      <label className="block">
        <span className="pf-label">{label}</span>
        {children}
      </label>
      {hint && !error && <p className="pf-hint">{hint}</p>}
      {error && <p className="pf-error">{error[0]}</p>}
    </div>
  );
}

const emptyForm = {
  student_name: "", date_of_birth: "", gender: "", school_class_id: "",
  guardian_name: "", guardian_phone: "", address: "", previous_school: "", website: "",
};

const statusText = { pending: "অপেক্ষমাণ", approved: "গৃহীত", rejected: "বাতিল" };

function explain(err, fallback) {
  const status = err.response?.status;
  if (status === 429) return "অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।";
  if (!err.response) return "সার্ভারে সংযোগ করা যাচ্ছে না। ইন্টারনেট দেখে আবার চেষ্টা করুন।";
  return err.response.data?.message || fallback;
}

/* ---------- আবেদনের ফর্ম ---------- */
function ApplyForm() {
  const [classes, setClasses] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    api.get("/public/admission/classes").then((r) => setClasses(r.data.classes)).catch(() => {});
  }, []);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage("");
    try {
      const res = await api.post("/public/admission/apply", form);
      setDone(res.data.application_no);
    } catch (err) {
      if (err.response?.status === 422 && err.response.data.errors) {
        setErrors(err.response.data.errors);
        setMessage("কিছু ঘর ঠিক করতে হবে। লাল লেখাগুলো দেখুন।");
      } else {
        setMessage(explain(err, "আবেদন জমা হয়নি। আবার চেষ্টা করুন।"));
      }
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(done);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  if (done) {
    return (
      <div className="max-w-md mx-auto pt-4">
        <div className="slip" style={{ "--tilt": "-1deg" }}>
          <span className="pin" aria-hidden="true" />
          <p className="font-display font-bold text-xl">আবেদন জমা হয়েছে</p>
          <p className="mt-3 text-sm text-[var(--muted)]">আপনার আবেদন নম্বর</p>
          <p className="font-display font-extrabold text-3xl tracking-wide">{done}</p>
          <p className="mt-3 text-sm">
            নম্বরটি লিখে রাখুন। এই নম্বর ও আবেদনে দেওয়া ফোন নম্বর দিয়ে যেকোনো সময় আবেদনের অবস্থা দেখা যাবে।
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" onClick={copy} className="btn btn-dark !py-2 text-sm">
              {copied ? "কপি হয়েছে" : "নম্বর কপি করুন"}
            </button>
            <Link to="/admission?tab=status" className="btn btn-line !py-2 text-sm">অবস্থা দেখুন</Link>
          </div>
        </div>
        <button type="button" onClick={() => { setDone(null); setForm(emptyForm); setCopied(false); }}
          className="mt-6 underline underline-offset-4 decoration-[var(--red)]">
          আরেকজন শিক্ষার্থীর আবেদন করুন
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="max-w-2xl space-y-5" noValidate>
      {message && <div role="alert" className="p-3 rounded bg-[#f6dcd9] text-[#8f2a22] text-sm">{message}</div>}

      <h3 className="font-display font-bold text-xl pt-2">শিক্ষার্থীর তথ্য</h3>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Field label="শিক্ষার্থীর পুরো নাম" error={errors.student_name}>
            <input name="student_name" value={form.student_name} onChange={change} className="pf-input" autoComplete="off" />
          </Field>
        </div>
        <Field label="জন্মতারিখ" error={errors.date_of_birth}>
          <input type="date" name="date_of_birth" value={form.date_of_birth} onChange={change}
            max={new Date().toISOString().slice(0, 10)} className="pf-input" />
        </Field>
        <Field label="লিঙ্গ" error={errors.gender}>
          <select name="gender" value={form.gender} onChange={change} className="pf-input">
            <option value="">বাছুন</option>
            <option value="male">ছেলে</option>
            <option value="female">মেয়ে</option>
            <option value="other">অন্যান্য</option>
          </select>
        </Field>
        <div className="sm:col-span-2">
          <Field label="কোন শ্রেণিতে ভর্তি হতে চান" error={errors.school_class_id}>
            <select name="school_class_id" value={form.school_class_id} onChange={change} className="pf-input">
              <option value="">বাছুন</option>
              {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="আগের স্কুল (থাকলে)" error={errors.previous_school}>
            <input name="previous_school" value={form.previous_school} onChange={change} className="pf-input" />
          </Field>
        </div>
      </div>

      <h3 className="font-display font-bold text-xl pt-4">অভিভাবকের তথ্য</h3>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="অভিভাবকের নাম" error={errors.guardian_name}>
          <input name="guardian_name" value={form.guardian_name} onChange={change} className="pf-input" />
        </Field>
        <Field label="ফোন নম্বর" error={errors.guardian_phone} hint="যেমন 01712-345678। অবস্থা জানতে এই নম্বর লাগবে।">
          <input type="tel" name="guardian_phone" value={form.guardian_phone} onChange={change} className="pf-input" inputMode="tel" />
        </Field>
        <div className="sm:col-span-2">
          <Field label="ঠিকানা" error={errors.address}>
            <input name="address" value={form.address} onChange={change} className="pf-input" />
          </Field>
        </div>
      </div>

      {/* বটের ফাঁদ: মানুষ এটা দেখে না, তাই ফাঁকাই থাকে */}
      <div className="pf-hp" aria-hidden="true">
        <label>ওয়েবসাইট
          <input name="website" value={form.website} onChange={change} tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="pt-2">
        <button disabled={busy} className="btn btn-solid disabled:opacity-60">
          {busy ? "জমা হচ্ছে..." : "আবেদন জমা দিন"}
        </button>
        <p className="pf-hint mt-3">আবেদন জমা দিলেই ভর্তি নিশ্চিত হয় না। স্কুল যাচাই করে আপনাকে জানাবে।</p>
      </div>
    </form>
  );
}

/* ---------- আবেদনের অবস্থা ---------- */
function StatusCheck({ initialNo = "" }) {
  const [form, setForm] = useState({ application_no: initialNo, guardian_phone: "" });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage("");
    setResult(null);
    try {
      const res = await api.post("/public/admission/status", form);
      setResult(res.data.application);
    } catch (err) {
      if (err.response?.status === 422 && err.response.data.errors) setErrors(err.response.data.errors);
      else setMessage(explain(err, "অবস্থা জানা যায়নি।"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-md">
      <form onSubmit={submit} className="space-y-5" noValidate>
        {message && <div role="alert" className="p-3 rounded bg-[#f6dcd9] text-[#8f2a22] text-sm">{message}</div>}
        <Field label="আবেদন নম্বর" error={errors.application_no}>
          <input name="application_no" value={form.application_no} onChange={change}
            placeholder="ADM-2026-0001" className="pf-input" autoComplete="off" />
        </Field>
        <Field label="আবেদনে দেওয়া ফোন নম্বর" error={errors.guardian_phone}>
          <input type="tel" name="guardian_phone" value={form.guardian_phone} onChange={change} className="pf-input" inputMode="tel" />
        </Field>
        <button disabled={busy} className="btn btn-dark disabled:opacity-60">{busy ? "খোঁজা হচ্ছে..." : "অবস্থা দেখুন"}</button>
      </form>

      {result && (
        <div className="mt-8 p-5 bg-[var(--slip)] border border-[var(--line)] rounded-md">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-display font-bold text-lg">{result.student_name}</p>
              <p className="text-sm text-[var(--muted)]">{result.class} শ্রেণি, আবেদন {result.applied_on}</p>
            </div>
            <span className={`status-pill status-${result.status}`}>{statusText[result.status]}</span>
          </div>
          <p className="mt-4 text-sm">
            {result.status === "pending" && "আপনার আবেদন যাচাই চলছে। সিদ্ধান্ত হলে ফোনে জানানো হবে।"}
            {result.status === "approved" && "ভর্তি গৃহীত হয়েছে। Student ID ও পাসওয়ার্ড SMS-এ বা স্কুল অফিস থেকে পাবেন।"}
            {result.status === "rejected" && `আবেদন গৃহীত হয়নি। কারণ: ${result.reject_reason || "জানানো হয়নি"}। বিস্তারিত জানতে স্কুল অফিসে যোগাযোগ করুন।`}
          </p>
        </div>
      )}
    </div>
  );
}

export default function Admission() {
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") === "status" ? "status" : "apply";

  const go = (t) => setParams(t === "status" ? { tab: "status" } : {});

  return (
    <div className="max-w-6xl mx-auto px-4 py-14">
      <SectionTitle title="অনলাইনে ভর্তি" subtitle="ফর্মটি পূরণ করে জমা দিন। স্কুল যাচাই করে আপনাকে ফোনে জানাবে।" />

      <div className="tab-bar mb-8" role="tablist">
        <button type="button" role="tab" aria-selected={tab === "apply"} className="tab-btn" onClick={() => go("apply")}>আবেদন করুন</button>
        <button type="button" role="tab" aria-selected={tab === "status"} className="tab-btn" onClick={() => go("status")}>আবেদনের অবস্থা</button>
      </div>

      {tab === "apply" ? <ApplyForm /> : <StatusCheck />}
    </div>
  );
}
