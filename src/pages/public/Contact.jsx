import { useOutletContext } from "react-router-dom";
import { SectionTitle } from "../../components/public/parts";

export default function Contact() {
  const { info } = useOutletContext();
  const s = info?.school;

  const items = [
    { icon: "📍", label: "ঠিকানা", value: s?.address },
    { icon: "📞", label: "ফোন", value: s?.phone, href: s?.phone && `tel:${s.phone}` },
    { icon: "✉️", label: "ইমেইল", value: s?.email, href: s?.email && `mailto:${s.email}` },
    { icon: "🔗", label: "Facebook", value: s?.facebook_url && "আমাদের পেজ দেখুন", href: s?.facebook_url },
  ].filter((i) => i.value);

  return (
    <div className="max-w-3xl mx-auto px-4 py-14">
      <SectionTitle eyebrow="📬 যোগাযোগ" title="আমাদের সাথে যোগাযোগ করুন"
        subtitle="ভর্তি বা অন্য যেকোনো তথ্যের জন্য সরাসরি স্কুল অফিসে যোগাযোগ করুন।" />

      {items.length === 0 ? (
        <div className="p-10 bg-white rounded-2xl border border-slate-200 text-center text-slate-400">
          যোগাযোগের তথ্য শীঘ্রই যোগ করা হবে।
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {items.map((i) => (
            <div key={i.label} className="bg-white rounded-2xl p-6 border border-slate-200">
              <div className="text-3xl">{i.icon}</div>
              <p className="mt-3 text-sm text-slate-500">{i.label}</p>
              {i.href ? (
                <a href={i.href} target={i.label === "Facebook" ? "_blank" : undefined} rel="noreferrer"
                  className="font-medium text-indigo-600 hover:underline break-words">{i.value}</a>
              ) : (
                <p className="font-medium text-slate-800">{i.value}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}