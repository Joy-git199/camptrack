# CampTrack

CampTrack is a Firebase-powered PWA for Abundant Life Ministry camp records, leadership registration, camp staff management, file archives and simple reception attendance ticking.

## Main features

- PWA for iPhone and Windows.
- Firebase Authentication, Firestore, Storage and Hosting.
- Camp archive from 2017 onwards.
- Create default camps: Leadership, Andaba, HELP, Project Yesu.
- Director can create new camp types later.
- Kids camps: director uploads camper lists using Excel/CSV or enters names manually.
- Leadership camp: director generates WhatsApp registration link; submitted names stay pending until director approves them.
- Receptionist only ticks `Present`; no arrival time or checked-in-by workload.
- Camp convert marking is director-only.
- Camp staff per camp: leaders, volunteers, receptionists, counsellors and doctors all under one staff section.
- Director-only master staff pool; select staff for a specific camp.
- Director can upload camp staff list, manually register staff or send staff registration link.
- Director can close leadership and staff registration lists.
- Archive old hard-copy records as photos, PDFs, Word files or spreadsheets.
- Clear top error/success messages.
- Red, white and black balanced UI.

## Important difference: approval vs attendance

Approval is director control. It means a submitted leadership camper has been checked and accepted into the official camp list.

Attendance is reception check-in. It only means the camper is present on camp day.

So they are not the same.

## Upload formats

Searchable list imports support CSV, XLS and XLSX.

Word/PDF/photos are supported as archive files. They are stored safely but not automatically converted into searchable camper rows in this first version.

## Setup

See `docs/SETUP_GUIDE.md`.
