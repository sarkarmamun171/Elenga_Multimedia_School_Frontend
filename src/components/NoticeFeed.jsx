import { useEffect, useState } from "react";
import api from "../api/axios";

export default function NoticeFeed({ base }) {
  const [notices, setNotices] = useState(null);
  const [error, setError] = useState("");
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    api.get(`/${base}/notices`)
      .then((r) => setNotices(r.data.notices))
      .catch(() => setError("নোটিশ আনা যায়নি।"));
  }, [base]);

  if (error) return <div className="p-6 rounded-2xl bg-red-50 text-red-600">{error}</div>;
  if (!notices) return <div className="p-6 text-slate-500">লোড হচ্ছে...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Notice</h2>
        <p className="text-sm text-slate-500">আপনার জন্য সব নোটিশ</p>
      </div>

      {notices.length === 0 ? (
        <div className="p-10 bg-white rounded-2xl border border-slate-200 text-center text-slate-400">এখন কোনো নোটিশ নেই</div>
      ) : (
        <div className="space-y-3">
          {notices.map((n) => {
            const open = openId === n.id;
            return (
              <button key={n.id} onClick={() => setOpenId(open ? null : n.id)}
                className={`w-full text-left bg-white rounded-2xl p-5 border transition ${n.is_pinned ? "border-amber-300 bg-amber-50/40" : "border-slate-200"} hover:shadow-sm`}>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-semibold text-slate-800">{n.is_pinned && "📌 "}{n.title}</h3>
                  <span className="text-xs text-slate-400 whitespace-nowrap">{n.created_at}</span>
                </div>
                <p className={`mt-2 text-sm text-slate-600 whitespace-pre-line ${open ? "" : "line-clamp-2"}`}>{n.body}</p>
                <p className="mt-2 text-xs text-slate-400">
                  {n.author || "—"}{n.expires_on ? ` · মেয়াদ ${n.expires_on}` : ""} · {open ? "সংক্ষেপ করুন ▲" : "পুরোটা পড়ুন ▼"}
                </p>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}