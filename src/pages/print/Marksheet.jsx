import { useSearchParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { PrintFrame, SchoolHead, useFetch, baseOf, bn, dateBn, digitsBn, gpaBn } from "./shared";

// গ্রেডের ছক: আপনার GradeCalculator-এর নিয়মের হুবহু
const scale = [
  ["A+", "৮০–১০০", "৫.০০"], ["A", "৭০–৭৯", "৪.০০"], ["A-", "৬০–৬৯", "৩.৫০"],
  ["B", "৫০–৫৯", "৩.০০"], ["C", "৪০–৪৯", "২.০০"], ["D", "৩৩–৩৯", "১.০০"], ["F", "০–৩২", "০.০০"],
];

function Sheet({ data }) {
  const { school, student, exam, result, session } = data;
  const subjects = result.subjects || [];
  const complete = result.complete;
  const passed = complete && result.passed !== false && Number(result.gpa) > 0;
  const grandFull = subjects.length * Number(exam.full_marks);

  return (
    <div className="paper">
      <div className="ms-frame">
        {!exam.is_published && <div className="ms-water">খসড়া</div>}
        {exam.is_published && !complete && <div className="ms-water">অসম্পূর্ণ</div>}

        <div className="ms-head">
          <SchoolHead school={school} />
          <div className="ms-title">একাডেমিক মার্কশিট</div>
          <div className="ms-sub">{exam.name}{session ? ` · শিক্ষাবর্ষ ${digitsBn(session)}` : ""}</div>
        </div>

        <div className="ms-info">
          <div><b>শিক্ষার্থীর নাম</b> {student.name}</div>
          <div><b>Student ID</b> {student.student_code || "—"}</div>
          <div><b>শ্রেণি</b> {student.class}</div>
          <div><b>Section</b> {student.section}</div>
          <div><b>Roll</b> {bn(student.roll)}</div>
          <div><b>অভিভাবক</b> {student.guardian_name || "—"}</div>
          <div><b>জন্মতারিখ</b> {dateBn(student.date_of_birth)}</div>
          <div><b>পরীক্ষার তারিখ</b> {dateBn(exam.date)}</div>
        </div>

        <table className="ms-table">
          <thead>
            <tr>
              <th style={{ width: "12mm" }}>ক্রম</th>
              <th style={{ textAlign: "left" }}>বিষয়</th>
              <th style={{ width: "26mm" }}>পূর্ণমান</th>
              <th style={{ width: "30mm" }}>প্রাপ্ত নম্বর</th>
              <th style={{ width: "22mm" }}>Grade</th>
            </tr>
          </thead>
          <tbody>
            {subjects.map((s, i) => (
              <tr key={s.subject}>
                <td className="c">{bn(i + 1)}</td>
                <td>{s.subject}</td>
                <td className="c">{bn(exam.full_marks)}</td>
                <td className="c">{s.absent ? "অনুপস্থিত" : bn(s.marks)}</td>
                <td className={`c ${s.grade === "F" ? "f" : ""}`}>{s.grade || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="ms-sum">
          <div><small>মোট নম্বর</small><strong>{complete ? `${bn(result.total)} / ${bn(grandFull)}` : "—"}</strong></div>
          <div><small>GPA</small><strong>{complete ? gpaBn(result.gpa) : "—"}</strong></div>
          <div>
            <small>ফলাফল</small>
            <strong className={passed ? "ms-pass" : "ms-fail"}>
              {complete ? (passed ? "উত্তীর্ণ" : "অকৃতকার্য") : "অপেক্ষমাণ"}
            </strong>
          </div>
        </div>

        <div className="ms-scale">
          <table>
            <thead>
              <tr><th>Grade</th>{scale.map((r) => <th key={r[0]}>{r[0]}</th>)}</tr>
            </thead>
            <tbody>
              <tr><td>শতকরা নম্বর</td>{scale.map((r) => <td key={r[0]}>{r[1]}</td>)}</tr>
              <tr><td>Grade Point</td>{scale.map((r) => <td key={r[0]}>{r[2]}</td>)}</tr>
            </tbody>
          </table>
        </div>

        <div className="ms-sign">
          <div>শ্রেণি শিক্ষক</div>
          <span className="ms-date">ছাপার তারিখ: {dateBn(new Date().toISOString().slice(0, 10))}</span>
          <div>অধ্যক্ষ / প্রধান শিক্ষক</div>
        </div>
      </div>
    </div>
  );
}

// Admin: ?student_id=&exam_id=      Student: ?exam_id= (শুধু নিজের)
export default function Marksheet() {
  const { user } = useAuth();
  const [sp] = useSearchParams();
  const isStudent = user?.role === "student";

  const params = isStudent
    ? { exam_id: sp.get("exam_id") }
    : { student_id: sp.get("student_id"), exam_id: sp.get("exam_id") };

  const state = useFetch(`${baseOf(user?.role)}/print/marksheet`, params);

  return <PrintFrame state={state}>{state.data && <Sheet data={state.data} />}</PrintFrame>;
}
