import { useEffect, useState } from "react";
import api from "../../api/axios";
import { EmptyBox, NoticeCard, SectionTitle } from "../../components/public/parts";

export default function PublicNotices() {
  const [notices, setNotices] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/public/notices", { params: { limit: 50 } })
      .then((r) => setNotices(r.data.notices)).catch(() => setError("নোটিশ আনা যায়নি।"));
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-4 py-14">
      <SectionTitle eyebrow="📢 নোটিশ বোর্ড" title="সকল নোটিশ" />
      {error ? <EmptyBox text={error} />
        : notices === null ? <p className="text-center text-slate-400">লোড হচ্ছে...</p>
        : notices.length === 0 ? <EmptyBox text="এখন কোনো নোটিশ নেই" />
        : <div className="space-y-3">{notices.map((n) => <NoticeCard key={n.id} notice={n} />)}</div>}
    </div>
  );
}