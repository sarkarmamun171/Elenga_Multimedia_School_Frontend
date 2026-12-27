import { useEffect, useState } from "react";
import api from "../../api/axios";
import { EmptyBox, SectionTitle, TeacherCard } from "../../components/public/parts";

export default function Teachers() {
  const [teachers, setTeachers] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/public/teachers").then((r) => setTeachers(r.data.teachers)).catch(() => setError("তথ্য আনা যায়নি।"));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-14">
      <SectionTitle eyebrow="👩‍🏫 শিক্ষকবৃন্দ" title="আমাদের শিক্ষকমণ্ডলী" />
      {error ? <EmptyBox text={error} />
        : teachers === null ? <p className="text-center text-slate-400">লোড হচ্ছে...</p>
        : teachers.length === 0 ? <EmptyBox text="শিক্ষকদের তথ্য শীঘ্রই যোগ হবে" />
        : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {teachers.map((t) => <TeacherCard key={t.id} teacher={t} />)}
          </div>
        )}
    </div>
  );
}