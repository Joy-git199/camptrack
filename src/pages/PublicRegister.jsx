import { useEffect, useState } from 'react';
import Alert from '../components/Alert';
import { addCamper, addCampStaff, getShareToken, listenCamp } from '../services/firestore';
import { camperEmpty, staffEmpty } from '../utils/constants';
import { formatDateTime } from '../utils/helpers';

export default function PublicRegister({ type, token }) {
  const [link, setLink] = useState(null);
  const [camp, setCamp] = useState(null);
  const [camper, setCamper] = useState(camperEmpty);
  const [staff, setStaff] = useState(staffEmpty);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getShareToken(token).then((data) => { setLink(data); setLoading(false); }).catch((e) => { setMsg(e.message); setLoading(false); });
  }, [token]);
  useEffect(() => link?.campId ? listenCamp(link.campId, setCamp) : undefined, [link?.campId]);

  if (loading) return <main className="center-card"><p>Opening registration link...</p></main>;
  if (!link || link.type !== type) return <main className="center-card"><h1>Invalid link</h1><p>This registration link could not be found.</p></main>;
  if (!link.open) return <main className="center-card"><h1>List closed</h1><p>The Camp Director has closed this registration list.</p></main>;
  if (!camp) return <main className="center-card"><p>Loading camp...</p></main>;
  if (type === 'leadership' && !camp.registrationOpen) return <main className="center-card"><h1>Leadership list closed</h1><p>The director has closed submissions for this camp.</p></main>;
  if (type === 'staff' && !camp.staffRegistrationOpen) return <main className="center-card"><h1>Staff list closed</h1><p>The director has closed staff registration for this camp.</p></main>;

  async function submitCamper(e) {
    e.preventDefault();
    setMsg('');
    try {
      if (!camper.fullName.trim()) throw new Error('Enter camper full name.');
      if (!camper.phone.trim()) throw new Error('Enter camper phone number.');
      if (!camper.invitedBy.trim()) throw new Error('Enter your name in Invited by.');
      await addCamper({ ...camper, campId: camp.id, campTitle: camp.title, campType: camp.type, year: camp.year, approved: false, submittedViaLink: true });
      setCamper(camperEmpty);
      setMsg('Submitted. The Camp Director will approve it before reception uses the list.');
    } catch (error) { setMsg(error.message); }
  }

  async function submitStaff(e) {
    e.preventDefault();
    setMsg('');
    try {
      if (!staff.fullName.trim()) throw new Error('Enter staff full name.');
      await addCampStaff({ ...staff, campId: camp.id, campTitle: camp.title, year: camp.year, submittedViaLink: true });
      setStaff(staffEmpty);
      setMsg('Staff name submitted.');
    } catch (error) { setMsg(error.message); }
  }

  return (
    <main className="auth-wrap public-wrap">
      <section className="auth-hero"><div className="brand-large">CT</div><h1>{camp.title}</h1><p>{formatDateTime(camp.date, camp.time)} {camp.venue ? `• ${camp.venue}` : ''}</p><p className="hint">Tiny instruction: fill only the requested fields. You cannot view or edit the full list after submitting.</p></section>
      {type === 'leadership' ? (
        <form className="auth-card" onSubmit={submitCamper}><h2>Leadership camper registration</h2><Alert type={msg.includes('Submitted') ? 'success' : 'error'} message={msg} onClose={() => setMsg('')} /><label>Camper full name<input value={camper.fullName} onChange={(e) => setCamper({ ...camper, fullName: e.target.value })} required /></label><label>Gender<input value={camper.gender} onChange={(e) => setCamper({ ...camper, gender: e.target.value })} /></label><label>Age<input value={camper.age} onChange={(e) => setCamper({ ...camper, age: e.target.value })} /></label><label>Phone number<input value={camper.phone} onChange={(e) => setCamper({ ...camper, phone: e.target.value })} required /></label><label>Invited by<input value={camper.invitedBy} onChange={(e) => setCamper({ ...camper, invitedBy: e.target.value })} required /></label><button className="primary">Submit name</button></form>
      ) : (
        <form className="auth-card" onSubmit={submitStaff}><h2>Camp staff registration</h2><Alert type={msg.includes('submitted') ? 'success' : 'error'} message={msg} onClose={() => setMsg('')} /><label>Full name<input value={staff.fullName} onChange={(e) => setStaff({ ...staff, fullName: e.target.value })} required /></label><label className="tick"><input type="checkbox" checked={staff.isDoctor} onChange={(e) => setStaff({ ...staff, isDoctor: e.target.checked })}/> I am a doctor</label><button className="primary">Submit staff name</button></form>
      )}
    </main>
  );
}
