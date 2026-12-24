import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

export default function RecentNotices({ base }) {
  const [notices, setNotices] = useState(null);

  useEffect(() => {
    api.get(`/${base}/notices`, { params: { limit: 4 } })
      .then((r) => setNotices(r.data.notices))
      .catch(() => setNotices([]));
  }, [base]);

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-slate-800">📢 Notice</h3>
        <Link to={`/${base}/notices`} className="text-xs text-blue-600 hover:underline">সব দেখুন →</Link>
      </div>

      {notices === null ? (
        <p className="text-sm text-slate-400">লোড হচ্ছে...</p>
      ) : notices.length === 0 ? (
        <p className="text-sm text-slate-400">এখন কোনো নোটিশ নেই</p>
      ) : (
        <ul className="space-y-3">
          {notices.map((n) => (
            <li key={n.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <p className="text-sm font-medium text-slate-700">{n.is_pinned && "📌 "}{n.title}</p>
              <p className="text-xs text-slate-400 mt-0.5">{n.created_at}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}