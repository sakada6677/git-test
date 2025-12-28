import { useEffect, useState } from 'react';
import api from '../utils/api';

export default function InstructorSectionsPage() {
  const [sections, setSections] = useState<any[]>([]);

  useEffect(() => {
    api.get('/instructor/sections').then(res => setSections(res.data));
  }, []);

  const finalize = async (id: number) => {
    await api.post(`/instructor/sections/${id}/finalize`);
    alert('Grades finalized');
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">My Sections</h1>
      <div className="space-y-3">
        {sections.map(sec => (
          <div key={sec.id} className="bg-white shadow rounded p-4">
            <div className="flex justify-between">
              <div>
                <p className="text-sm text-gray-500">{sec.course?.courseCode}</p>
                <h2 className="font-semibold">{sec.course?.title}</h2>
                <p className="text-xs text-gray-500">{sec.semester?.name}</p>
              </div>
              <button className="bg-green-600 text-white px-3 py-2 rounded" onClick={() => finalize(sec.id)}>Finalize Grades</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
