import { useEffect, useState } from 'react';
import { listenUsers, updateUserRole } from '../services/firestore';

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  useEffect(() => listenUsers(setUsers), []);

  return (
    <main className="page-grid">
      <section className="panel hero-panel wide"><h1>User verification</h1><p>Verify camp admins and receptionists. Sensitive director-only data remains hidden until a user is verified.</p></section>
      <section className="panel wide">
        <div className="list">
          {users.map((u) => (
            <div className="list-row" key={u.id}>
              <div><strong>{u.name || u.email}</strong><small>{u.email} • {u.role} • {u.verified ? 'Verified' : 'Not verified'}</small></div>
              <div className="row-actions">
                <select value={u.role} onChange={(e) => updateUserRole(u.id, e.target.value, u.verified)}>
                  <option value="director">Director</option><option value="camp-admin">Camp Admin</option><option value="receptionist">Receptionist</option><option value="follow-up">Follow-up</option><option value="pending">Pending</option>
                </select>
                <button onClick={() => updateUserRole(u.id, u.role, !u.verified)}>{u.verified ? 'Unverify' : 'Verify'}</button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
