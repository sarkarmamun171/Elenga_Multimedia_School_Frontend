import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import { dashboards } from "../../config/roles";
import "../../styles/print.css";

// ---------- সংখ্যা ও তারিখ বাংলায় ----------
export const bn = (n) =>
  n === null || n === undefined || n === ""
    ? "—"
    : Number(n).toLocaleString("bn-BD", { useGrouping: false });

// "2026-2027" → "২০২৬-২০২৭" (সংখ্যা ছাড়া অংশ যেমন আছে তেমন)
export const digitsBn = (v) => String(v ?? "").replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);

// GPA সবসময় দুই দশমিকে: ৪.০০, ৩.৫০, ০.০০
export const gpaBn = (n) =>
  Number(n || 0).toLocaleString("bn-BD", { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: false });

export const money = (n) =>
  "৳ " + Number(n || 0).toLocaleString("bn-BD", { minimumFractionDigits: 0, maximumFractionDigits: 2 });

export const dateBn = (str) => {
  if (!str) return "—";
  const d = new Date(`${str}T00:00:00`);
  return Number.isNaN(d.getTime())
    ? str
    : d.toLocaleDateString("bn-BD", { day: "numeric", month: "long", year: "numeric" });
};

// ---------- ভূমিকা অনুযায়ী API-র শুরু ----------
export const baseOf = (role) => (role === "student" ? "/student" : role === "staff" ? "/staff" : "/admin");

// ---------- তথ্য আনা ----------
export function useFetch(path, params) {
  const [state, setState] = useState({ loading: true, data: null, error: "" });
  const key = JSON.stringify([path, params]);

  useEffect(() => {
    let off = false;
    setState({ loading: true, data: null, error: "" });
    api
      .get(path, { params })
      .then((r) => !off && setState({ loading: false, data: r.data, error: "" }))
      .catch((e) => {
        if (off) return;
        const errs = e.response?.data?.errors;
        const first = errs ? Object.values(errs)[0]?.[0] : null;
        setState({ loading: false, data: null, error: e.response?.data?.message || first || "তথ্য আনা যায়নি।" });
      });
    return () => { off = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return state;
}

// ---------- কাগজের বাইরের খোলস: টুলবার, লোড, ভুল ----------
export function PrintFrame({ state, children }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const back = () => {
    if (window.history.state?.idx > 0) navigate(-1);
    else navigate(dashboards[user?.role] || "/");
  };

  return (
    <div className="print-root">
      <div className="print-bar">
        <button type="button" className="pb-btn pb-main" onClick={() => window.print()} disabled={!state.data}>
          প্রিন্ট করুন / PDF সংরক্ষণ
        </button>
        <button type="button" className="pb-btn pb-line" onClick={back}>← ফিরে যান</button>
        <span className="pb-hint">
          প্রিন্ট ডায়ালগে গন্তব্য (Destination) থেকে "Save as PDF" বাছলে PDF হবে। "Headers and footers" বন্ধ রাখুন।
        </span>
      </div>

      {state.loading && <div className="print-msg">লোড হচ্ছে...</div>}
      {state.error && <div className="print-msg" role="alert">{state.error}</div>}
      {state.data && children}
    </div>
  );
}

// ---------- স্কুলের নাম ও ঠিকানা ----------
export function SchoolHead({ school, seal = true, nameClass = "ms-school", addrClass = "ms-addr" }) {
  const first = (school?.name || "S").trim().charAt(0);
  return (
    <>
      {seal && <div className="ms-seal" aria-hidden="true">{first}</div>}
      <div className={nameClass}>{school?.name}</div>
      <div className={addrClass}>
        {[school?.address, school?.phone && `ফোন ${school.phone}`].filter(Boolean).join(" · ")}
      </div>
    </>
  );
}

export const methodLabel = {
  cash: "নগদ", bkash: "bKash", nagad: "Nagad", rocket: "Rocket", bank: "ব্যাংক", cheque: "চেক",
};
