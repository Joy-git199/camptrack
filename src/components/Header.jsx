import { LogOut, WifiOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Header({ onNavigate, page }) {
  const { profile, logout } = useAuth();
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  const isDirector = profile?.role === 'director' && profile?.verified;

  return (
    <header className="topbar">
      <div className="brand" onClick={() => onNavigate('dashboard')}>
        <div className="brand-mark">CT</div>
        <div>
          <strong>CampTrack</strong>
          <small>Abundant Life Ministry</small>
        </div>
      </div>
      <nav>
        <button className={page === 'dashboard' ? 'active' : ''} onClick={() => onNavigate('dashboard')}>Camps</button>
        {isDirector && <button className={page === 'staff' ? 'active' : ''} onClick={() => onNavigate('staff')}>Staff Pool</button>}
        {isDirector && <button className={page === 'users' ? 'active' : ''} onClick={() => onNavigate('users')}>Users</button>}
      </nav>
      <div className="top-actions">
        {!online && <span className="offline-pill"><WifiOff size={14} /> Offline</span>}
        <span className="user-chip">{profile?.name || 'User'}</span>
        <button className="icon-btn" onClick={logout}><LogOut size={18} /></button>
      </div>
    </header>
  );
}
