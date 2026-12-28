import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { bn } from '../../components/routine/RoutineGrid';

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-gray-700">{label}</span>
      {children}
    </label>
  );
}

const inputCls =
  'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500';

function PeriodModal({ period, saving, error, onClose, onSave }) {
  const [name, setName] = useState(period?.name ?? '');
  const [start, setStart] = useState(period?.start ?? '');
  const [end, setEnd] = useState(period?.end ?? '');
  const [isBreak, setIsBreak] = useState(period?.is_break ?? false);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave({ name, start_time: start, end_time: end, is_break: isBreak });
        }}
        className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl"
      >
        <h3 className="text-lg font-semibold">{period ? 'ঘণ্টা সম্পাদনা' : 'নতুন ঘণ্টা'}</h3>

        <Field label="নাম">
          <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="যেমন: ১ম ঘণ্টা" required />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="শুরু">
            <input type="time" className={inputCls} value={start} onChange={(e) => setStart(e.target.value)} required />
          </Field>
          <Field label="শেষ">
            <input type="time" className={inputCls} value={end} onChange={(e) => setEnd(e.target.value)} required />
          </Field>
        </div>

        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input type="checkbox" checked={isBreak} onChange={(e) => setIsBreak(e.target.checked)} />
          এটি বিরতি (টিফিন), এখানে ক্লাস বসবে না
        </label>

        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 text-sm text-gray-600 hover:bg-gray-100">
            বাতিল
          </button>
          <button disabled={saving} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60">
            {saving ? 'সেভ হচ্ছে…' : 'সেভ করুন'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function RoutinePeriods() {
  const [periods, setPeriods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'new' | period
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [flash, setFlash] = useState('');

  const load = async () => {
    try {
      const { data } = await api.get('/admin/routine-periods');
      setPeriods(data.periods);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const notify = (msg) => {
    setFlash(msg);
    setTimeout(() => setFlash(''), 3000);
  };

  const save = async (form) => {
    setSaving(true);
    setError('');
    try {
      const res =
        modal === 'new'
          ? await api.post('/admin/routine-periods', form)
          : await api.put(`/admin/routine-periods/${modal.id}`, form);
      setModal(null);
      notify(res.data.message);
      await load();
    } catch (e) {
      setError(e.response?.data?.message || 'সেভ করা যায়নি।');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (p) => {
    if (!window.confirm(`"${p.name}" মুছবেন?`)) return;
    try {
      const res = await api.delete(`/admin/routine-periods/${p.id}`);
      notify(res.data.message);
      await load();
    } catch (e) {
      notify(e.response?.data?.message || 'মোছা যায়নি।');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-gray-800">ঘণ্টার সময়</h1>
          <p className="text-sm text-gray-500">এখানে একবার ঠিক করলে সব Class-এর রুটিনে একই সময় চলবে।</p>
        </div>
        <button
          onClick={() => {
            setError('');
            setModal('new');
          }}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          ＋ নতুন ঘণ্টা
        </button>
      </div>

      {flash && <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">{flash}</p>}

      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left text-gray-600">
            <tr>
              <th className="px-4 py-2">নাম</th>
              <th className="px-4 py-2">সময়</th>
              <th className="px-4 py-2">ধরন</th>
              <th className="px-4 py-2">রুটিনে ব্যবহার</th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-500">লোড হচ্ছে…</td></tr>
            )}
            {!loading && !periods.length && (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-500">এখনো কোনো ঘণ্টা নেই। "নতুন ঘণ্টা" চেপে শুরু করুন।</td></tr>
            )}
            {periods.map((p) => (
              <tr key={p.id} className="border-t">
                <td className="px-4 py-2 font-medium text-gray-800">{p.name}</td>
                <td className="px-4 py-2">{bn(p.start)}–{bn(p.end)}</td>
                <td className="px-4 py-2">
                  {p.is_break ? (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-700">বিরতি</span>
                  ) : (
                    <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs text-indigo-700">ক্লাস</span>
                  )}
                </td>
                <td className="px-4 py-2 text-gray-500">{bn(p.entries_count)} টি ক্লাস</td>
                <td className="space-x-2 px-4 py-2 text-right">
                  <button
                    onClick={() => {
                      setError('');
                      setModal(p);
                    }}
                    className="text-indigo-600 hover:underline"
                  >
                    সম্পাদনা
                  </button>
                  <button onClick={() => remove(p)} className="text-red-600 hover:underline">
                    মুছুন
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <PeriodModal
          period={modal === 'new' ? null : modal}
          saving={saving}
          error={error}
          onClose={() => setModal(null)}
          onSave={save}
        />
      )}
    </div>
  );
}