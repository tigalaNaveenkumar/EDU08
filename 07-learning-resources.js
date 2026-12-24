/* Learning Resources */
/* ---- LEARNING RESOURCES ---- */
S.lr = S.lr || [];
var L2 = { c: "X", sec: "All", s: "", ch: "" };
var RT = [
  ["pdf", "PDF / Textbook", "\ud83d\udcc4"],
  ["video", "Video", "\ud83c\udfac"],
  ["plan", "Lesson Plan", "\ud83d\uddd2\ufe0f"],
  ["ppt", "PPT / Slides", "\ud83d\udcca"],
  ["ws", "Worksheet", "\u270f\ufe0f"],
  ["as", "Assessment", "\ud83d\udcdd"],
  ["game", "Gamification", "\ud83c\udfae"],
  ["notes", "Notes / Study Material", "\ud83d\udcda"],
  ["audio", "Audio", "\ud83c\udfa7"],
  ["lab", "Activity / Lab / Simulation", "\ud83d\udd2c"],
  ["flash", "Flashcards / Mind Map", "\ud83e\udde0"],
  ["hw", "Homework", "\ud83d\udcd6"],
  ["qp", "Previous Question Papers", "\ud83d\uddc2\ufe0f"],
  ["ref", "Reference Links", "\ud83d\udd17"],
];
function lrv() {
  var ro = ME && ME.role == "student";
  if (ro) {
    var me = meS();
    if (me) {
      L2.c = me.c;
      L2.sec = me.sec || "A";
    }
  }
  var ss = subs(L2.c);
  if (ss.indexOf(L2.s) < 0) L2.s = ss[0] || "";
  var cur = (S.cur[L2.c] || {})[L2.s] || {},
    chs = Object.keys(cur);
  if (chs.indexOf(L2.ch) < 0) L2.ch = "";
  var h = head(
    "Learning Resources",
    "Choose class, section, subject and chapter / lesson to see and add its resources.",
  );
  h +=
    '<div class="card"><div class="g">' +
    sel("l_c", "Class", ccl(), L2.c) +
    sel("l_sec", "Section", ["All", "A", "B", "C", "D"], L2.sec) +
    sel("l_s", "Subject", ss, L2.s) +
    sel(
      "l_ch",
      "Chapter / Lesson",
      ["(choose)"].concat(chs),
      L2.ch || "(choose)",
    ) +
    "</div></div>";
  if (!L2.ch)
    return (
      h +
      '<div class="card">' +
      (chs.length
        ? "Select a chapter / lesson to open its resources."
        : "No chapters yet for this subject. Add them in the <b>Syllabus</b> tab first.") +
      "</div>"
    );
  var base = S.lr.filter(
    (r) =>
      r.c == L2.c &&
      r.s == L2.s &&
      r.ch == L2.ch &&
      (r.sec == "All" || L2.sec == "All" || r.sec == L2.sec),
  );
  var n = S.stu.filter(
    (s) =>
      s.c == L2.c && !s.out && (L2.sec == "All" || (s.sec || "A") == L2.sec),
  ).length;
  h +=
    '<div class="kp"><div><b>' +
    base.length +
    "</b>Resources in this lesson</div><div><b>" +
    n +
    "</b>Students admitted</div><div><b>" +
    (cur[L2.ch] || []).length +
    "</b>Topics</div></div>";
  RT.forEach((t) => {
    var L = base.filter((r) => r.ty == t[0]);
    h +=
      '<div class="card"><b>' +
      t[2] +
      " " +
      t[1] +
      " <small>(" +
      L.length +
      ")</small></b>";
    if (t[0] == "as") {
      var ex = S.ex.filter(
        (x) => x.c == L2.c && x.s == L2.s && (x.ch == "All" || x.ch == L2.ch),
      );
      if (ex.length)
        h +=
          '<p class="s">Online exams for this lesson: ' +
          ex.map((x) => esc(x.name)).join(" \u00b7 ") +
          "</p>";
    }
    L.forEach((r) => {
      h +=
        '<p style="margin:8px 0;display:flex;gap:8px;align-items:center;flex-wrap:wrap"><a href="' +
        esc(r.u) +
        '" target="_blank" rel="noopener" style="color:var(--navy)"><b>' +
        esc(r.t) +
        "</b></a>" +
        (r.sec != "All" ? ' <span class="b">Sec ' + r.sec + "</span>" : "") +
        (r.n ? " <small>" + esc(r.n) + "</small>" : "") +
        (ro
          ? ""
          : '<button class="l lrd" data-id="' + r.id + '">Delete</button>') +
        "</p>";
    });
    h += ro
      ? "</div>"
      : '<div class="g" style="margin-top:8px"><input id="lt' +
        t[0] +
        '" placeholder="Title"><input id="lu' +
        t[0] +
        '" placeholder="Link (Google Drive, YouTube, website)"><input id="ln' +
        t[0] +
        '" placeholder="Note' +
        (t[0] == "game" ? " (points / badge)" : "") +
        '"><button class="lra" data-ty="' +
        t[0] +
        '">Add</button></div></div>';
  });
  return h;
}
function wire7() {
  [
    ["l_c", "c"],
    ["l_sec", "sec"],
    ["l_s", "s"],
    ["l_ch", "ch"],
  ].forEach((p) => {
    var e = $(p[0]);
    if (e)
      e.onchange = () => {
        L2[p[1]] = e.value == "(choose)" ? "" : e.value;
        if (p[1] == "c") {
          L2.s = "";
          L2.ch = "";
        }
        if (p[1] == "s") L2.ch = "";
        go();
      };
  });
  [].forEach.call(document.querySelectorAll(".lra"), (b) => {
    b.onclick = () => {
      var ty = b.dataset.ty,
        t = gv("lt" + ty),
        u = gv("lu" + ty);
      if (!t || !u) {
        note = "Enter a title and a link.";
        return go();
      }
      if (!/^https?:\/\//i.test(u)) u = "https://" + u;
      S.lq = (S.lq || 0) + 1;
      S.lr.push({
        id: "LR" + S.lq,
        c: L2.c,
        sec: L2.sec,
        s: L2.s,
        ch: L2.ch,
        ty: ty,
        t: t,
        u: u,
        n: gv("ln" + ty),
      });
      save();
      note = "Resource added.";
      go();
    };
  });
  [].forEach.call(document.querySelectorAll(".lrd"), (b) => {
    b.onclick = () => {
      S.lr = S.lr.filter((r) => r.id != b.dataset.id);
      save();
      go();
    };
  });
}
function clsn(v) {
  v = String(v)
    .trim()
    .toLowerCase()
    .replace(/^(class|std|standard|grade)\s*/, "")
    .replace(/(\d)(st|nd|rd|th)$/, "$1")
    .trim();
  var M = {
    1: "I",
    2: "II",
    3: "III",
    4: "IV",
    5: "V",
    6: "VI",
    7: "VII",
    8: "VIII",
    9: "IX",
    10: "X",
    nur: "Nursery",
    pp1: "LKG",
    pp2: "UKG",
  };
  return M[v] || nm(CL, v);
}
function typn(v) {
  v = String(v).toLowerCase();
  return /mcq|multiple|choice/.test(v)
    ? "Multiple Choice"
    : /true|false|t\/f/.test(v)
      ? "True or False"
      : /fill|blank/.test(v)
        ? "Fill in the Blanks"
        : /match/.test(v)
          ? "Match the Following"
          : /very\s*long/.test(v)
            ? "Very Long Answer"
            : /long|essay/.test(v)
              ? "Long Answer"
              : /very\s*short/.test(v)
                ? "Very Short Answer"
                : /short/.test(v)
                  ? "Short Answer"
                  : null;
}
function lvn(v) {
  v = String(v).toLowerCase().replace(/[_-]/g, " ");
  return /very\s*easy/.test(v)
    ? "Very Easy"
    : /very\s*(hard|difficult)/.test(v)
      ? "Very Hard"
      : /easy/.test(v)
        ? "Easy"
        : /medium|moderate|average/.test(v)
          ? "Medium"
          : /hard|difficult/.test(v)
            ? "Hard"
            : null;
}
function subn(c, v) {
  var a = subs(c),
    x = nm(a, v);
  if (x) return x;
  v = String(v).toLowerCase();
  var C =
    v.indexOf("math") > -1
      ? ["Mathematics"]
      : /^(sst|social)/.test(v)
        ? ["Social Studies"]
        : /bio/.test(v)
          ? ["Biological Science"]
          : /phys/.test(v)
            ? ["Physical Science"]
            : /^science|^gen/.test(v)
              ? ["General Science", "Physical Science", "EVS"]
              : /comput/.test(v)
                ? ["Computer Science"]
                : /^evs|environ/.test(v)
                  ? ["EVS"]
                  : /telugu/.test(v)
                    ? ["Telugu"]
                    : /hindi/.test(v)
                      ? ["Hindi"]
                      : /english/.test(v)
                        ? ["English"]
                        : [];
  for (var i = 0; i < C.length; i++) if (a.indexOf(C[i]) > -1) return C[i];
  return null;
}
