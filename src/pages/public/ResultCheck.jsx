import { useEffect, useState } from "react";
import api from "../../api/axios";
import { SectionTitle, EmptyBox, bn } from "../../components/public/parts";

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

const emptyForm = { class_id: "", section_id: "", roll: "", phone: "", exam_id: "" };

function explain(err, fallback) {
  if (!err.response) return "সার্ভারে সংযোগ করা যাচ্ছে না। ইন্টারনেট দেখে আবার চেষ্টা করুন।";
  const { status, data } = err.response;
  if (status === 429 && !data?.message) return "অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।";
  return data?.message || fallback;
}

/* ---------- ফলের স্লিপ ---------- */
function ResultSlip({ data, onReset }) {
  const { student, exam, result } = data;
  const subjects = result.subjects || [];
  const passed = result.complete && Number(result.gpa) > 0;

  return (
    <div className="max-w-2xl">
      <div className="slip result-slip" style={{ "--tilt": "0deg" }}>
        <span className="pin no-print" aria-hidden="true" />

        <p className="text-sm text-[var(--muted)]">{exam.name}</p>
        <h3 className="font-display font-bold text-2xl mt-1">{student.name}</h3>
        <p className="mt-1 text-[var(--muted)]">
          {student.class} শ্রেণি · Section {student.section} · Roll {bn(student.roll)}
        </p>

        {!result.complete ? (
          <p className="mt-6 p-3 rounded bg-[var(--chalk)] text-sm">
            এই পরীক্ষার ফল এখনো সম্পূর্ণ হয়নি। সব বিষয়ের নম্বর তোলা হলে এখানে ফল দেখা যাবে।
          </p>
        ) : (
          <>
            <table className="mt-6 w-full text-[0.95rem]">
              <thead>
                <tr className="text-left border-b-2 border-[var(--ink)]">
                  <th className="py-2 font-semibold">বিষয়</th>
                  <th className="py-2 font-semibold">প্রাপ্ত নম্বর ({bn(exam.full_marks)} এর মধ্যে)</th>
                  <th className="py-2 font-semibold text-right">Grade</th>
                </tr>
              </thead>
              <tbody>
                {subjects.map((s) => (
                  <tr key={s.subject} className="border-b border-[var(--line)]">
                    <td className="py-2.5 font-medium">{s.subject}</td>
                    <td className="py-2.5">{s.absent ? "অনুপস্থিত" : bn(s.marks)}</td>
                    <td className={`py-2.5 text-right font-bold ${s.grade === "F" ? "text-[var(--red)]" : ""}`}>
                      {s.grade || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <p className="font-display font-extrabold text-2xl">GPA {Number(result.gpa).toLocaleString("bn-BD", { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: false })}</p>
              <span className={`status-pill ${passed ? "status-approved" : "status-rejected"}`}>
                {passed ? "উত্তীর্ণ" : "অকৃতকার্য"}
              </span>
            </div>
          </>
        )}

        <p className="mt-5 text-xs text-[var(--muted)]">
          এটি অনলাইনে দেখা ফলের অনুলিপি। সনদ বা মার্কশিটের জন্য স্কুল অফিসে যোগাযোগ করুন।
        </p>
      </div>

      <div className="mt-6 flex flex-wrap gap-3 no-print">
        <button type="button" onClick={() => window.print()} className="btn btn-dark !py-2 text-sm">প্রিন্ট করুন</button>
        <button type="button" onClick={onReset} className="btn btn-line !py-2 text-sm">আরেকজনের ফল দেখুন</button>
      </div>
    </div>
  );
}

export default function ResultCheck() {
  const [options, setOptions] = useState(null);   // null = লোড হচ্ছে
  const [loadError, setLoadError] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get("/public/results/options")
      .then((r) => setOptions(r.data))
      .catch(() => setLoadError(true));
  }, []);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const changeClass = (e) => setForm({ ...form, class_id: e.target.value, section_id: "" });

  const sections = options?.classes?.find((c) => String(c.id) === String(form.class_id))?.sections ?? [];

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage("");
    try {
      const res = await api.post("/public/results/check", {
        ...form,
        class_id: Number(form.class_id),
        section_id: Number(form.section_id),
        roll: Number(form.roll),
        exam_id: Number(form.exam_id),
      });
      setData(res.data);
    } catch (err) {
      if (err.response?.status === 422 && err.response.data.errors) {
        setErrors(err.response.data.errors);
        setMessage("কিছু ঘর ঠিক করতে হবে। লাল লেখাগুলো দেখুন।");
      } else {
        setMessage(explain(err, "ফল আনা যায়নি। আবার চেষ্টা করুন।"));
      }
    } finally {
      setBusy(false);
    }
  };

  // ফল দেখা শেষ হলে ফোন নম্বরসহ সব তথ্য মুছে ফেলা হয়
  const reset = () => {
    setData(null);
    setForm(emptyForm);
    setErrors({});
    setMessage("");
  };

  let body;
  if (loadError) {
    body = <EmptyBox text="সার্ভার থেকে তথ্য আনা যাচ্ছে না। কিছুক্ষণ পরে আবার চেষ্টা করুন।" />;
  } else if (!options) {
    body = <p className="text-[var(--muted)]">লোড হচ্ছে...</p>;
  } else if (!options.enabled) {
    body = <EmptyBox text="এখন অনলাইনে ফল দেখার সুবিধা বন্ধ আছে। ফলের জন্য স্কুল অফিসে যোগাযোগ করুন।" />;
  } else if (!options.exams.length) {
    body = <EmptyBox text="এখনো কোনো পরীক্ষার ফল প্রকাশিত হয়নি।" />;
  } else if (data) {
    body = <ResultSlip data={data} onReset={reset} />;
  } else {
    body = (
      <form onSubmit={submit} className="max-w-2xl space-y-5" noValidate>
        {message && <div role="alert" className="p-3 rounded bg-[#f6dcd9] text-[#8f2a22] text-sm">{message}</div>}

        <Field label="পরীক্ষা" error={errors.exam_id}>
          <select name="exam_id" value={form.exam_id} onChange={change} className="pf-input">
            <option value="">বাছুন</option>
            {options.exams.map((x) => (
              <option key={x.id} value={x.id}>{x.name}{x.session ? ` (${x.session})` : ""}</option>
            ))}
          </select>
        </Field>

        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="শ্রেণি" error={errors.class_id}>
            <select name="class_id" value={form.class_id} onChange={changeClass} className="pf-input">
              <option value="">বাছুন</option>
              {options.classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Section" error={errors.section_id}>
            <select name="section_id" value={form.section_id} onChange={change}
              className="pf-input disabled:opacity-60" disabled={!form.class_id}>
              <option value="">বাছুন</option>
              {sections.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </Field>
          <Field label="Roll নম্বর" error={errors.roll}>
            <input name="roll" value={form.roll} onChange={change} className="pf-input"
              inputMode="numeric" autoComplete="off" />
          </Field>
        </div>

        <Field label="অভিভাবকের মোবাইল নম্বর" error={errors.phone}
          hint="ভর্তির সময় স্কুলে দেওয়া নম্বর। যেমন 01712-345678। এই নম্বর ছাড়া ফল দেখা যাবে না।">
          <input type="tel" name="phone" value={form.phone} onChange={change} className="pf-input"
            inputMode="tel" autoComplete="off" />
        </Field>

        <div className="pt-1">
          <button disabled={busy} className="btn btn-solid disabled:opacity-60">
            {busy ? "খোঁজা হচ্ছে..." : "ফল দেখুন"}
          </button>
          <p className="pf-hint mt-3">
            ফল শুধু শিক্ষার্থী ও অভিভাবকের জন্য। তথ্য না মিললে স্কুল অফিসে ফোন নম্বর ঠিক আছে কি না জানুন।
          </p>
        </div>
      </form>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-14">
      <div className="no-print">
        <SectionTitle title="ফল দেখুন" subtitle="পরীক্ষা, শ্রেণি, Roll ও অভিভাবকের মোবাইল নম্বর দিয়ে শিক্ষার্থীর প্রকাশিত ফল দেখুন।" />
      </div>
      {body}
    </div>
  );
}
