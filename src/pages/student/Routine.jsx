import { useEffect, useState } from 'react';
import api from '../../api/axios';
import RoutineGrid from '../../components/routine/RoutineGrid';

export default function StudentRoutine() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/student/routine')
      .then((r) => setData(r.data))
      .catch((e) => setError(e.response?.data?.message || 'রুটিন লোড করা যায়নি।'));
  }, []);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-gray-800">ক্লাস রুটিন</h1>
        {data && <p className="text-sm text-gray-500">{data.section}</p>}
      </div>
      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      {!data && !error && <p className="text-gray-500">লোড হচ্ছে…</p>}
      {data && <RoutineGrid data={data} />}
    </div>
  );
}