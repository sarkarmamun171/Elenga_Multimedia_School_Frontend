import MarksEntry from "../../components/MarksEntry";

export default function StaffMarks() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">নম্বর প্রদান</h2>
        <p className="text-sm text-slate-500">পরীক্ষা, Class ও বিষয় বেছে নম্বর দিন</p>
      </div>
      <MarksEntry base="staff" />
    </div>
  );
}