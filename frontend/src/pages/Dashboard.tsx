import { useEffect, useState } from 'react';
import api from '../utils/api';

export default function Dashboard() {
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    api.get('/me').then(res => setProfile(res.data)).catch(() => setProfile(null));
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      {profile && (
        <div className="bg-white shadow rounded p-4">
          <p className="text-gray-700">Welcome, {profile.email}</p>
          <p className="text-gray-500 text-sm">Role: {profile.role}</p>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card title="Enrollment Rules" body="Prerequisite, capacity, time conflict, credit limit, and enrollment period checks are enforced by the API." />
        <Card title="Roles" body="Admin manages users, Registrar manages academic data, Instructors submit grades, Students enroll and view transcripts." />
      </div>
    </div>
  );
}

function Card({ title, body }: { title: string; body: string }) {
  return (
    <div className="bg-white shadow rounded p-4">
      <h2 className="font-semibold mb-2">{title}</h2>
      <p className="text-sm text-gray-600">{body}</p>
    </div>
  );
}
