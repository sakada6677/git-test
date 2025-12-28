import { useEffect, useState } from 'react';
import api from '../utils/api';
import { toast } from './components/toast';

export default function CatalogPage() {
  const [sections, setSections] = useState<any[]>([]);

  useEffect(() => {
    api.get('/catalog/sections').then(res => setSections(res.data));
  }, []);

  const enroll = async (sectionId: number) => {
    try {
      const res = await api.post('/enrollments', { sectionId });
      toast(res.data.status || 'Enrolled');
    } catch (err: any) {
      toast(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">Course Catalog</h1>
      <div className="grid md:grid-cols-2 gap-4">
        {sections.map(sec => (
          <div key={sec.id} className="bg-white shadow rounded p-4 space-y-2">
            <div className="flex justify-between">
              <div>
                <p className="text-sm text-gray-500">{sec.course?.courseCode}</p>
                <h2 className="font-semibold">{sec.course?.title}</h2>
                <p className="text-xs text-gray-500">Semester {sec.semester?.name}</p>
              </div>
              <span className="text-sm bg-green-100 text-green-700 px-2 py-1 rounded">{sec.seatsLeft} seats left</span>
            </div>
            <p className="text-sm text-gray-600">Instructor: {sec.instructor?.fullName || 'TBA'}</p>
            <p className="text-xs text-gray-500">Schedule: {sec.schedules?.map((s: any) => `${s.dayOfWeek} ${s.startTime}-${s.endTime}`).join(', ')}</p>
            <button className="bg-indigo-600 text-white px-3 py-2 rounded" onClick={() => enroll(sec.id)}>Enroll</button>
          </div>
        ))}
      </div>
    </div>
  );
}
