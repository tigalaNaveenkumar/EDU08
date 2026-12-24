/* Review-then-save step for imports */
var PEND = null;
function pvc(k) {
  if (!PEND || PEND.k != k) return "";
  var L = { enq: S.enq, app: S.app, stu: S.stu }[k].slice(PEND.a0),
    H = {
      enq: ["Student", "Parent", "Mobile", "Class", "Status"],
      app: ["App. no.", "Student", "Father", "Class", "Aadhaar"],
      stu: ["Student ID", "Name", "Father", "Class-Sec", "Mobile"],
    }[k],
    f = {
      enq: (e) => [e.n, e.p, e.m, e.c, e.st],
      app: (a) => [a.no, a.n, a.p, a.c, a.aa],
      stu: (s) => [s.id, s.n, s.p, s.c + "-" + s.sec, s.m],
    }[k];
  return (
    '<div class="card" style="border:2px solid var(--gold)"><b>Review imported records (' +
    PEND.ok +
    ')</b><p class="s" style="margin:6px 0 10px">These records are not saved yet. Press <b>Save imported records</b> to keep them, or <b>Discard import</b> to undo the import.</p>' +
    tb(H, L.slice(0, 50).map(f)) +
    (L.length > 50
      ? '<p class="s">Showing first 50 of ' + L.length + ".</p>"
      : "") +
    '<p><button class="o" id="pv_s">Save imported records</button> <button class="l" id="pv_d">Discard import</button></p></div>'
  );
}
