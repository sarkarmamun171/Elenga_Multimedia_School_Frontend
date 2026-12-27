import { useCallback, useEffect, useState } from "react";
import api from "../../api/axios";
import NoticeFormModal from "../../components/NoticeFormModal";
import { audienceLabel, audienceStyle } from "../../components/noticeUtils";

const selectClass = "border border-slate-300 rounded-xl px-4 py-2.5 text-sm";

export default function Notices() {
  const [classes, setClasses] = useState([]);
  const [notices, setNotices] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(null); // সাফল্যের বার্তা

  const [search, setSearch] = useState("");
  const [audience, setAudience] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const [modal, setModal] = useState(null); // null | "new" | নোটিশ object

  useEffect(() => {
    api.get("/admin/classes").then((r) => setClasses(r.data.classes)).catch(() => {});
  }, []);

  const fetchNotices = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/admin/notices", { params: { search, audience, status, page } });
      setNotices(res.data.notices);
      setMeta(res.data.meta);
    } catch (err) {
      setError(err.response?.data?.message || "নোটিশ আনা যায়নি।");
    } finally {
      setLoading(false);
    }
  }, [search, audience, status, page]);

  useEffect(() => {
    const t = setTimeout(fetchNotices, 400);
    return () => clearTimeout(t);
  }, [fetchNotices]);

  const flash = (text) => {
    setNotice(text);
    setTimeout(() => setNotice(null), 3000);
  };

  const filter = (setter) => (e) => { setter(e.target.value); setPage(1); };

  const togglePin = async (n) => {
    try {
      const res = await api.patch(`/admin/notices/${n.id}/pin`);
      flash(res.data.message);
      fetchNotices();
    } catch (err) {
      setError(err.response?.data?.message || "পিন বদলানো যায়নি।");
    }
  };

  const remove = async (n) => {
    if (!window.confirm(`"${n.title}" মুছে ফেলবেন? এটি আর ফেরানো যাবে না।`)) return;
    try {
      const res = await api.delete(`/admin/notices/${n.id}`);
      flash(res.data.message);
      fetchNotices();
    } catch (err) {
      setError(err.response?.data?.message || "মোছা যায়নি।");
    }
  };

  const saved = (message) => {
    setModal(null);
    flash(message);
    fetchNotices();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Notice Board</h2>
          <p className="text-sm text-slate-500">নোটিশ দিন, পিন করুন, মেয়াদ ঠিক করুন</p>
        </div>
        <button onClick={() => setModal("new")}
          className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700">
          ➕ নতুন নোটিশ
        </button>
      </div>

      {notice && <div className="p-3 rounded-lg bg-green-50 text-green-700 text-sm">{notice}</div>}
      {error && <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm">{error}</div>}

      <div className="bg-white rounded-2xl p-4 border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-3">
        <input value={search} onChange={filter(setSearch)} placeholder="🔎 শিরোনাম খুঁজুন"
          className="border border-slate-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500" />
        <select value={audience} onChange={filter(setAudience)} className={selectClass}>
          <option value="">সব লক্ষ্য</option>
          <option value="all">সবাই</option>
          <option value="student">Student</option>
          <option value="staff">Staff</option>
          <option value="class">নির্দিষ্ট Class</option>
        </select>
        <select value={status} onChange={filter(setStatus)} className={selectClass}>
          <option value="">সব অবস্থা</option>
          <option value="active">চলমান</option>
          <option value="expired">মেয়াদ পার</option>
        </select>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="p-10 text-center text-slate-400">লোড হচ্ছে...</div>
        ) : notices.length === 0 ? (
          <div className="p-10 bg-white rounded-2xl border border-slate-200 text-center text-slate-400">কোনো নোটিশ পাওয়া যায়নি</div>
        ) : (
          notices.map((n) => (
            <div key={n.id}
              className={`bg-white rounded-2xl p-5 border ${n.is_pinned ? "border-amber-300 bg-amber-50/40" : "border-slate-200"} ${n.expired ? "opacity-60" : ""}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {n.is_pinned && <span title="পিন করা">📌</span>}
                    <h3 className="font-semibold text-slate-800">{n.title}</h3>
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${audienceStyle[n.audience]}`}>
                      {audienceLabel[n.audience]}{n.class ? `: ${n.class}` : ""}
                    </span>
                      {n.show_on_website && (
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700">🌐 ওয়েবসাইটে</span>
                      )}
                    {n.expired && <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-200 text-slate-600">মেয়াদ পার</span>}
                  </div>
                  <p className="mt-2 text-sm text-slate-600 whitespace-pre-line line-clamp-3">{n.body}</p>
                  <p className="mt-2 text-xs text-slate-400">
                    {n.created_at} · {n.author || "—"}{n.expires_on ? ` · মেয়াদ ${n.expires_on}` : ""}
                  </p>
                </div>
                <div className="flex gap-2 whitespace-nowrap">
                  <button onClick={() => togglePin(n)} className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 hover:bg-slate-50">
                    {n.is_pinned ? "পিন সরান" : "📌 পিন"}
                  </button>
                  <button onClick={() => setModal(n)} className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 hover:bg-slate-50">সম্পাদনা</button>
                  <button onClick={() => remove(n)} className="px-3 py-1.5 text-xs rounded-lg border border-red-200 text-red-600 hover:bg-red-50">মুছুন</button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="flex items-center justify-between text-sm text-slate-500">
        <span>মোট {meta.total} টি · page {meta.current_page}/{meta.last_page}</span>
        <div className="flex gap-2">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40">← আগের</button>
          <button disabled={page >= meta.last_page} onClick={() => setPage(page + 1)} className="px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40">পরের →</button>
        </div>
      </div>

      {modal && (
        <NoticeFormModal
          notice={modal === "new" ? null : modal}
          classes={classes}
          onClose={() => setModal(null)}
          onSaved={saved}
        />
      )}
    </div>
  );
}