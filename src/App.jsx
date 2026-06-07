import { useEffect, useMemo, useState } from 'react';
import Header from './components/Header';
import Protected from './components/Protected';
import { useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import CampDetail from './pages/CampDetail';
import Dashboard from './pages/Dashboard';
import PublicRegister from './pages/PublicRegister';
import StaffPool from './pages/StaffPool';
import UsersPage from './pages/UsersPage';

function parsePath() {
  const parts = window.location.pathname.split('/').filter(Boolean);
  if (parts[0] === 'register') return { public: true, type: parts[1], token: parts[2] };
  return { public: false };
}

export default function App() {
  const { firebaseUser, profile } = useAuth();
  const [route, setRoute] = useState(() => ({ page: 'dashboard', campId: null, publicRoute: parsePath() }));

  useEffect(() => {
    const publicRoute = parsePath();
    if (publicRoute.public) setRoute((r) => ({ ...r, publicRoute }));
  }, []);

  const page = useMemo(() => {
    if (route.publicRoute?.public) return <PublicRegister type={route.publicRoute.type} token={route.publicRoute.token} />;
    if (!firebaseUser) return <AuthPage />;
    if (route.campId) return <CampDetail campId={route.campId} back={() => setRoute({ page: 'dashboard', campId: null })} />;
    if (route.page === 'staff' && profile?.role === 'director') return <StaffPool />;
    if (route.page === 'users' && profile?.role === 'director') return <UsersPage />;
    return <Dashboard openCamp={(campId) => setRoute({ page: 'camp', campId })} />;
  }, [route, firebaseUser, profile]);

  if (route.publicRoute?.public) return page;

  return (
    <Protected>
      {firebaseUser && <Header page={route.page} onNavigate={(pageName) => setRoute({ page: pageName, campId: null })} />}
      {page}
    </Protected>
  );
}
