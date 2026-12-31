import { useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { PrintFrame, SchoolHead, useFetch, baseOf, bn, money, dateBn, methodLabel } from "./shared";

function Copy({ r, label }) {
  return (
    <div className="rc-copy">
      <div className="rc-top">
        <div>
          <SchoolHead school={r.school} seal={false} nameClass="rc-school" addrClass="rc-addr" />
        </div>
        <span className="rc-tag">{label}</span>
      </div>

      <div className="rc-title">ফি জমার রশিদ</div>

      <div className="rc-meta">
        <span><b>রশিদ নং:</b> {r.receipt_no}</span>
        <span><b>তারিখ:</b> {dateBn(r.payment.paid_on)}</span>
      </div>

      <div className="rc-info">
        <div><b>শিক্ষার্থী:</b> {r.student.name}</div>
        <div><b>শ্রেণি:</b> {r.student.class} · Section {r.student.section} · Roll {bn(r.student.roll)}</div>
      </div>

      <table className="rc-table">
        <thead>
          <tr><th style={{ textAlign: "left" }}>বিবরণ</th><th style={{ width: "42mm" }}>টাকা</th></tr>
        </thead>
        <tbody>
          <tr><td>{r.invoice.title} (মোট বিল)</td><td className="n">{money(r.invoice.amount)}</td></tr>
          <tr className="rc-big"><td>এই রশিদে জমা</td><td className="n">{money(r.payment.amount)}</td></tr>
          <tr><td>এই বিলে এ পর্যন্ত মোট জমা</td><td className="n">{money(r.invoice.paid)}</td></tr>
          <tr><td>বিলের বর্তমান বকেয়া</td><td className="n">{money(r.invoice.due)}</td></tr>
        </tbody>
      </table>

      <div className="rc-info" style={{ marginTop: "3mm" }}>
        <div><b>পরিশোধের মাধ্যম:</b> {methodLabel[r.payment.method] || r.payment.method}</div>
        <div><b>রেফারেন্স:</b> {r.payment.reference || "—"}</div>
      </div>

      <div className="rc-foot">
        <div>{label === "অফিস কপি" ? "অভিভাবক / জমাদাতা" : "গ্রহণকারী: " + (r.received_by || "—")}</div>
        <div>{label === "অফিস কপি" ? "গ্রহণকারী: " + (r.received_by || "—") : "স্কুলের স্বাক্ষর ও সিল"}</div>
      </div>
    </div>
  );
}

// /print/receipt/:id   (id = Payment-এর id)
export default function Receipt() {
  const { id } = useParams();
  const { user } = useAuth();
  const state = useFetch(`${baseOf(user?.role)}/payments/${id}/receipt`);

  return (
    <PrintFrame state={state}>
      {state.data && (
        <div className="paper">
          <Copy r={state.data.receipt} label="অফিস কপি" />
          <div className="rc-cut"><span>এখান থেকে কাটুন</span></div>
          <Copy r={state.data.receipt} label="অভিভাবক কপি" />
        </div>
      )}
    </PrintFrame>
  );
}
