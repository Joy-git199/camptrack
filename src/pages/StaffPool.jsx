import { useEffect, useState } from 'react';
import Alert from '../components/Alert';
import { addMasterStaff, bulkAddMasterStaff, listenMasterStaff, updateMasterStaff } from '../services/firestore';
import { parseStaff } from '../services/importers';
import { staffEmpty } from '../utils/constants';

export default function StaffPool() {
  const [staff, setStaff] = useState([]);
  const [form, setForm] = useState(staffEmpty);
  const [msg, setMsg] = useState('');

  useEffect(() => listenMasterStaff(setStaff), []);

  async function submit(e) {
    e.preventDefault();
    setMsg('');
    try {
      if (!form.fullName.trim()) throw new Error('Enter staff name.');
      await addMasterStaff(form);
      setForm(staffEmpty);
      setMsg('Staff member added to master pool.');
    } catch (error) { setMsg(error.message); }
  }

  async function upload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setMsg('');
    try {
      const rows = await parseStaff(file);
      await bulkAddMasterStaff(rows);
      setMsg(`${rows.length} staff members imported into master pool.`);
    } catch (error) { setMsg(error.message); }
    e.target.value = '';
  }

  return (
    <main className="page-grid">
      <section className="panel hero-panel wide">
        <h1>Master staff pool</h1>
        <p>Only the Camp Director can access this page. Add regular ministry staff once, then tick/select them for any camp.</p>
        <Alert type={msg.includes('added') || msg.includes('imported') ? 'success' : 'error'} message={msg} onClose={() => setMsg('')} />
      </section>
      <section className="panel">
        <h2>Add staff member</h2>
        <form className="mini-form" onSubmit={submit}>
          <input placeholder="Full name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          <label className="tick"><input type="checkbox" checked={form.isDoctor} onChange={(e) => setForm({ ...form, isDoctor: e.target.checked })}/> Doctor</label>
          <button className="primary">Save</button>
        </form>
        <label className="file-btn">Upload staff Excel/CSV<input type="file" accept=".csv,.xlsx,.xls" onChange={upload} /></label>
      </section>
      <section className="panel">
        <h2>Staff list</h2>
        <div className="list">{staff.map((s) => <div className="list-row" key={s.id}><strong>{s.fullName}</strong><label className="tick"><input type="checkbox" checked={!!s.isDoctor} onChange={(e) => updateMasterStaff(s.id, { isDoctor: e.target.checked })}/> Doctor</label></div>)}</div>
      </section>
    </main>
  );
}
