import { useState } from "react";
import InvoiceBoard from "../../components/InvoiceBoard";
import FeeStructures from "../../components/FeeStructures";
import InvoiceGenerator from "../../components/InvoiceGenerator";

const tabs = [
  { key: "board", label: "💰 বিল ও বকেয়া" },
  { key: "generate", label: "🧾 বিল তৈরি" },
  { key: "structure", label: "⚙️ ফি নির্ধারণ" },
];

export default function Fees() {
  const [tab, setTab] = useState("board");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Fees</h2>
        <p className="text-sm text-slate-500">ফি নির্ধারণ, বিল তৈরি ও আদায়</p>
      </div>

      <div className="flex gap-2 border-b border-slate-200 overflow-x-auto">
        {tabs.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`px-4 py-2.5 text-sm font-medium -mb-px border-b-2 whitespace-nowrap transition ${
              tab === t.key ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500 hover:text-slate-700"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "board" && <InvoiceBoard base="admin" />}
      {tab === "generate" && <InvoiceGenerator />}
      {tab === "structure" && <FeeStructures />}
    </div>
  );
}