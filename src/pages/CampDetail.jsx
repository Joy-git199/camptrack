import { useEffect, useMemo, useState } from 'react';
import { Copy, FileUp, Lock, Users } from 'lucide-react';
import Alert from '../components/Alert';
import ConfirmationModal from '../components/ConfirmationModal';
import { useAuth } from '../context/AuthContext';
import {
  addCamper,
  addCampStaff,
  assignStaffToCamp,
  bulkAddCampers,
  closeShareToken,
  deleteCamp,
  createShareToken,
  deleteCamper,
  deleteCampStaff,
  listenArchiveFiles,
  listenCamp,
  listenCampers,
  listenCampStaff,
  listenMasterStaff,
  updateCamper,
  updateCamp,
  uploadArchiveFile,
} from '../services/firestore';
import { parseCampers, parseStaff } from '../services/importers';
import { camperEmpty, staffEmpty } from '../utils/constants';
import { downloadText, formatDateTime, makeShareUrl } from '../utils/helpers';

export default function CampDetail({ campId, back }) {
  const { profile } = useAuth();
  const [camp, setCamp] = useState(null);
  const [campers, setCampers] = useState([]);
  const [campStaff, setCampStaff] = useState([]);
  const [masterStaff, setMasterStaff] = useState([]);
  const [archives, setArchives] = useState([]);
  const [msg, setMsg] = useState('');
  const [camper, setCamper] = useState(camperEmpty);
  const [staff, setStaff] = useState(staffEmpty);
  const [selectedStaff, setSelectedStaff] = useState({});
  const [share, setShare] = useState({ leadership: '', staff: '' });
  const [search, setSearch] = useState('');
  const [confirm, setConfirm] = useState({ 
    show: false, 
    title: '', 
    description: '', 
    confirmText: '', 
    isDangerous: false, 
    onConfirm: () => {} 
  });

  const isDirector = profile?.role === 'director';
  const isLeadership = camp?.type?.toLowerCase() === 'leadership';
  const canManage = ['director', 'camp-admin'].includes(profile?.role);
  const canTick = ['director', 'camp-admin', 'receptionist'].includes(profile?.role);

  useEffect(() => listenCamp(campId, setCamp), [campId]);
  useEffect(() => listenCampers(campId, setCampers), [campId]);
  useEffect(() => listenCampStaff(campId, setCampStaff), [campId]);
  useEffect(() => listenArchiveFiles(campId, setArchives), [campId]);
  useEffect(() => (isDirector ? listenMasterStaff(setMasterStaff) : undefined), [isDirector]);

  const approvedCampers = campers.filter((c) => c.approved);
  const pendingCampers = campers.filter((c) => !c.approved);
  const filteredCampers = campers.filter((c) => `${c.fullName} ${c.phone || ''} ${c.invitedBy || ''}`.toLowerCase().includes(search.toLowerCase()));
  const stats = useMemo(() => ({
    total: approvedCampers.length,
    present: approvedCampers.filter((c) => c.attendance).length,
    pending: pendingCampers.length,
    converts: campers.filter((c) => c.campConvert).length,
  }), [campers]);

  if (!camp) return <main className="center-card"><p>Loading camp...</p></main>;

  function ask(title, description, confirmText, isDangerous, onConfirm) {
    setConfirm({ show: true, title, description, confirmText, isDangerous, onConfirm });
  }

  async function generateLink(type) {
    setMsg('');
    try {
      const token = await createShareToken(camp.id, type);
      const url = makeShareUrl(type, token);
      setShare((s) => ({ ...s, [type]: url }));
      await navigator.clipboard?.writeText(url);
      setMsg(`${type === 'leadership' ? 'Leadership camper' : 'Staff'} registration link created and copied.`);
    } catch (error) { setMsg(error.message); }
  }

  async function toggleClosed(field) {
    const isReg = field === 'registrationOpen';
    const currentVal = camp[field];
    const action = currentVal ? 'Close' : 'Reopen';
    const typeLabel = isReg ? 'leadership registration' : 'staff registration';
    
    ask(
      `${action} ${typeLabel}?`,
      currentVal 
        ? `${isReg ? 'Leaders' : 'Staff'} will no longer be able to submit names using the registration link.`
        : `${isReg ? 'Leaders' : 'Staff'} will be able to submit names using the registration link again.`,
      `${action} List`,
      currentVal,
      async () => {
        await updateCamp(camp.id, { [field]: !currentVal });
        setMsg(`${isReg ? 'Registration' : 'Staff'} list ${currentVal ? 'closed' : 'reopened'}.`);
      }
    );
  }

  async function manualCamper(e) {
    e.preventDefault();
    setMsg('');
    try {
      if (!camper.fullName.trim()) throw new Error('Enter camper name.');
      await addCamper({ ...camper, campId: camp.id, campTitle: camp.title, campType: camp.type, year: camp.year, approved: true });
      setCamper(camperEmpty);
      setMsg('Camper saved.');
    } catch (error) { setMsg(error.message); }
  }

  async function importCampers(e) {
    setMsg('');
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const rows = await parseCampers(file, isLeadership);
      if (!rows.length) throw new Error('No valid names found in that file.');
      ask(
        'Import campers?',
        `This will add ${rows.length} campers to the ${camp.title} list.`,
        'Import',
        false,
        async () => {
          await bulkAddCampers(rows, { campId: camp.id, campTitle: camp.title, campType: camp.type, year: camp.year, approved: true });
          setMsg(`${rows.length} campers imported successfully.`);
        }
      );
    } catch (error) { setMsg(error.message); }
    e.target.value = '';
  }

  async function manualStaff(e) {
    e.preventDefault();
    setMsg('');
    try {
      if (!staff.fullName.trim()) throw new Error('Enter staff name.');
      await addCampStaff({ ...staff, campId: camp.id, campTitle: camp.title, year: camp.year });
      setStaff(staffEmpty);
      setMsg('Camp staff saved.');
    } catch (error) { setMsg(error.message); }
  }

  async function importStaffToCamp(e) {
    setMsg('');
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const rows = await parseStaff(file);
      ask(
        'Import staff?',
        `This will add ${rows.length} staff members to this camp.`,
        'Import',
        false,
        async () => {
          await Promise.all(rows.map((row) => addCampStaff({ ...row, campId: camp.id, campTitle: camp.title, year: camp.year })));
          setMsg(`${rows.length} staff members imported successfully.`);
        }
      );
    } catch (error) { setMsg(error.message); }
    e.target.value = '';
  }

  async function assignSelected() {
    const chosen = masterStaff.filter((s) => selectedStaff[s.id]);
    if (!chosen.length) return setMsg('Select staff from the master staff pool first.');
    ask(
      'Assign selected staff?',
      `This will add ${chosen.length} staff members to ${camp.title}.`,
      'Assign',
      false,
      async () => {
        await assignStaffToCamp(chosen, camp);
        setSelectedStaff({});
        setMsg(`${chosen.length} staff members assigned successfully.`);
      }
    );
  }

  async function archiveUpload(e) {
    setMsg('');
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await uploadArchiveFile(camp, file, 'Previous or current camp record');
      setMsg('Archive file uploaded.');
    } catch (error) { setMsg(error.message); }
    e.target.value = '';
  }

  function exportCsv() {
    const header = isLeadership 
      ? ['Name','Gender','Age','Phone','Invited By','Attendance',...(isDirector ? ['Camp Convert'] : [])] 
      : ['Name','Gender','Age','Class','Attendance',...(isDirector ? ['Camp Convert'] : [])];
    
    const lines = approvedCampers.map((c) => isLeadership
      ? [c.fullName,c.gender,c.age,c.phone,c.invitedBy,c.attendance?'Present':'Absent',...(isDirector ? [c.campConvert?'Yes':'No'] : [])]
      : [c.fullName,c.gender,c.age,c.className,c.attendance?'Present':'Absent',...(isDirector ? [c.campConvert?'Yes':'No'] : [])]
    );
    const csv = [header, ...lines].map((r) => r.map((x) => `"${String(x || '').replaceAll('"','""')}"`).join(',')).join('\n');
    downloadText(`${camp.title}-attendance.csv`, csv, 'text/csv');
  }

  return (
    <main className="page-grid">
      <section className="panel wide camp-title">
        <div className="action-row">
          <button className="link-btn" onClick={back}>← Back to camps</button>
          {isDirector && <button className="danger ghost" onClick={() => ask('Delete this camp?', 'This will permanently remove the camp and all its related records. This action cannot be undone.', 'Delete Camp', true, async () => { await deleteCamp(camp.id); back(); })}>Delete Camp</button>}
        </div>
        <h1>{camp.title}</h1>
        <p>{formatDateTime(camp.date, camp.time)} {camp.venue ? `• ${camp.venue}` : ''}</p>
        <div className="stats-row">
          <span>Total approved: <b>{stats.total}</b></span>
          <span>Present: <b>{stats.present}</b></span>
          {isDirector && <span>Pending approval: <b>{stats.pending}</b></span>}
          {isDirector && <span>Camp converts: <b>{stats.converts}</b></span>}
        </div>
        <Alert type={msg.includes('saved') || msg.includes('created') || msg.includes('imported') || msg.includes('uploaded') ? 'success' : 'error'} message={msg} onClose={() => setMsg('')} />
      </section>

      {canManage && (
        <section className="panel">
          <h2>Camper list</h2>
          <p className="hint">Tiny instruction: kids camps use upload/manual entry. Leadership can use WhatsApp link, then director approves names before reception sees them.</p>
          <div className="action-row">
            <label className="file-btn"><FileUp size={16} /> Upload Excel/CSV<input type="file" accept=".csv,.xlsx,.xls" onChange={importCampers} /></label>
            {isLeadership && isDirector && <button onClick={() => generateLink('leadership')}><Copy size={16} /> Create WhatsApp link</button>}
            <button onClick={exportCsv}>Export CSV</button>
          </div>
          {share.leadership && <input className="share-box" readOnly value={share.leadership} />}
          {isLeadership && isDirector && <button className="danger" onClick={() => toggleClosed('registrationOpen')}><Lock size={16}/> {camp.registrationOpen ? 'Close leadership list' : 'Open leadership list'}</button>}
          <form className="mini-form" onSubmit={manualCamper}>
            <input placeholder="Full name" value={camper.fullName} onChange={(e) => setCamper({ ...camper, fullName: e.target.value })} />
            <input placeholder="Gender" value={camper.gender} onChange={(e) => setCamper({ ...camper, gender: e.target.value })} />
            <input placeholder="Age" value={camper.age} onChange={(e) => setCamper({ ...camper, age: e.target.value })} />
            {isLeadership ? <><input placeholder="Phone" value={camper.phone} onChange={(e) => setCamper({ ...camper, phone: e.target.value })} /><input placeholder="Invited by" value={camper.invitedBy} onChange={(e) => setCamper({ ...camper, invitedBy: e.target.value })} /></> : <input placeholder="Class" value={camper.className} onChange={(e) => setCamper({ ...camper, className: e.target.value })} />}
            <button className="primary">Add</button>
          </form>
        </section>
      )}

      <section className="panel">
        <h2>Reception attendance</h2>
        <p className="hint">Reception only ticks present. No arrival time and no checked-in-by field.</p>
        <input className="full" placeholder="Search name" value={search} onChange={(e) => setSearch(e.target.value)} />
        <div className="list compact-list">
          {filteredCampers.filter((c) => c.approved || isDirector).map((c) => (
            <div className={`list-row ${!c.approved ? 'muted' : ''}`} key={c.id}>
              <div>
                <strong>{c.fullName}</strong>
                <small>{isLeadership ? `${c.phone || 'No phone'} ${c.invitedBy ? `• Invited by ${c.invitedBy}` : ''}` : `${c.className ? `Class ${c.className}` : 'Class not set'}`}</small>
              </div>
              <div className="row-actions">
                {isDirector && !c.approved && (
                  <button 
                    className="primary" 
                    onClick={() => ask(
                      'Approve this camper?', 
                      'This leadership camper will be moved to the official attendance list.', 
                      'Approve', 
                      false, 
                      async () => { 
                        await updateCamper(c.id, { approved: true }); 
                        setMsg('Camper approved successfully.');
                      }
                    )}
                  >
                    Approve
                  </button>
                )}
                {canTick && c.approved && <label className="tick"><input type="checkbox" checked={!!c.attendance} onChange={(e) => updateCamper(c.id, { attendance: e.target.checked })} /> Present</label>}
                {isDirector && (
                  <label className="tick director-only">
                    <input 
                      type="checkbox" 
                      checked={!!c.campConvert} 
                      onChange={(e) => {
                        const val = e.target.checked;
                        ask(
                          val ? 'Mark as camp convert?' : 'Remove convert mark?',
                          val ? 'Confirm this camper made a spiritual commitment at camp.' : 'This will remove the convert record.',
                          'Confirm',
                          false,
                          async () => { 
                            await updateCamper(c.id, { campConvert: val }); 
                            setMsg(val ? 'Camper marked as convert.' : 'Convert mark removed.');
                          }
                        );
                      }} 
                    /> Convert
                  </label>
                )}
                {isDirector && (
                  <button 
                    className="danger ghost" 
                    onClick={() => ask(
                      c.approved ? 'Delete this camper?' : 'Reject submission?', 
                      c.approved ? 'This will permanently remove the record from the camp list.' : 'This pending registration will be rejected and removed.', 
                      c.approved ? 'Delete' : 'Reject', 
                      true, 
                      async () => { 
                        await deleteCamper(c.id); 
                        setMsg(c.approved ? 'Camper deleted successfully.' : 'Submission rejected.');
                      }
                    )}
                  >
                    {c.approved ? 'Delete' : 'Reject'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {canManage && (
        <section className="panel wide">
          <h2><Users size={20}/> Camp staff for {camp.title}</h2>
          <p className="hint">All leaders, volunteers, receptionists, counsellors and doctors are stored as camp staff. Mark doctor only when needed.</p>
          <div className="action-row">
            <label className="file-btn"><FileUp size={16} /> Upload staff Excel/CSV<input type="file" accept=".csv,.xlsx,.xls" onChange={importStaffToCamp} /></label>
            {isDirector && <button onClick={() => generateLink('staff')}><Copy size={16} /> Create staff link</button>}
            {isDirector && <button className="danger" onClick={() => toggleClosed('staffRegistrationOpen')}><Lock size={16}/> {camp.staffRegistrationOpen ? 'Close staff list' : 'Open staff list'}</button>}
          </div>
          {share.staff && <input className="share-box" readOnly value={share.staff} />}
          <form className="mini-form" onSubmit={manualStaff}>
            <input placeholder="Staff full name" value={staff.fullName} onChange={(e) => setStaff({ ...staff, fullName: e.target.value })} />
            <label className="tick"><input type="checkbox" checked={staff.isDoctor} onChange={(e) => setStaff({ ...staff, isDoctor: e.target.checked })} /> Doctor</label>
            <button className="primary">Add staff</button>
          </form>
          {isDirector && <div className="master-select"><h3>Select from master staff pool</h3><div className="staff-grid">{masterStaff.map((s) => <label key={s.id}><input type="checkbox" checked={!!selectedStaff[s.id]} onChange={(e) => setSelectedStaff({ ...selectedStaff, [s.id]: e.target.checked })}/>{s.fullName}{s.isDoctor ? ' • Doctor' : ''}</label>)}</div><button onClick={assignSelected}>Assign selected</button></div>}
          <div className="cards">{campStaff.map((s) => (
            <div className="staff-card" key={s.id}>
              <strong>{s.fullName}</strong>
              <small>{s.isDoctor ? 'Doctor' : 'Camp staff'}</small>
              {isDirector && <button className="danger ghost" onClick={() => ask('Remove staff member?', 'This will remove the staff member from this specific camp.', 'Remove', true, async () => { await deleteCampStaff(s.id); setMsg('Staff member removed successfully.'); })}>Remove</button>}
            </div>
          ))}</div>
        </section>
      )}

      {canManage && (
        <section className="panel wide">
          <h2>Archive files and photos</h2>
          <p className="hint">Use this for hard-copy records from 2017 onwards: photos, PDFs, Word files or scanned documents. Excel/CSV imports are for searchable lists.</p>
          <label className="file-btn"><FileUp size={16}/> Upload archive file<input type="file" accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.csv" onChange={archiveUpload} /></label>
          <div className="file-list">{archives.map((f) => <a key={f.id} href={f.url} target="_blank" rel="noreferrer">{f.fileName}</a>)}</div>
        </section>
      )}
      
      <ConfirmationModal 
        isOpen={confirm.show} 
        onClose={() => setConfirm({ ...confirm, show: false })}
        onConfirm={confirm.onConfirm}
        title={confirm.title}
        description={confirm.description}
        confirmText={confirm.confirmText}
        isDangerous={confirm.isDangerous}
      />
    </main>
  );
}
