import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './store/auth';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import Layout from './layouts/Layout';
import StudentsPage from './pages/StudentsPage';
import CoursesPage from './pages/CoursesPage';
import SectionsPage from './pages/SectionsPage';
import CatalogPage from './pages/CatalogPage';
import MySchedulePage from './pages/MySchedulePage';
import InstructorSectionsPage from './pages/InstructorSectionsPage';

function Protected({ children }: { children: JSX.Element }) {
  const { token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/*"
        element={
          <Protected>
            <Layout>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/students" element={<StudentsPage />} />
                <Route path="/courses" element={<CoursesPage />} />
                <Route path="/sections" element={<SectionsPage />} />
                <Route path="/catalog" element={<CatalogPage />} />
                <Route path="/schedule" element={<MySchedulePage />} />
                <Route path="/instructor/sections" element={<InstructorSectionsPage />} />
              </Routes>
            </Layout>
          </Protected>
        }
      />
    </Routes>
  );
}

export default App;
