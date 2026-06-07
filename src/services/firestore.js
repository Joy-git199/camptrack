import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../firebase/firebase';

export const col = (name) => collection(db, name);
export const docRef = (name, id) => doc(db, name, id);

export async function createUserProfile(uid, data) {
  await setDoc(doc(db, 'users', uid), {
    ...data,
    role: data.role || 'pending',
    verified: data.role === 'director',
    createdAt: serverTimestamp(),
  }, { merge: true });
}

export function listenUser(uid, cb) {
  return onSnapshot(doc(db, 'users', uid), (snap) => cb(snap.exists() ? { id: snap.id, ...snap.data() } : null));
}

export async function getUser(uid) {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export function listenUsers(cb) {
  return onSnapshot(query(col('users'), orderBy('createdAt', 'desc')), (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
}

export async function updateUserRole(uid, role, verified = true) {
  await updateDoc(doc(db, 'users', uid), { role, verified, updatedAt: serverTimestamp() });
}

export async function createCamp(data) {
  return addDoc(col('camps'), { ...data, createdAt: serverTimestamp(), registrationOpen: true, staffRegistrationOpen: true });
}

export function listenCamps(cb) {
  return onSnapshot(query(col('camps'), orderBy('year', 'desc')), (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
}

export function listenCamp(campId, cb) {
  return onSnapshot(doc(db, 'camps', campId), (snap) => cb(snap.exists() ? { id: snap.id, ...snap.data() } : null));
}

export async function updateCamp(campId, data) {
  await updateDoc(doc(db, 'camps', campId), { ...data, updatedAt: serverTimestamp() });
}

export async function deleteCamp(campId) {
  await deleteDoc(doc(db, 'camps', campId));
}

export function listenCampers(campId, cb) {
  return onSnapshot(query(col('campers'), where('campId', '==', campId)), (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
}

export async function addCamper(data) {
  return addDoc(col('campers'), { ...data, attendance: false, approved: data.approved ?? true, campConvert: false, createdAt: serverTimestamp() });
}

export async function bulkAddCampers(rows, base) {
  const batch = writeBatch(db);
  rows.forEach((row) => {
    const r = doc(col('campers'));
    batch.set(r, { ...base, ...row, attendance: false, approved: base.approved ?? true, campConvert: false, createdAt: serverTimestamp() });
  });
  await batch.commit();
}

export async function updateCamper(id, data) {
  await updateDoc(doc(db, 'campers', id), { ...data, updatedAt: serverTimestamp() });
}

export async function deleteCamper(id) {
  await deleteDoc(doc(db, 'campers', id));
}

export function listenMasterStaff(cb) {
  return onSnapshot(query(col('staffMaster'), orderBy('fullName', 'asc')), (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
}

export async function addMasterStaff(data) {
  return addDoc(col('staffMaster'), { ...data, createdAt: serverTimestamp() });
}

export async function bulkAddMasterStaff(rows) {
  const batch = writeBatch(db);
  rows.forEach((row) => {
    const r = doc(col('staffMaster'));
    batch.set(r, { ...row, createdAt: serverTimestamp() });
  });
  await batch.commit();
}

export async function updateMasterStaff(id, data) {
  await updateDoc(doc(db, 'staffMaster', id), { ...data, updatedAt: serverTimestamp() });
}

export function listenCampStaff(campId, cb) {
  return onSnapshot(query(col('campStaff'), where('campId', '==', campId)), (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
}

export async function assignStaffToCamp(staff, camp) {
  const batch = writeBatch(db);
  staff.forEach((member) => {
    const r = doc(col('campStaff'));
    batch.set(r, {
      campId: camp.id,
      campTitle: camp.title,
      year: camp.year,
      fullName: member.fullName,
      isDoctor: !!member.isDoctor,
      sourceStaffId: member.id || null,
      createdAt: serverTimestamp(),
    });
  });
  await batch.commit();
}

export async function addCampStaff(data) {
  return addDoc(col('campStaff'), { ...data, createdAt: serverTimestamp() });
}

export async function deleteCampStaff(id) {
  await deleteDoc(doc(db, 'campStaff', id));
}

export async function createShareToken(campId, type) {
  const token = crypto.randomUUID();
  await setDoc(doc(db, 'shareLinks', token), { campId, type, open: true, createdAt: serverTimestamp() });
  return token;
}

export async function getShareToken(token) {
  const snap = await getDoc(doc(db, 'shareLinks', token));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function closeShareToken(token) {
  await updateDoc(doc(db, 'shareLinks', token), { open: false, closedAt: serverTimestamp() });
}

export async function uploadArchiveFile(camp, file, label = 'Archive file') {
  const path = `archives/${camp.year}/${camp.id}/${Date.now()}-${file.name}`;
  const fileRef = ref(storage, path);
  await uploadBytes(fileRef, file);
  const url = await getDownloadURL(fileRef);
  return addDoc(col('archiveFiles'), {
    campId: camp.id,
    campTitle: camp.title,
    year: camp.year,
    label,
    fileName: file.name,
    fileType: file.type,
    url,
    path,
    createdAt: serverTimestamp(),
  });
}

export function listenArchiveFiles(campId, cb) {
  return onSnapshot(query(col('archiveFiles'), where('campId', '==', campId)), (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
}
