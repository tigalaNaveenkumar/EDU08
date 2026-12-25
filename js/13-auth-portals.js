/* Login, roles, notifications, teacher and student portals, Users & Access */
/* ---- LOGIN, ROLES, NOTIFICATIONS, TEACHER & STUDENT PORTALS ---- */
S.adm = S.adm || { u: "admin", h: "", def: 1 };
S.tch = S.tch || [];
S.nt = S.nt || [];
var ME = null;
try {
  var _m = sessionStorage.getItem("ans360me");
  if (_m) ME = JSON.parse(_m);
} catch (e) {}
var AS = { t: "", c: "X", s: "" },
  CRED = null;
async function hs(p) {
  try {
    var b = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode("ans360|" + p),
    );
    return [].map
      .call(new Uint8Array(b), (x) => x.toString(16).padStart(2, "0"))
      .join("");
  } catch (e) {
    return "p:" + btoa(unescape(encodeURIComponent(p)));
  }
}
function rnd() {
  var a = "abcdefghjkmnpqrstuvwxyz23456789",
    o = "",
    u = new Uint8Array(6);
  crypto.getRandomValues(u);
  u.forEach((x) => {
    o += a[x % a.length];
  });
  return o;
}
function meS() {
  return ME && ME.role == "student"
    ? S.stu.filter((s) => s.id == ME.id)[0]
    : null;
}
function tA() {
  var t =
    ME && ME.role == "teacher" ? S.tch.filter((x) => x.id == ME.id)[0] : null;
  return t ? t.a : [];
}
function can(c, s) {
  return !ME || ME.role != "teacher" || tA().some((x) => x.c == c && x.s == s);
}
function ccl() {
  if (ME && ME.role == "teacher")
    return CL.filter((c) => tA().some((x) => x.c == c));
  var s = meS();
  return s ? [s.c] : CL;
}
function EXL() {
  return S.ex.filter((x) => can(x.c, x.s));
}
function lvls() {
  return ME && ME.role == "student"
    ? ["Subject-wise", "Chapter-wise", "Topic-wise"]
    : LVL;
}
function defV() {
  return !ME
    ? ""
    : ME.role == "admin"
      ? "dash"
      : ME.role == "teacher"
        ? "tdash"
        : "sdash";
}
function okv(v) {
  var T = [
      "tdash",
      "msy",
      "mqb",
      "mqp",
      "mexam",
      "mcon",
      "mlearn",
      "mrep",
      "ntf",
    ],
    St = ["sdash", "sexam", "mlearn", "mrep", "ntf"];
  return ME.role == "admin"
    ? ["tdash", "sdash", "sexam"].indexOf(v) < 0
    : ME.role == "teacher"
      ? T.indexOf(v) > -1
      : St.indexOf(v) > -1;
}
function initRole() {
  if (!ME || ME.role == "admin") return;
  if (ME.role == "teacher") {
    var c = (tA()[0] || {}).c;
    if (c) {
      QD.c = E.cls = G.c = L2.c = SY.c = c;
    }
  } else {
    var s = meS();
    if (s) {
      L2.c = s.c;
      L2.sec = s.sec || "A";
    }
  }
  R.l = "Subject-wise";
  R.c = "All";
  R.s = "All";
}
if (ME) initRole();
function brandH() {
  return (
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
    "</small></div></div>"
  );
}
function ub() {
  var n = ntfList().filter((x) => !(x.r || {})[ME.id]).length;
  return n ? " (" + n + ")" : "";
}
function bindNav() {
  [].forEach.call($("nav").querySelectorAll("a"), (a) => {
    a.onclick = () => {
      if (a.dataset.v == "out") return logout();
      V = a.dataset.v;
      P = null;
      CRED = null;
      note = "";
      go();
    };
  });
}
function navR() {
  var T = ME.role == "teacher",
    L = T
      ? [
          ["tdash", "\ud83d\udcca Dashboard"],
          ["msy", "Syllabus (Chapters & Topics)"],
          ["mqb", "Question Bank"],
          ["mqp", "Question Paper Generator"],
          ["mexam", "Online Exams"],
          ["mcon", "Conduct Exam & Results"],
          ["mlearn", "Learning Resources"],
          ["mrep", "Reports"],
          ["ntf", "\ud83d\udd14 Notifications" + ub()],
        ]
      : [
          ["sdash", "\ud83d\udcca Dashboard"],
          ["sexam", "\ud83d\udcdd My Online Exams"],
          ["mlearn", "\ud83d\udcda Learning Resources"],
          ["mrep", "\ud83d\udcc8 My Results"],
          ["ntf", "\ud83d\udd14 Notifications" + ub()],
        ];
  $("nav").innerHTML =
    brandH() +
    '<div class="grp">' +
    (T ? "Teacher" : "Student") +
    " portal</div>" +
    L.map(
      (x) =>
        '<a data-v="' +
        x[0] +
        '" class="' +
        (V == x[0] ? "on" : "") +
        '">' +
        x[1] +
        "</a>",
    ).join("") +
    '<a data-v="out" style="margin-top:auto;border-top:1px solid #ffffff33">\u238b Logout (' +
    esc(ME.n) +
    ")</a>";
  bindNav();
}
function loginUI() {
  $("nav").style.display = "none";
  var P = S.pf;
  $("m").innerHTML =
    '<div style="max-width:380px;margin:6vh auto"><div class="card" style="text-align:center">' +
    (P.logo
      ? '<img src="' + P.logo + '" style="height:64px;margin-bottom:6px"><br>'
      : "") +
    "<h2>" +
    esc(P.name) +
    '</h2><p class="s">' +
    esc(P.tag || "") +
    '</p><div style="text-align:left"><label>Login as</label><select id="lg_r"><option>Admin</option><option>Teacher</option><option>Student</option></select><label style="margin-top:8px">Username (students: Student ID)</label><input id="lg_u" autocomplete="username"><label style="margin-top:8px">Password</label><input id="lg_p" type="password" autocomplete="current-password"></div><p id="lg_e" style="color:var(--bad);min-height:22px"></p><button id="lg_go" style="width:100%">Login</button>' +
    (S.adm.def
      ? '<p class="s" style="margin-top:10px">First time? Admin login: admin / admin123. Change it in Users &amp; Access.</p>'
      : "") +
    "</div></div>";
  $("lg_go").onclick = doLogin;
  $("lg_p").onkeydown = (e) => {
    if (e.key == "Enter") doLogin();
  };
}
async function doLogin() {
  var r = gv("lg_r"),
    u = gv("lg_u").toLowerCase(),
    p = $("lg_p").value,
    ok = null;
  if (r == "Admin") {
    if (
      u == S.adm.u.toLowerCase() &&
      (S.adm.def ? p == "admin123" : (await hs(p)) == S.adm.h)
    )
      ok = { role: "admin", id: "admin", n: "Administrator" };
  } else if (r == "Teacher") {
    var t = S.tch.filter((x) => x.u.toLowerCase() == u)[0];
    if (t && t.h && (await hs(p)) == t.h)
      ok = { role: "teacher", id: t.id, n: t.n };
  } else {
    var s = S.stu.filter((x) => x.id.toLowerCase() == u)[0];
    if (s && s.h && (await hs(p)) == s.h)
      ok = { role: "student", id: s.id, n: s.n };
  }
  if (!ok) {
    $("lg_e").textContent = "Wrong username or password.";
    return;
  }
  ME = ok;
  try {
    sessionStorage.setItem("ans360me", JSON.stringify(ME));
  } catch (e) {}
  initRole();
  V = defV();
  go();
}
function logout() {
  ME = null;
  try {
    sessionStorage.removeItem("ans360me");
  } catch (e) {}
  go();
}
function ntfList() {
  var s = meS();
  return S.nt
    .filter((n) => {
      var t = n.to.t;
      if (ME.role == "admin") return true;
      if (ME.role == "teacher")
        return (
          t == "all" ||
          t == "allT" ||
          (t == "teacher" && n.to.id == ME.id) ||
          n.from.id == ME.id
        );
      return (
        t == "all" ||
        t == "allS" ||
        (t == "class" &&
          s &&
          n.to.c == s.c &&
          (n.to.sec == "All" || n.to.sec == (s.sec || "A"))) ||
        (t == "student" && n.to.id == ME.id)
      );
    })
    .sort((a, b) => b.id.localeCompare(a.id));
}
function tl(n) {
  var t = n.to,
    tc = S.tch.filter((x) => x.id == t.id)[0];
  return {
    all: "Everyone",
    allT: "All teachers",
    allS: "All students",
    class: "Class " + t.c + (t.sec != "All" ? "-" + t.sec : ""),
    teacher: "Teacher: " + (tc ? tc.n : "?"),
    student: "Student " + t.id,
  }[t.t];
}
function ntfBox() {
  var L = ntfList().slice(0, 3);
  return (
    '<div class="card"><b>Recent notifications</b>' +
    (L.map(
      (n) =>
        '<p style="margin:8px 0"><b>' +
        esc(n.t) +
        "</b> <small>" +
        esc(n.from.n) +
        " \u00b7 " +
        n.d +
        "</small><br>" +
        esc(n.msg) +
        "</p>",
    ).join("") || "<p>No notifications.</p>") +
    "</div>"
  );
}
function ntfv() {
  var A = ME.role == "admin",
    h = head(
      "Notifications",
      A
        ? "Send notifications to teachers and students."
        : ME.role == "teacher"
          ? "Messages from the administrator. You can also message students of your classes."
          : "Messages from the administrator and your teachers.",
    );
  if (ME.role != "student") {
    var tops = A
        ? [
            "Everyone",
            "All teachers",
            "All students",
            "Class students",
            "One teacher",
            "One student",
          ]
        : ["Class students", "One student"],
      sts = S.stu.filter((s) => A || tA().some((x) => x.c == s.c));
    h +=
      '<div class="card"><b>Send a notification</b><div class="g" style="margin-top:8px">' +
      sel("nt_t", "Send to", tops, tops[0]) +
      sel("nt_c", "Class (for class students)", ccl(), ccl()[0]) +
      sel("nt_s", "Section", ["All", "A", "B", "C", "D"], "All") +
      (A
        ? '<div><label>Teacher (for one teacher)</label><select id="nt_tc">' +
          S.tch
            .map(
              (t) => '<option value="' + t.id + '">' + esc(t.n) + "</option>",
            )
            .join("") +
          "</select></div>"
        : "") +
      '<div><label>Student (for one student)</label><select id="nt_st">' +
      sts
        .map(
          (s) =>
            '<option value="' +
            s.id +
            '">' +
            s.id +
            " \u00b7 " +
            esc(s.n) +
            "</option>",
        )
        .join("") +
      "</select></div>" +
      fld("nt_ti", "Title") +
      '</div><div style="margin:10px 0"><label>Message</label><textarea id="nt_m" rows="3"></textarea></div><button id="nt_go">Send</button></div>';
  }
  var L = ntfList();
  h +=
    '<div class="card"><b>' +
    (A ? "All notifications" : "Inbox") +
    " (" +
    L.length +
    ")</b>" +
    (L.map(
      (n) =>
        '<div style="border-top:1px solid var(--bd);padding:10px 0"><b>' +
        esc(n.t) +
        "</b>" +
        ((n.r || {})[ME.id] ? "" : ' <span class="b w">New</span>') +
        "<br><small>From " +
        esc(n.from.n) +
        " (" +
        n.from.role +
        ") \u00b7 To " +
        esc(tl(n)) +
        " \u00b7 " +
        n.d +
        "</small><p>" +
        esc(n.msg) +
        "</p>" +
        (A || n.from.id == ME.id
          ? '<button class="l ntd" data-id="' + n.id + '">Delete</button>'
          : "") +
        "</div>",
    ).join("") || "<p>No notifications yet.</p>") +
    "</div>";
  L.forEach((n) => {
    n.r = n.r || {};
    n.r[ME.id] = 1;
  });
  save();
  return h;
}
function tdash() {
  var Aa = tA(),
    h = head(
      "Teacher Dashboard",
      "Welcome, " +
        esc(ME.n) +
        ". You can see and manage only the subjects assigned to you by the administrator.",
    );
  if (!Aa.length)
    return (
      h +
      '<div class="card">No subjects have been assigned to you yet. Please contact the administrator.</div>' +
      ntfBox()
    );
  var rows = Aa.map((a) => {
    var rs = S.rs.filter((r) => r.c == a.c && r.s == a.s),
      g = rs.reduce((t, r) => t + r.g, 0),
      m = rs.reduce((t, r) => t + r.t, 0);
    return {
      r: [
        a.c,
        a.s,
        S.stu.filter((s) => s.c == a.c && !s.out).length,
        Object.keys((S.cur[a.c] || {})[a.s] || {}).length,
        S.qb.filter((q) => q.c == a.c && q.s == a.s).length,
        S.ex.filter((x) => x.c == a.c && x.s == a.s).length,
        rs.length,
        pct(g, m) + "%",
      ],
      p: pct(g, m),
      l: "Cl " + a.c + " " + a.s,
    };
  });
  var cl = uniq(Aa.map((a) => a.c));
  h +=
    '<div class="kp"><div><b>' +
    Aa.length +
    "</b>Assigned subjects</div><div><b>" +
    cl.reduce((t, c) => t + S.stu.filter((s) => s.c == c && !s.out).length, 0) +
    "</b>Students in my classes</div><div><b>" +
    rows.reduce((t, x) => t + x.r[4], 0) +
    "</b>Questions in bank</div><div><b>" +
    rows.reduce((t, x) => t + x.r[5], 0) +
    "</b>Exams</div></div>";
  h +=
    '<div class="card"><b>My subjects</b>' +
    tb(
      [
        "Class",
        "Subject",
        "Students",
        "Chapters",
        "Questions",
        "Exams",
        "Results",
        "Avg %",
      ],
      rows.map((x) => x.r),
    ) +
    '<img src="' +
    barImg(
      rows.map((x) => x.l),
      rows.map((x) => x.p),
      "Average % by assigned subject",
    ) +
    '" style="max-width:100%;margin-top:8px;border:1px solid var(--bd);border-radius:8px"></div>';
  return h + ntfBox();
}
function sdash() {
  var s = meS();
  if (!s) return head("Dashboard", "Student record not found.");
  var xs = S.ex.filter((x) => enr(x).indexOf(s) > -1),
    rs = S.rs.filter((r) => r.sid == s.id),
    pe = xs.filter((x) => !rs.some((r) => r.ex == x.id)),
    g = rs.reduce((t, r) => t + r.g, 0),
    m = rs.reduce((t, r) => t + r.t, 0),
    h = head(
      "Student Dashboard",
      "Welcome, " + esc(s.n) + " \u00b7 Class " + cs(s) + " \u00b7 ID " + s.id,
    );
  h +=
    '<div class="kp"><div><b>' +
    pe.length +
    "</b>Exams to attempt</div><div><b>" +
    rs.length +
    "</b>Exams completed</div><div><b>" +
    pct(g, m) +
    "%</b>Overall average</div></div>";
  h +=
    '<div class="card"><b>Exams to attempt</b>' +
    (pe.length
      ? tb(
          ["Exam", "Subject", "Minutes"],
          pe.map((x) => [x.name, x.s, x.d]),
        ) + '<p><button id="go_ex">Go to My Online Exams</button></p>'
      : "<p>No pending exams.</p>") +
    "</div>";
  var by = {};
  rs.forEach((r) => {
    var o = by[r.s] || (by[r.s] = { g: 0, m: 0 });
    o.g += r.g;
    o.m += r.t;
  });
  var K = Object.keys(by);
  if (K.length)
    h +=
      '<div class="card"><b>Subject-wise performance</b>' +
      tb(
        ["Subject", "Marks", "Total", "Average %"],
        K.map((k) => [k, by[k].g, by[k].m, pct(by[k].g, by[k].m) + "%"]),
      ) +
      '<img src="' +
      barImg(
        K,
        K.map((k) => pct(by[k].g, by[k].m)),
        "Subject-wise average %",
      ) +
      '" style="max-width:100%;margin-top:8px;border:1px solid var(--bd);border-radius:8px"><p><button class="l" id="go_rp">Open detailed results (topic, chapter, subject)</button></p></div>';
  return h + ntfBox();
}
function sexv() {
  var s = meS(),
    h = head(
      "My Online Exams",
      "Exams for your class. Press Start and follow the exam rules shown.",
    );
  if (!s) return h;
  var L = S.ex.filter((x) => enr(x).indexOf(s) > -1);
  h +=
    '<div class="card tw"><table><tr><th>Exam</th><th>Subject</th><th>Questions</th><th>Marks</th><th>Minutes</th><th>Rules</th><th></th></tr>' +
    L.map((x) => {
      var r = S.rs.filter((z) => z.ex == x.id && z.sid == s.id)[0];
      return (
        "<tr><td>" +
        esc(x.name) +
        "</td><td>" +
        x.s +
        "</td><td>" +
        x.qs.length +
        "</td><td>" +
        x.t +
        "</td><td>" +
        x.d +
        "</td><td><small>" +
        pbadgeText(x) +
        "</small></td><td>" +
        (r
          ? '<span class="b ok">Completed ' + r.g + " / " + r.t + "</span>"
          : '<button class="o sx" data-id="' + x.id + '">Start exam</button>') +
        "</td></tr>"
      );
    }).join("") +
    (L.length
      ? ""
      : '<tr><td colspan="7">No exams for your class yet.</td></tr>') +
    "</table></div>";
  return h;
}
function usrv() {
  var h = head(
    "Users & Access",
    "Create teacher logins, assign subjects and manage student passwords. A teacher sees only the subjects assigned to them. Students log in with their Student ID.",
  );
  h +=
    '<div class="card"><b>Administrator login</b><div class="g" style="margin-top:8px">' +
    fld("ad_u", "Admin username", "text", S.adm.u) +
    '<div><label>New password</label><input id="ad_p" type="password" placeholder="Leave blank to keep"></div></div><p><button id="ad_s">Save admin login</button></p></div>';
  h +=
    '<div class="card"><b>Add teacher</b><div class="g" style="margin-top:8px">' +
    fld("tc_n", "Teacher name", "text", "", 1) +
    fld("tc_u", "Username", "text", "", 1) +
    '<div><label>Password *</label><input id="tc_p" type="password"></div></div><p><button id="tc_add">Add teacher</button></p></div>';
  if (!S.tch.some((t) => t.id == AS.t)) AS.t = (S.tch[0] || {}).id || "";
  var ss = subs(AS.c);
  if (ss.indexOf(AS.s) < 0) AS.s = ss[0] || "";
  h +=
    '<div class="card"><b>Assign subject to teacher</b><div class="g" style="margin:8px 0"><div><label>Teacher</label><select id="as_t">' +
    S.tch
      .map(
        (t) =>
          '<option value="' +
          t.id +
          '"' +
          (t.id == AS.t ? " selected" : "") +
          ">" +
          esc(t.n) +
          "</option>",
      )
      .join("") +
    "</select></div>" +
    sel("as_c", "Class", CL, AS.c) +
    sel("as_s", "Subject", ss, AS.s) +
    '</div><button id="as_go">Assign</button> <span class="s">A teacher can be assigned several classes and subjects.</span></div>';
  h +=
    '<div class="card tw"><b>Teachers</b><table><tr><th>Name</th><th>Username</th><th>Assigned subjects</th><th></th></tr>' +
    S.tch
      .map(
        (t) =>
          "<tr><td>" +
          esc(t.n) +
          "</td><td>" +
          esc(t.u) +
          "</td><td>" +
          (t.a
            .map(
              (a, i) =>
                '<span class="b" style="margin:0 4px 4px 0;display:inline-block">' +
                a.c +
                " \u2013 " +
                esc(a.s) +
                ' <a class="tcx" data-t="' +
                t.id +
                '" data-i="' +
                i +
                '" style="cursor:pointer;color:var(--bad)">\u2715</a></span>',
            )
            .join("") || "<small>None</small>") +
          '</td><td><button class="l tcd" data-id="' +
          t.id +
          '">Delete</button></td></tr>',
      )
      .join("") +
    (S.tch.length ? "" : '<tr><td colspan="4">No teachers yet.</td></tr>') +
    "</table></div>";
  h +=
    '<div class="card"><b>Reset teacher password</b><div class="g" style="margin:8px 0"><div><label>Teacher</label><select id="tp_t">' +
    S.tch
      .map((t) => '<option value="' + t.id + '">' + esc(t.n) + "</option>")
      .join("") +
    '</select></div><div><label>New password</label><input id="tp_p" type="password"></div></div><button id="tp_go">Set password</button></div>';
  h +=
    '<div class="card"><b>Student logins</b><p class="s" style="margin:6px 0 10px">Username = Student ID. Passwords are random and shown only once, so download or note them down.</p><button id="st_gen">Generate logins for students without one</button></div>';
  if (CRED)
    h +=
      '<div class="card" style="border:2px solid var(--gold)"><b>New student passwords (shown once)</b>' +
      tb(["Student ID (username)", "Name", "Class-Sec", "Password"], CRED) +
      '<p><button class="l" id="st_csv">Download as CSV</button></p></div>';
  return (
    h +
    '<div class="card tw"><table><tr><th>Student ID</th><th>Name</th><th>Class-Sec</th><th>Login</th><th></th></tr>' +
    S.stu
      .map(
        (s) =>
          "<tr><td>" +
          s.id +
          "</td><td>" +
          esc(s.n) +
          "</td><td>" +
          cs(s) +
          "</td><td>" +
          (s.h
            ? '<span class="b ok">Active</span>'
            : '<span class="b w">Not set</span>') +
          '</td><td><button class="l str" data-id="' +
          s.id +
          '">' +
          (s.h ? "Reset password" : "Create login") +
          "</button></td></tr>",
      )
      .join("") +
    (S.stu.length ? "" : '<tr><td colspan="5">No students yet.</td></tr>') +
    "</table></div>"
  );
}
function wire10() {
  function q(i, f) {
    var e = $(i);
    if (e) e.onclick = f;
  }
  q("nt_go", () => {
    var t = gv("nt_t"),
      ti = gv("nt_ti"),
      m = gv("nt_m");
    if (!ti || !m) {
      note = "Enter a title and a message.";
      return go();
    }
    var to = {
      t: {
        Everyone: "all",
        "All teachers": "allT",
        "All students": "allS",
        "Class students": "class",
        "One teacher": "teacher",
        "One student": "student",
      }[t],
    };
    if (to.t == "class") {
      to.c = gv("nt_c");
      to.sec = gv("nt_s");
    }
    if (to.t == "teacher") to.id = gv("nt_tc");
    if (to.t == "student") to.id = gv("nt_st");
    if (
      (to.t == "class" && !to.c) ||
      ((to.t == "teacher" || to.t == "student") && !to.id)
    ) {
      note = "Please choose who to send it to.";
      return go();
    }
    S.nq = (S.nq || 0) + 1;
    S.nt.push({
      id: "N" + String(S.nq).padStart(5, "0"),
      from: { role: ME.role, id: ME.id, n: ME.n },
      to: to,
      t: ti,
      msg: m,
      d: new Date().toISOString().slice(0, 16).replace("T", " "),
      r: {},
    });
    save();
    note = "Notification sent.";
    go();
  });
  [].forEach.call(document.querySelectorAll(".ntd"), (b) => {
    b.onclick = () => {
      S.nt = S.nt.filter((n) => n.id != b.dataset.id);
      save();
      go();
    };
  });
  [].forEach.call(document.querySelectorAll(".sx"), (b) => {
    b.onclick = () => {
      C.ex = b.dataset.id;
      C.sid = ME.id;
      startExam();
    };
  });
  q("go_ex", () => {
    V = "sexam";
    go();
  });
  q("go_rp", () => {
    V = "mrep";
    go();
  });
  q("ad_s", async () => {
    var u = gv("ad_u"),
      p = $("ad_p").value;
    if (!u) {
      note = "Enter a username.";
      return go();
    }
    S.adm.u = u;
    if (p) {
      S.adm.h = await hs(p);
      S.adm.def = 0;
    }
    save();
    note = "Admin login saved.";
    go();
  });
  q("tc_add", async () => {
    var n = gv("tc_n"),
      u = gv("tc_u"),
      p = $("tc_p").value;
    if (!n || !u || !p) {
      note = "Enter name, username and password.";
      return go();
    }
    if (
      S.tch.some((t) => t.u.toLowerCase() == u.toLowerCase()) ||
      u.toLowerCase() == S.adm.u.toLowerCase()
    ) {
      note = "That username is already used.";
      return go();
    }
    S.tq = (S.tq || 0) + 1;
    S.tch.push({
      id: "T" + String(S.tq).padStart(3, "0"),
      n: n,
      u: u,
      h: await hs(p),
      a: [],
    });
    save();
    note = "Teacher added. Now assign subjects below.";
    go();
  });
  [
    ["as_t", "t"],
    ["as_c", "c"],
    ["as_s", "s"],
  ].forEach((p) => {
    var e = $(p[0]);
    if (e)
      e.onchange = () => {
        AS[p[1]] = e.value;
        if (p[1] == "c") AS.s = "";
        go();
      };
  });
  q("as_go", () => {
    var t = S.tch.filter((x) => x.id == AS.t)[0];
    if (!t || !AS.s) {
      note = "Add a teacher first, then choose class and subject.";
      return go();
    }
    if (!t.a.some((a) => a.c == AS.c && a.s == AS.s))
      t.a.push({ c: AS.c, s: AS.s });
    save();
    note = "Assigned " + AS.s + " (Class " + AS.c + ") to " + esc(t.n) + ".";
    go();
  });
  [].forEach.call(document.querySelectorAll(".tcx"), (b) => {
    b.onclick = () => {
      S.tch.filter((x) => x.id == b.dataset.t)[0].a.splice(+b.dataset.i, 1);
      save();
      go();
    };
  });
  [].forEach.call(document.querySelectorAll(".tcd"), (b) => {
    b.onclick = () => {
      S.tch = S.tch.filter((x) => x.id != b.dataset.id);
      save();
      go();
    };
  });
  q("tp_go", async () => {
    var t = S.tch.filter((x) => x.id == gv("tp_t"))[0],
      p = $("tp_p").value;
    if (!t || !p) {
      note = "Choose a teacher and type a new password.";
      return go();
    }
    t.h = await hs(p);
    save();
    note = "Password updated for " + esc(t.n) + ".";
    go();
  });
  q("st_gen", async () => {
    CRED = [];
    for (var s of S.stu) {
      if (s.h) continue;
      var p = rnd();
      s.h = await hs(p);
      CRED.push([s.id, s.n, cs(s), p]);
    }
    save();
    note = CRED.length
      ? "Created " +
        CRED.length +
        " student login(s). Note the passwords below now."
      : "All students already have a login.";
    if (!CRED.length) CRED = null;
    go();
  });
  q("st_csv", () =>
    sv(
      "student-logins.csv",
      csv(
        [["Student ID (username)", "Name", "Class-Sec", "Password"]].concat(
          CRED,
        ),
      ),
    ),
  );
  [].forEach.call(document.querySelectorAll(".str"), (b) => {
    b.onclick = async () => {
      var s = S.stu.filter((x) => x.id == b.dataset.id)[0],
        p = rnd();
      s.h = await hs(p);
      CRED = [[s.id, s.n, cs(s), p]];
      save();
      note = "New password created for " + esc(s.n) + ". Note it below now.";
      go();
    };
  });
}
