import { useState } from 'react';
import Alert from '../components/Alert';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'receptionist' });
  const [message, setMessage] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      if (mode === 'login') await login(form.email, form.password);
      else await register(form);
    } catch (error) {
      setMessage(error.message.replace('Firebase: ', ''));
    }
  };

  return (
    <main className="auth-wrap">
      <section className="auth-hero">
        <div className="brand-large">CT</div>
        <h1>CampTrack</h1>
        <p>Simple camp records, staff lists, file archives and attendance ticking for Abundant Life Ministry.</p>
        <ul>
          <li>Works on iPhone and Windows as a PWA</li>
          <li>Offline attendance ticking after lists are loaded</li>
          <li>Director-controlled approvals and staff verification</li>
        </ul>
      </section>
      <form className="auth-card" onSubmit={submit}>
        <h2>{mode === 'login' ? 'Login' : 'Create account'}</h2>
        <Alert type="error" message={message} onClose={() => setMessage('')} />
        {mode === 'register' && (
          <>
            <label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
            <label>Account type
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="camp-admin">Camp Admin - needs director verification</option>
                <option value="receptionist">Receptionist - needs director verification</option>
                <option value="director">Camp Director</option>
              </select>
            </label>
          </>
        )}
        <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
        <label>Password<input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength="6" /></label>
        <button className="primary" type="submit">{mode === 'login' ? 'Login' : 'Register'}</button>
        <button type="button" className="link-btn" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
          {mode === 'login' ? 'Create new account' : 'Already have an account? Login'}
        </button>
        <p className="hint">Tiny instruction: create the first director account, then use Users to verify other staff accounts.</p>
      </form>
    </main>
  );
}
