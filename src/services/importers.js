import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { titleCase, normalize } from '../utils/helpers';

function mapCamper(row, isLeadership) {
  const value = (keys) => {
    for (const key of keys) {
      const found = Object.keys(row).find((k) => normalize(k).toLowerCase() === key.toLowerCase());
      if (found && row[found] !== undefined) return normalize(row[found]);
    }
    return '';
  };

  return {
    fullName: titleCase(value(['name', 'full name', 'camper name'])),
    gender: value(['gender', 'sex']),
    age: value(['age']),
    phone: isLeadership ? value(['phone', 'phone number', 'contact']) : '',
    invitedBy: isLeadership ? titleCase(value(['invited by', 'leader', 'staff', 'submitted by'])) : '',
    className: isLeadership ? '' : value(['class', 'class name']),
  };
}

function mapStaff(row) {
  const value = (keys) => {
    for (const key of keys) {
      const found = Object.keys(row).find((k) => normalize(k).toLowerCase() === key.toLowerCase());
      if (found && row[found] !== undefined) return normalize(row[found]);
    }
    return '';
  };
  const doctorValue = value(['doctor', 'is doctor']);
  return {
    fullName: titleCase(value(['name', 'full name', 'staff name'])),
    isDoctor: ['yes', 'true', 'doctor'].includes(doctorValue.toLowerCase()),
  };
}

export async function parseRowsFromFile(file) {
  const ext = file.name.split('.').pop().toLowerCase();
  if (ext === 'csv') {
    return new Promise((resolve, reject) => {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (res) => resolve(res.data),
        error: reject,
      });
    });
  }

  if (['xlsx', 'xls'].includes(ext)) {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array' });
    const firstSheet = workbook.SheetNames[0];
    return XLSX.utils.sheet_to_json(workbook.Sheets[firstSheet], { defval: '' });
  }

  throw new Error('Only CSV, XLS or XLSX files can be imported into lists. Word/PDF/photos can be uploaded as archive files.');
}

export async function parseCampers(file, isLeadership) {
  const rows = await parseRowsFromFile(file);
  return rows.map((row) => mapCamper(row, isLeadership)).filter((r) => r.fullName);
}

export async function parseStaff(file) {
  const rows = await parseRowsFromFile(file);
  return rows.map(mapStaff).filter((r) => r.fullName);
}
