export function normalize(value) {
  return String(value || '').trim().replace(/\s+/g, ' ');
}

export function titleCase(value) {
  return normalize(value)
    .toLowerCase()
    .replace(/(^|\s)\S/g, (letter) => letter.toUpperCase());
}

export function formatDateTime(dateValue, timeValue) {
  if (!dateValue && !timeValue) return 'Date/time not set';
  return `${dateValue || 'No date'} ${timeValue ? `at ${timeValue}` : ''}`.trim();
}

export function makeShareUrl(type, token) {
  return `${window.location.origin}/register/${type}/${token}`;
}

export function dedupeKey(record) {
  return `${normalize(record.fullName).toLowerCase()}|${normalize(record.phone).toLowerCase()}|${normalize(record.invitedBy).toLowerCase()}`;
}

export function downloadText(filename, content, type = 'text/plain') {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
