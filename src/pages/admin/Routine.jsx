import { useEffect, useState } from 'react';
import api from '../../api/axios';
import RoutineGrid from '../../components/routine/RoutineGrid';

const inputCls =
  'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500';

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-gray-700">{label}</span>
      {children}
    </label>
  );
}

function EntryModal({ cell, dayName, subjects, teachers, saving, error, onClose, onSave, onRemove }) {
  const [subjectId, setSubjectId] = useState(cell.entry?.subject_id ?? '');
  const [teacherId, setTeacherId] = useState(cell.entry?.teacher_id ?? '');
  const [room, setRoom] = useState(cell.entry?.room ?? '');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave({ subject_id: subjectId, teacher_id: teacherId, room });
        }}
        className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl"
      >
        <div>
          <h3 className="text-lg font-semibold">{cell.entry ? 'ক্লাস বদলান' : 'ক্লাস বসান'}</h3>
          <p className="text-sm text-gray-500">
            {dayName} · {cell.period.name} ({cell.period.start}–{cell.period.end})
          </p>
        </div>

        <Field label="বিষয়">
          <select className={inputCls} value={subjectId} onChange={(e) => setSubjectId(e.target.value)} required>
            <option value="">বিষয় বেছে নিন</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </Field>

        <Field label="শিক্ষক (পরে ঠিক করা যাবে)">
          <select className={inputCls} value={teacherId} onChange={(e) => setTeacherId(e.target.value)}>
            <option value="">শিক্ষক ঠিক হয়নি</option>
            {teachers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} — {t.designation}
              </option>
            ))}
          </select>
        </Field>

        <Field label="কক্ষ (ঐচ্ছিক)">
          <input className={inputCls} value={room} onChange={(e) => setRoom(e.target.value)} maxLength={30} />
        </Field>

        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

        <div className="flex items-center justify-between gap-2">
          <div>
            {cell.entry && (
              <button type="button" onClick={onRemove} className="text-sm text-red-600 hover:underline">
                ক্লাসটি সরান
              </button>
            )}
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 text-sm text-gray-600 hover:bg-gray-100">
              বাতিল
            </button>
            <button disabled={saving} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60">
              {saving ? 'সেভ হচ্ছে…' : 'সেভ করুন'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default function Routine() {
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [classId, setClassId] = useState('');
  const [sectionId, setSectionId] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [cell, setCell] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [flash, setFlash] = useState('');

  useEffect(() => {
    api.get('/admin/classes').then((r) => setClasses(r.data.classes));
    api.get('/admin/routine/teachers').then((r) => setTeachers(r.data.teachers));
  }, []);

  const load = async (sid) => {
    setLoading(true);
    try {
      const res = await api.get('/admin/routine', { params: { section_id: sid } });
      setData(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (sectionId) load(sectionId);
    else setData(null);
  }, [sectionId]);

  const notify = (msg) => {
    setFlash(msg);
    setTimeout(() => setFlash(''), 3000);
  };

  const sections = classes.find((c) => String(c.id) === String(classId))?.sections ?? [];
  const dayNameOf = (key) => data?.days.find((d) => d.key === key)?.name ?? '';

  const save = async (form) => {
    setSaving(true);
    setError('');
    try {
      const res = await api.post('/admin/routine', {
        section_id: Number(sectionId),
        day: cell.day,
        routine_period_id: cell.period.id,
        subject_id: Number(form.subject_id),
        teacher_id: form.teacher_id ? Number(form.teacher_id) : null,
        room: form.room || null,
      });
      setCell(null);
      notify(res.data.message);
      await load(sectionId);
    } catch (e) {
      setError(e.response?.data?.message || 'সেভ করা যায়নি।');
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!window.confirm('এই ক্লাসটি রুটিন থেকে সরাবেন?')) return;
    try {
      const res = await api.delete(`/admin/routine/${cell.entry.id}`);
      setCell(null);
      notify(res.data.message);
      await load(sectionId);
    } catch (e) {
      setError(e.response?.data?.message || 'সরানো যায়নি।');
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-gray-800">ক্লাস রুটিন</h1>
        <p className="text-sm text-gray-500">Class ও Section বেছে নিন, তারপর যেকোনো ঘরে চাপ দিয়ে ক্লাস বসান।</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <select
          className={`${inputCls} max-w-[200px]`}
          value={classId}
          onChange={(e) => {
            setClassId(e.target.value);
            setSectionId('');
          }}
        >
          <option value="">Class বেছে নিন</option>
          {classes.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>

        <select
          className={`${inputCls} max-w-[200px]`}
          value={sectionId}
          onChange={(e) => setSectionId(e.target.value)}
          disabled={!classId}
        >
          <option value="">Section বেছে নিন</option>
          {sections.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </div>

      {flash && <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">{flash}</p>}

      {!sectionId && (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center text-gray-500">
          রুটিন দেখতে একটি Class ও Section বেছে নিন।
        </div>
      )}

      {sectionId && loading && !data && <p className="text-gray-500">লোড হচ্ছে…</p>}

      {sectionId && data && (
        <>
          <h2 className="font-semibold text-gray-700">
            {data.section.class} — {data.section.name}
          </h2>
          <RoutineGrid
            data={data}
            onCellClick={(c) => {
              setError('');
              setCell(c);
            }}
          />
          {!data.subjects.length && (
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700">
              এই Class-এ কোনো বিষয় নেই। আগে Subject পাতা থেকে বিষয় যুক্ত করুন।
            </p>
          )}
        </>
      )}

      {cell && data && (
        <EntryModal
          cell={cell}
          dayName={dayNameOf(cell.day)}
          subjects={data.subjects}
          teachers={teachers}
          saving={saving}
          error={error}
          onClose={() => setCell(null)}
          onSave={save}
          onRemove={remove}
        />
      )}
    </div>
  );
}