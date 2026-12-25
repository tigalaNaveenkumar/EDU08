/* Exam Master (exam types) */
/* ---- EXAM MASTER & exam builder helpers ---- */
if (!S.xm) {
  S.xm = [
    "Daily Test",
    "Revision Test-I",
    "Revision Test-II",
    "Revision Test-III",
    "Revision Test-IV",
    "Grand Test-I",
    "Grand Test-II",
  ].map((n) => ({ n: n, m: "" }));
}
function xmn() {
  return S.xm.length ? S.xm.map((x) => x.n) : ["(create in Exam Master)"];
}
function enr(x) {
  return S.stu.filter(
    (s) =>
      s.c == x.c &&
      !s.out &&
      (!x.sec || x.sec == "All" || (s.sec || "A") == x.sec),
  );
}
function groups() {
  var M = match();
  if (E.per == "Subject") return M.length ? [M] : [];
  var m = {};
  M.forEach((q) => {
    var k = E.per == "Chapter" ? q.ch : q.ch + "\u0001" + q.tp;
    (m[k] = m[k] || []).push(q);
  });
  return Object.keys(m).map((k) => m[k]);
}
function xmv() {
  var h = head(
    "Exam Master",
    "Create the types of exams you conduct (Daily Test, Revision Test-I, Grand Test-I \u2026). They appear in the Exam title pick-up list when creating an exam.",
  );
  h +=
    '<div class="card"><div class="g">' +
    fld("xm_n", "Exam type name", "text", "", 1) +
    fld("xm_m", "Notes / full marks (optional)") +
    '</div><p><button id="xm_go">Add exam type</button></p></div>';
  h +=
    '<div class="card tw"><table><tr><th>#</th><th>Exam type</th><th>Notes</th><th>Exams created</th><th></th></tr>' +
    S.xm
      .map(
        (x, i) =>
          "<tr><td>" +
          (i + 1) +
          "</td><td>" +
          esc(x.n) +
          "</td><td>" +
          esc(x.m || "") +
          "</td><td>" +
          S.ex.filter((e) => e.ti == x.n).length +
          '</td><td><button class="l xmd" data-i="' +
          i +
          '">Delete</button></td></tr>',
      )
      .join("") +
    "</table></div>";
  return h;
}
function wire5() {
  var b = $("xm_go");
  if (b)
    b.onclick = () => {
      var n = gv("xm_n");
      if (!n) {
        note = "Type the exam type name.";
        return go();
      }
      if (S.xm.some((x) => x.n.toLowerCase() == n.toLowerCase())) {
        note = "That exam type already exists.";
        return go();
      }
      S.xm.push({ n: n, m: gv("xm_m") });
      save();
      note = "Exam type added.";
      go();
    };
  [].forEach.call(document.querySelectorAll(".xmd"), (b) => {
    b.onclick = () => {
      var x = S.xm[b.dataset.i];
      if (S.ex.some((e) => e.ti == x.n)) {
        note =
          "Exams already use \u201c" +
          esc(x.n) +
          "\u201d, so it can\u2019t be deleted.";
        return go();
      }
      S.xm.splice(b.dataset.i, 1);
      save();
      go();
    };
  });
}
