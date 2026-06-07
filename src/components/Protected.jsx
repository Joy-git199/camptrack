import { useAuth } from '../context/AuthContext';

export default function Protected({ children }) {
  const { firebaseUser, profile, loading } = useAuth();

  if (loading) return <main className="center-card"><div className="loader" /> <p>Opening CampTrack...</p></main>;
  if (!firebaseUser) return children;

  if (!profile?.verified) {
    return (
      <main className="center-card">
        <h1>Waiting for director verification</h1>
        <p>Your account was created successfully. The Camp Director must verify camp admins and receptionists before they can use the system.</p>
      </main>
    );
  }

  return children;
}
