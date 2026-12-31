import { useSearchParams } from "react-router-dom";
import { PrintFrame, useFetch, bn, digitsBn } from "./shared";

const PER_PAGE = 8;

function Card({ c, school, session }) {
  return (
    <div className="idc">
      <div className="idc-head">
        {school?.name}
        <small>{school?.address}</small>
      </div>
      <div className="idc-body">
        <div className="idc-photo">ছবি<br />এখানে</div>
        <div className="idc-info">
          <div className="idc-name">{c.name}</div>
          <div>শ্রেণি: <b>{c.class}</b> · Section <b>{c.section}</b></div>
          <div>Roll: <b>{bn(c.roll)}</b></div>
          <span className="idc-code">{c.student_code || "—"}</span>
        </div>
      </div>
      <div className="idc-foot">
        <span>শিক্ষাবর্ষ {digitsBn(session)}</span>
        <span>জরুরি: {c.guardian_phone || school?.phone || "—"}</span>
      </div>
    </div>
  );
}

// /print/id-cards?student_id=   বা   ?class_id=&section_id=
export default function IdCards() {
  const [sp] = useSearchParams();
  const params = sp.get("student_id")
    ? { student_id: sp.get("student_id") }
    : { class_id: sp.get("class_id"), section_id: sp.get("section_id") };

  const state = useFetch("/admin/print/id-cards", params);
  const cards = state.data?.cards || [];

  const pages = [];
  for (let i = 0; i < cards.length; i += PER_PAGE) pages.push(cards.slice(i, i + PER_PAGE));

  return (
    <PrintFrame state={state}>
      {state.data && cards.length === 0 && (
        <div className="print-msg">এই Section-এ কোনো চালু Student পাওয়া যায়নি।</div>
      )}
      {pages.map((group, p) => (
        <div className="paper" key={p}>
          <div className="idc-grid">
            {group.map((c) => (
              <Card key={c.student_code || c.roll} c={c} school={state.data.school} session={state.data.session} />
            ))}
          </div>
        </div>
      ))}
    </PrintFrame>
  );
}
