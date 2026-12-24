import { methodLabel, taka } from "../utils/format";

export default function ReceiptModal({ receipt, onClose }) {
  const { school, student, invoice, payment } = receipt;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 grid place-items-center p-4 overflow-y-auto">
      {/* ছাপার সময় শুধু #receipt দেখা যাবে */}
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #receipt, #receipt * { visibility: visible; }
          #receipt { position: absolute; left: 0; top: 0; width: 100%; box-shadow: none; }
          .no-print { display: none !important; }
        }
      `}</style>

      <div className="w-full max-w-md my-8">
        <div id="receipt" className="bg-white rounded-2xl p-6 shadow-xl">
          <div className="text-center border-b border-dashed border-slate-300 pb-4">
            <h3 className="text-lg font-bold text-slate-800">{school.name}</h3>
            {school.address && <p className="text-xs text-slate-500">{school.address}</p>}
            {school.phone && <p className="text-xs text-slate-500">ফোন: {school.phone}</p>}
            <p className="mt-2 text-sm font-semibold text-slate-700">টাকা প্রাপ্তির রশিদ</p>
          </div>

          <div className="py-4 text-sm space-y-2 border-b border-dashed border-slate-300">
            <Row k="রশিদ নম্বর" v={receipt.receipt_no} />
            <Row k="তারিখ" v={payment.paid_on} />
            <Row k="Student" v={student.name} />
            <Row k="Class" v={`${student.class} · Section ${student.section} · Roll ${student.roll}`} />
            <Row k="বিবরণ" v={invoice.title} />
            <Row k="পদ্ধতি" v={methodLabel[payment.method] + (payment.reference ? ` (${payment.reference})` : "")} />
          </div>

          <div className="py-4 text-sm space-y-2">
            <Row k="বিলের মোট" v={taka(invoice.amount)} />
            <Row k="এইবার জমা" v={taka(payment.amount)} bold />
            <Row k="মোট জমা" v={taka(invoice.paid)} />
            <Row k="বাকি" v={taka(invoice.due)} />
          </div>

          <p className="text-xs text-slate-400 text-right">গ্রহণকারী: {receipt.received_by || "—"}</p>
        </div>

        <div className="no-print flex justify-end gap-3 mt-4">
          <button onClick={onClose} className="px-4 py-2 rounded-xl bg-white text-slate-700 hover:bg-slate-100">বন্ধ করুন</button>
          <button onClick={() => window.print()} className="px-5 py-2 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700">🖨️ ছাপুন</button>
        </div>
      </div>
    </div>
  );
}

function Row({ k, v, bold }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-slate-500">{k}</span>
      <span className={`text-right ${bold ? "font-bold text-slate-900" : "text-slate-800"}`}>{v}</span>
    </div>
  );
}