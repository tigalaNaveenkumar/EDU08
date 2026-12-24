/* Core: state, storage, helpers, navigation, Admission module (dashboard, enquiry, application, fee-and-confirm, admitted students), Profile */

var KEY = "ans360";
var S = { enq: [], app: [], stu: [], n: 0 };
try {
  var r = localStorage.getItem(KEY);
  if (r) S = JSON.parse(r);
} catch (e) {}
S.pf = S.pf || {
  name: "ANS EDU360",
  sub: "A.N.S. Academy",
  tag: "Shaping Bright Futures",
  addr: "",
  mob: "",
  email: "",
  web: "",
  prin: "",
  udise: "",
  logo: "",
};
S.qb = S.qb || [];
S.ex = S.ex || [];
S.qn = S.qn || 0;
S.fs = S.fs || {};
S.T = S.T || ["Term 1", "Term 2", "Term 3"];
S.yr = S.yr || "2026-27";
S.rn = S.rn || 0;
function save() {
  if (typeof PEND != "undefined" && PEND) return;
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch (e) {}
}
var V = "dash",
  P = null,
  note = "";
var CL = [
  "Nursery",
  "LKG",
  "UKG",
  "I",
  "II",
  "III",
  "IV",
  "V",
  "VI",
  "VII",
  "VIII",
  "IX",
  "X",
];
var ST = ["New", "Follow-up", "Positive", "Not interested"];
var NAV = [
  ["dash", "Admission Dashboard"],
  ["enq", "1. Enquiry"],
  ["app", "2. Application (Transfer-in)"],
  ["fee", "3. Admission Fee & Confirm"],
  ["stu", "4. Admitted Students"],
];
var FEE = [
  ["fstr", "Fee Structure"],
  ["mfee", "Fee Collection & Slips"],
  ["fdue", "Dues & Arrears"],
  ["fpro", "Promote to Next Class"],
];
var MOD = [
  ["msy", "Syllabus (Chapters & Topics)"],
  ["mqb", "Question Bank"],
  ["mxm", "Exam Master"],
  ["mqp", "Question Paper Generator"],
  ["mexam", "Online Exams"],
  ["mcon", "Conduct Exam & Results"],
  ["mlearn", "Learning Resources"],
  ["mrep", "Reports"],
  ["mass", "Assessment"],
];
function $(i) {
  return document.getElementById(i);
}
function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
  });
}
function fee(c) {
  var i = CL.indexOf(c);
  return i < 4 ? 5000 : i < 9 ? 6000 : i < 11 ? 7000 : 8000;
}
function tui(c) {
  return fee(c) * 6;
}
function opts(a, v) {
  return a
    .map(function (x) {
      return "<option" + (x == v ? " selected" : "") + ">" + x + "</option>";
    })
    .join("");
}
function fld(id, l, t, v, req) {
  return (
    "<div><label>" +
    l +
    (req ? " *" : "") +
    '</label><input id="' +
    id +
    '" type="' +
    (t || "text") +
    '" value="' +
    esc(v || "") +
    '"></div>'
  );
}
function sel(id, l, a, v) {
  return (
    "<div><label>" +
    l +
    '</label><select id="' +
    id +
    '">' +
    opts(a, v) +
    "</select></div>"
  );
}
function gv(id) {
  var e = $(id);
  return e ? e.value.trim() : "";
}
function nav() {
  if (ME && ME.role != "admin") return navR();
  var h =
    '<div class="brand" style="display:flex;gap:10px;align-items:center">' +
    (S.pf.logo
      ? '<img src="' +
        S.pf.logo +
        '" style="width:38px;height:38px;object-fit:contain;background:#fff;border-radius:6px">'
      : "") +
    "<div><b>" +
    esc(S.pf.name) +
    "</b><small>" +
    esc(S.pf.tag) +
    "</small></div></div>";
  h +=
    '<a data-v="prof" class="' +
    (V == "prof" ? "on" : "") +
    '">👤 Profile</a><div class="grp">Administration</div>';
  h +=
    '<a data-v="dash" class="' +
    (["dash", "enq", "app", "fee", "stu"].indexOf(V) > -1 ? "on" : "") +
    '">🎓 Admission</a>';
  NAV.forEach(function (x) {
    h +=
      '<a class="sub ' +
      (V == x[0] ? "on" : "") +
      '" data-v="' +
      x[0] +
      '">' +
      x[1] +
      "</a>";
  });
  h +=
    '<a data-v="fstr" class="' +
    (FEE.some(function (x) {
      return x[0] == V;
    })
      ? "on"
      : "") +
    '">💰 Fee</a>';
  FEE.forEach(function (x) {
    h +=
      '<a class="sub ' +
      (V == x[0] ? "on" : "") +
      '" data-v="' +
      x[0] +
      '">' +
      x[1] +
      "</a>";
  });
  h +=
    '<a data-v="usr" class="' +
    (V == "usr" ? "on" : "") +
    '">\ud83d\udd10 Users & Access</a><a data-v="ntf" class="' +
    (V == "ntf" ? "on" : "") +
    '">\ud83d\udd14 Notifications' +
    ub() +
    "</a>";
  h += '<div class="grp">Student Data Feeds</div>';
  MOD.forEach(function (x) {
    h +=
      '<a class="' +
      (V == x[0] ? "on" : "") +
      '" data-v="' +
      x[0] +
      '">' +
      x[1] +
      "</a>";
  });
  h +=
    '<a data-v="out" style="margin-top:auto;border-top:1px solid #ffffff33">\u238b Logout (' +
    esc(ME.n) +
    ")</a>";
  $("nav").innerHTML = h;
  bindNav();
}
function head(t, s) {
  return (
    "<h2>" +
    t +
    '</h2><p class="s">' +
    s +
    "</p>" +
    (note ? '<div class="msg">' + note + "</div>" : "") +
    (PEND && PEND.v != V
      ? '<div class="msg" style="background:#E79A1A33;border-color:var(--gold)">An import is waiting to be saved. Go back to the <b>' +
        { enq: "Enquiry", app: "Application", stu: "Admitted Students" }[
          PEND.k
        ] +
        "</b> tab and press Save or Discard.</div>"
      : "")
  );
}
function flow() {
  return '<div class="flow"><span>Enquiry</span><span>→ Positive?</span><span>→ Application / Transfer-in</span><span>→ Admission fee paid</span><span>→ Confirmed + Student ID</span><span>→ Fee · Exams · Learning · Reports · Assessment</span></div>';
}
function cnt(a, f) {
  return a.filter(f).length;
}
function dash() {
  var pos = cnt(S.enq, function (e) {
      return e.st == "Positive";
    }),
    pend = cnt(S.app, function (a) {
      return a.st == "Fee pending";
    });
  var mx = Math.max(1, S.enq.length);
  var h =
    head("Admission Dashboard", "Live overview of the admission funnel") +
    flow();
  h +=
    '<div class="kp"><div><b>' +
    S.enq.length +
    "</b>Enquiries</div><div><b>" +
    pos +
    "</b>Positive</div><div><b>" +
    S.app.length +
    "</b>Applications</div><div><b>" +
    pend +
    "</b>Fee pending</div><div><b>" +
    S.stu.length +
    "</b>Admitted</div><div><b>₹" +
    S.stu
      .reduce(function (t, s) {
        return t + s.paid;
      }, 0)
      .toLocaleString("en-IN") +
    "</b>Admission fee collected</div><div><b>" +
    inr(
      S.stu.reduce(function (t, s) {
        return t + due(s);
      }, 0),
    ) +
    "</b>Total school dues</div></div>";
  h += '<div class="card"><b>Funnel</b>';
  [
    ["Enquiries", S.enq.length],
    ["Positive", pos],
    ["Applications", S.app.length],
    ["Admitted", S.stu.length],
  ].forEach(function (x) {
    h +=
      '<p style="margin:10px 0 2px">' +
      x[0] +
      " – " +
      x[1] +
      '</p><div class="bar"><i style="width:' +
      (x[1] / mx) * 100 +
      '%"></i></div>';
  });
  h += "</div>";
  h +=
    '<div class="card"><b>Admitted by class</b><div class="tw"><table><tr><th>Class</th><th>Students</th></tr>';
  CL.forEach(function (c) {
    var n = cnt(S.stu, function (s) {
      return s.cls == c;
    });
    if (n) h += "<tr><td>" + c + "</td><td>" + n + "</td></tr>";
  });
  h += "</table></div></div>";
  return h;
}
function enq() {
  var h = head(
    "Enquiry",
    "Record every enquiry. Mark it Positive to move it to an application.",
  );
  h += impCard("enq");
  h +=
    '<div class="card"><div class="g">' +
    fld("e_n", "Student name", "text", "", 1) +
    fld("e_p", "Parent / guardian name", "text", "", 1) +
    fld("e_m", "Mobile", "tel", "", 1) +
    fld("e_e", "Email", "email") +
    sel("e_c", "Class applied for", CL) +
    fld("e_s", "Previous school (if any)") +
    sel("e_src", "Source", [
      "Walk-in",
      "Phone",
      "Referral",
      "Social media",
      "Banner / Flyer",
      "Website",
    ]) +
    sel("e_st", "Status", ST) +
    fld("e_f", "Next follow-up date", "date") +
    '</div><div style="margin:10px 0"><label>Remarks</label><textarea id="e_r" rows="2"></textarea></div><button id="e_go">Save enquiry</button></div>';
  h +=
    '<div class="card tw"><table><tr><th>Date</th><th>Student</th><th>Parent / Mobile</th><th>Class</th><th>Status</th><th></th></tr>';
  S.enq.forEach(function (e, i) {
    h +=
      "<tr><td>" +
      e.d +
      "</td><td>" +
      esc(e.n) +
      "<br><small>" +
      esc(e.src) +
      "</small></td><td>" +
      esc(e.p) +
      "<br>" +
      esc(e.m) +
      "</td><td>" +
      e.c +
      '</td><td><select data-i="' +
      i +
      '" class="est">' +
      opts(ST, e.st) +
      "</select></td><td>" +
      (e.st == "Positive" && !e.conv
        ? '<button class="o" data-i="' + i + '">Convert to application</button>'
        : e.conv
          ? '<span class="b ok">Converted</span>'
          : "") +
      "</td></tr>";
  });
  if (!S.enq.length) h += '<tr><td colspan="6">No enquiries yet.</td></tr>';
  return h + "</table></div>";
}
function appf() {
  var p = P || {};
  var h = head(
    "Application (Transfer-in)",
    "Complete the admission form. Fields follow the Neo Royal / UDISE admission form. * = mandatory.",
  );
  h += impCard("app");
  h +=
    '<div class="card"><div class="g">' +
    fld("a_n", "Student name (as per records)", "text", p.n, 1) +
    sel("a_g", "Gender", ["Male", "Female", "Other"], p.g) +
    fld("a_dob", "Date of birth", "date", p.dob, 1) +
    fld("a_mo", "Mother\u2019s name", "text", p.mo, 1) +
    fld("a_fa", "Father\u2019s name", "text", p.p, 1) +
    fld("a_gu", "Guardian (if any)", "text", p.gu) +
    fld("a_aa", "Aadhaar number of student", "text", p.aa, 1) +
    fld("a_an", "Name as per Aadhaar", "text", p.an) +
    fld("a_ad", "Address", "text", p.ad, 1) +
    fld("a_pin", "Pincode", "text", p.pin, 1) +
    fld("a_m", "Mobile", "tel", p.m, 1) +
    fld("a_alt", "Alternate mobile", "tel", p.alt) +
    fld("a_e", "Email", "email", p.e) +
    fld("a_mt", "Mother tongue", "text", p.mt, 1) +
    sel("a_c", "Class applied for", CL, p.c) +
    sel("a_sec", "Section", ["A", "B", "C", "D"], p.sec) +
    sel("a_med", "Medium", ["English", "Telugu"], p.med) +
    sel("a_soc", "Social category", ["General", "SC", "ST", "OBC"], p.soc) +
    fld("a_rel", "Religion", "text", p.rel) +
    sel(
      "a_bg",
      "Blood group",
      ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"],
      p.bg,
    ) +
    sel("a_bpl", "BPL beneficiary", ["No", "Yes"], p.bpl) +
    sel("a_cw", "CWSN", ["No", "Yes"], p.cw) +
    fld("a_im1", "Identification mark 1", "text", p.im1) +
    fld("a_im2", "Identification mark 2", "text", p.im2) +
    "</div>";
  h +=
    '<h4>Transfer-in details</h4><div class="g">' +
    fld("a_ps", "Previous school name", "text", p.ps) +
    fld("a_pc", "Class last studied", "text", p.pc) +
    fld("a_tc", "Transfer certificate no.", "text", p.tc) +
    sel(
      "a_res",
      "Result in previous class",
      ["Promoted", "Passed", "Not Promoted", "Repeater"],
      p.res,
    ) +
    fld("a_pm", "Marks (%)", "number", p.pm) +
    fld("a_att", "Days attended", "number", p.att) +
    "</div>";
  h += '<h4>Documents received</h4><div class="g">';
  [
    "Birth Certificate",
    "Aadhaar Card",
    "Transfer Certificate",
    "Previous Marks Memo",
    "Caste Certificate",
    "Photographs (2)",
    "Address Proof",
  ].forEach(function (d, i) {
    h +=
      '<label><input type="checkbox" class="dc" value="' +
      d +
      '" style="width:auto"> ' +
      d +
      "</label>";
  });
  h +=
    '</div><div style="margin-top:12px"><button id="a_go">Submit application</button></div></div>';
  h +=
    '<div class="card tw"><table><tr><th>App. no.</th><th>Student</th><th>Class</th><th>Status</th></tr>';
  S.app.forEach(function (a) {
    h +=
      "<tr><td>" +
      a.no +
      "</td><td>" +
      esc(a.n) +
      "</td><td>" +
      a.c +
      '</td><td><span class="b ' +
      (a.st == "Admitted" ? "ok" : "w") +
      '">' +
      a.st +
      "</span></td></tr>";
  });
  if (!S.app.length) h += '<tr><td colspan="4">No applications yet.</td></tr>';
  return h + "</table></div>";
}
function feev() {
  var h = head(
    "Admission Fee & Confirmation",
    "Receive the admission fee. On payment the admission is confirmed and the student ID is generated automatically.",
  );
  var L = S.app.filter(function (a) {
    return a.st == "Fee pending";
  });
  h +=
    '<div class="card tw"><table><tr><th>App. no.</th><th>Student</th><th>Class</th><th>Amount ₹</th><th>Mode</th><th></th></tr>';
  L.forEach(function (a) {
    h +=
      "<tr><td>" +
      a.no +
      "</td><td>" +
      esc(a.n) +
      "</td><td>" +
      a.c +
      '</td><td><input id="f_a' +
      a.no +
      '" type="number" value="' +
      fee(a.c) +
      '" style="width:90px"></td><td><select id="f_m' +
      a.no +
      '">' +
      opts(["Cash", "UPI", "Card", "Bank transfer"]) +
      '</select></td><td><button class="o" data-no="' +
      a.no +
      '">Fee paid → Confirm admission</button></td></tr>';
  });
  if (!L.length)
    h += '<tr><td colspan="6">No applications awaiting fee.</td></tr>';
  return h + "</table></div>";
}
function stu() {
  var h = head(
    "Admitted Students",
    "Confirmed admissions with auto-generated IDs",
  );
  h += impCard("stu");
  h +=
    '<div class="card tw"><table><tr><th>Student ID</th><th>Admission no.</th><th>Name</th><th>Class</th><th>Parent / Mobile</th><th>Receipt</th></tr>';
  S.stu.forEach(function (s) {
    h +=
      "<tr><td><b>" +
      s.id +
      "</b></td><td>" +
      s.adm +
      "</td><td>" +
      esc(s.n) +
      "</td><td>" +
      s.c +
      "</td><td>" +
      esc(s.p) +
      "<br>" +
      esc(s.m) +
      "</td><td>" +
      s.rc +
      " · ₹" +
      s.paid +
      "<br><small>" +
      s.mode +
      " · " +
      s.d +
      "</small></td></tr>";
  });
  if (!S.stu.length)
    h += '<tr><td colspan="6">No admitted students yet.</td></tr>';
  return h + "</table></div>";
}
var SUBJ = "Telugu, Hindi, English, Mathematics, Science, Social Studies";
function mod(t, s, cols, fn) {
  var h =
    head(t, s) +
    '<div class="card tw"><table><tr><th>Student ID</th><th>Name</th><th>Class</th>' +
    cols
      .map(function (c) {
        return "<th>" + c + "</th>";
      })
      .join("") +
    "</tr>";
  S.stu.forEach(function (x) {
    h +=
      "<tr><td>" +
      x.id +
      "</td><td>" +
      esc(x.n) +
      "</td><td>" +
      x.c +
      "</td>" +
      fn(x)
        .map(function (c) {
          return "<td>" + c + "</td>";
        })
        .join("") +
      "</tr>";
  });
  if (!S.stu.length)
    h +=
      '<tr><td colspan="' +
      (3 + cols.length) +
      '">Populated automatically when admissions are confirmed.</td></tr>';
  return h + "</table></div>";
}
