import { bn } from './RoutineGrid';

// routine = Dashboard API-র `routine` অংশ: { now, periods, entries }
export default function TodayClasses({ routine, showSection = false }) {
  let content;

  if (!routine) {
    content = <p className="text-sm text-gray-500">রুটিনের তথ্য পাওয়া যায়নি।</p>;
  } else if (!routine.now.is_working_day) {
    content = <p className="text-sm text-gray-500">আজ ({routine.now.day_name}) স্কুল বন্ধ।</p>;
  } else if (!routine.entries.length) {
    content = <p className="text-sm text-gray-500">আজ রুটিনে কোনো ক্লাস নেই।</p>;
  } else {
    const periodOf = Object.fromEntries(routine.periods.map((p) => [p.id, p]));
    content = (
      <ul className="divide-y divide-gray-100">
        {routine.entries.map((e) => {
          const p = periodOf[e.period_id];
          const running = routine.now.current_period_id === e.period_id;
          return (
            <li
              key={e.id}
              className={`flex items-center justify-between gap-3 px-2 py-2.5 ${
                running ? 'rounded-lg bg-indigo-50' : ''
              }`}
            >
              <div>
                <div className="font-medium text-gray-800">{e.subject}</div>
                <div className="text-xs text-gray-500">
                  {showSection ? `${e.class} — ${e.section}` : e.teacher || 'শিক্ষক ঠিক হয়নি'}
                  {e.room ? ` · কক্ষ ${bn(e.room)}` : ''}
                </div>
              </div>
              <div className="shrink-0 text-right">
                <div className="text-xs text-gray-600">{p?.name}</div>
                <div className="text-xs text-gray-400">
                  {p ? `${bn(p.start)}–${bn(p.end)}` : ''}
                </div>
                {running && (
                  <span className="mt-0.5 inline-block rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-medium text-white">
                    এখন চলছে
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="mb-2 flex items-baseline justify-between">
        <h3 className="font-semibold text-gray-800">আজকের ক্লাস</h3>
        {routine && <span className="text-xs text-gray-400">{routine.now.day_name}</span>}
      </div>
      {content}
    </div>
  );
}