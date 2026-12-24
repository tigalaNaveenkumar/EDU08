# ANS EDU360 – School Administration, Examination and Learning Portal

A browser-based prototype (plain HTML, CSS and JavaScript, no build step).

## Run it
1. Unzip and open `index.html` in a browser (or upload the whole folder to any web host).
2. Use HTTPS when hosting. Camera, recording, full screen and password hashing need a secure page.
3. An internet connection is needed: jsPDF, jsPDF-AutoTable, SheetJS and docx load from CDNs
   (see the `<script src=...>` lines in `index.html`).
4. First login: Login as **Admin**, username `admin`, password `admin123`. Change it in *Users & Access*.

## Folder structure
```
index.html          page shell, loads the libraries and then the scripts below in order
css/style.css       all styling (light and dark theme)
js/                 scripts, loaded in this order (they share one global scope)
  01-core.js            state, localStorage, helpers, navigation, Admission module, Profile
  02-fees.js            fee structure, collection, receipts, dues and arrears, promotion
  03-question-bank.js   question bank (8 question types, explanations, CSV/Excel import), original exam builder
  04-syllabus.js        Class > Subject > Chapter > Topic
  05-exam-master.js     exam types (Daily Test, Revision Test, Grand Test ...)
  06-results-reports.js results entry and reports (charts, PDF, weak-area analysis)
  07-learning-resources.js
  08-excel-import.js    Excel/CSV import + templates (enquiry, application, admitted students)
  09-student-exam-mode.js  proctored exam: full screen, tab-switch auto-submit, camera, recording
  10-question-paper.js  chapter/subject/class-wise exams, paper editing, PDF/Word/print
  11-print-layouts.js   print layouts for primary and higher classes
  12-import-review.js   review-then-save step for imports
  13-auth-portals.js    login, roles, notifications, teacher and student portals, user management
  14-main.js            view router and application start
```
Keep the script order in `index.html`: later files use variables and functions from earlier ones.

## Important limitations (prototype)
* All data is stored in the browser (`localStorage`), per device. There is no server or database.
* Logins are checked in the browser, so they are NOT secure. For real use, add a backend
  (API + database) that authenticates users and stores all records.
* Exam recordings are saved to the student's device, not uploaded.
* Libraries used: jsPDF 2.5.1, jsPDF-AutoTable 3.5.31, SheetJS (xlsx) 0.18.5, docx 7.8.2.

## Data model (stored under one localStorage key, `ans360`)
`enq` enquiries, `app` applications, `stu` admitted students (fees in `pay`, `arr`),
`cur` syllabus {class:{subject:{chapter:[topics]}}}, `qb` question bank, `ex` exams, `rs` results,
`qp` question papers, `lr` learning resources, `tch` teachers, `nt` notifications, `pf` profile, `adm` admin login.
