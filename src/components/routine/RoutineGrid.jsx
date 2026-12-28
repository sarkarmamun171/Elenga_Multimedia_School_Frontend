export const bn = (v) => String(v).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);

const slotKey = (day, periodId) => `${day}-${periodId}`;

// ছকের এক-একটি ঘর। কম্পোনেন্টের বাইরে রাখা হয়েছে যাতে ফোকাস/state না হারায়
function Cell({ entry, period, running, showSection, onClick }) {
  const clickable = onClick && !period.is_break;

  let body;
  if (period.is_break) {
    body = <span className="text-xs text-amber-700">বিরতি</span>;
  } else if (entry) {
    body = (
      <div>
        <div className="font-semibold text-gray-800">{entry.subject}</div>
        <div className="text-xs text-gray-500">
          {showSection ? `${entry.class} — ${entry.section}` : entry.teacher || 'শিক্ষক ঠিক হয়নি'}
        </div>
        {entry.room && <div className="text-[11px] text-gray-400">কক্ষ {bn(entry.room)}</div>}
      </div>
    );
  } else {
    body = <span className="text-gray-300">{onClick ? '＋' : '—'}</span>;
  }

  const base = [
    'border-b px-2 py-1.5 text-center align-middle',
    period.is_break ? 'bg-amber-50/60' : '',
    running ? 'bg-indigo-100 ring-2 ring-inset ring-indigo-500' : '',
  ].join(' ');

  return (
    <td className={base}>
      {clickable ? (
        <button
          type="button"
          onClick={onClick}
          className="flex min-h-[48px] w-full items-center justify-center rounded-lg px-1 hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-400"
        >
          {body}
        </button>
      ) : (
        <div className="flex min-h-[48px] items-center justify-center">{body}</div>
      )}
    </td>
  );
}

/**
 * data: { days, periods, entries, now }
 * showSection: শিক্ষকের রুটিনে "Class — Section" দেখায়, না হলে শিক্ষকের নাম
 * onCellClick: দিলে ঘর ক্লিক করা যায় (Admin সম্পাদনা), ({day, period, entry}) পাঠায়
 */
export default function RoutineGrid({ data, showSection = false, onCellClick = null }) {
  const { days, periods, entries, now } = data;

  if (!periods.length) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center text-gray-500">
        এখনো কোনো ঘণ্টার সময় ঠিক করা হয়নি।
      </div>
    );
  }

  const map = {};
  entries.forEach((e) => {
    map[slotKey(e.day, e.period_id)] = e;
  });

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
      <table className="min-w-full border-collapse text-sm">
        <thead>
          <tr className="bg-gray-50">
            <th className="sticky left-0 z-10 border-b border-r bg-gray-50 px-3 py-2 text-left font-semibold text-gray-600">
              দিন
            </th>
            {periods.map((p) => (
              <th
                key={p.id}
                className={`min-w-[120px] border-b px-3 py-2 text-center font-medium ${
                  p.is_break ? 'bg-amber-50 text-amber-700' : 'text-gray-700'
                }`}
              >
                <div>{p.name}</div>
                <div className="text-xs font-normal text-gray-500">
                  {bn(p.start)}–{bn(p.end)}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {days.map((d) => {
            const isToday = now.is_working_day && now.day === d.key;
            return (
              <tr key={d.key} className={isToday ? 'bg-indigo-50/40' : ''}>
                <th
                  className={`sticky left-0 z-10 whitespace-nowrap border-b border-r px-3 py-2 text-left font-semibold ${
                    isToday ? 'bg-indigo-50 text-indigo-700' : 'bg-white text-gray-700'
                  }`}
                >
                  {d.name}
                  {isToday && (
                    <span className="ml-2 rounded-full bg-indigo-600 px-1.5 py-0.5 text-[10px] font-medium text-white">
                      আজ
                    </span>
                  )}
                </th>
                {periods.map((p) => {
                  const entry = map[slotKey(d.key, p.id)];
                  return (
                    <Cell
                      key={p.id}
                      entry={entry}
                      period={p}
                      showSection={showSection}
                      running={isToday && now.current_period_id === p.id}
                      onClick={onCellClick ? () => onCellClick({ day: d.key, period: p, entry }) : null}
                    />
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}