import InvoiceBoard from "../../components/InvoiceBoard";

export default function StaffFees() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Fee Collection</h2>
        <p className="text-sm text-slate-500">বকেয়া দেখুন ও টাকা জমা নিন</p>
      </div>
      <InvoiceBoard base="staff" />
    </div>
  );
}