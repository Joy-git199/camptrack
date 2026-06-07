import { useEffect, useMemo, useState } from 'react';
import { CalendarPlus, Search } from 'lucide-react';
import Alert from '../components/Alert';
import { createCamp, listenCamps } from '../services/firestore';
import { CAMP_TYPES, currentYear } from '../utils/constants';
import { formatDateTime } from '../utils/helpers';
import { useAuth } from '../context/AuthContext';

export default function Dashboard({ openCamp }) {
  const { profile } = useAuth();
  const [camps, setCamps] = useState([]);
  const [form, setForm] = useState({ type: 'Leadership', customType: '', year: currentYear, date: '', time: '', venue: '' });
  const [filter, setFilter] = useState('');
  const [message, setMessage] = useState('');
  const isDirector = profile?.role === 'director';
  const canManage = ['director', 'camp-admin'].includes(profile?.role);

  useEffect(() => listenCamps(setCamps), []);

  const years = useMemo(() => [...new Set(camps.map((c) => c.year))].sort((a, b) => b - a), [camps]);
  const visible = camps.filter((camp) => `${camp.title} ${camp.year}`.toLowerCase().includes(filter.toLowerCase()));

  async function submit(e) {
    e.preventDefault();
    setMessage('');
    try {
      const type = form.type === 'Other' ? form.customType.trim() : form.type;
      if (!type) throw new Error('Please enter the camp type.');
      await createCamp({
        type,
        title: `${type} ${form.year}`,
        year: Number(form.year),
        date: form.date,
        time: form.time,
        venue: form.venue,
        createdBy: profile.id,
      });
      setMessage('Camp created successfully.');
      setForm({ type: 'Leadership', customType: '', year: currentYear, date: '', time: '', venue: '' });
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <main className="page-grid">
      <section className="panel hero-panel">
        <h1>Camp archive and attendance</h1>
        <p>Start from 2017 to today. Open a camp to upload lists, approve leadership names, select staff, archive old photos and tick attendance.</p>
      </section>

      {canManage && (
        <section className="panel">
          <h2><CalendarPlus size={20} /> Create camp</h2>
          <Alert type={message.includes('success') ? 'success' : 'error'} message={message} onClose={() => setMessage('')} />
          <form className="form-grid" onSubmit={submit}>
            <label>Camp type
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                {[...CAMP_TYPES, 'Other'].map((type) => <option key={type}>{type}</option>)}
              </select>
            </label>
            {form.type === 'Other' && <label>New camp type<input value={form.customType} onChange={(e) => setForm({ ...form, customType: e.target.value })} placeholder="Example: Youth Revival" /></label>}
            <label>Year<input type="number" min="2017" max="2100" value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} /></label>
            <label>Date<input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label>
            <label>Time<input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} /></label>
            <label>Venue<input value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} placeholder="Optional" /></label>
            <button className="primary" type="submit">Save camp</button>
          </form>
          <p className="hint">Tiny instruction: camp date and time are saved here and shown automatically on all registration/check-in pages.</p>
        </section>
      )}

      <section className="panel wide">
        <div className="section-head">
          <h2>Camp years</h2>
          <label className="search"><Search size={16} /><input placeholder="Search camp or year" value={filter} onChange={(e) => setFilter(e.target.value)} /></label>
        </div>
        {years.length === 0 && <p>No camps yet. Create the first camp.</p>}
        {years.map((year) => (
          <div key={year} className="year-block">
            <h3>{year}</h3>
            <div className="cards">
              {visible.filter((camp) => camp.year === year).map((camp) => (
                <button key={camp.id} className="camp-card" onClick={() => openCamp(camp.id)}>
                  <strong>{camp.title}</strong>
                  <span>{formatDateTime(camp.date, camp.time)}</span>
                  <small>{camp.venue || 'Venue not set'}</small>
                </button>
              ))}
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}
