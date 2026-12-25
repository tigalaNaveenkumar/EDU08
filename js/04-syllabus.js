/* Syllabus: Class > Subject > Chapter > Topic */
/* ---- SYLLABUS: class > subject > chapter > topic ---- */
function dsub(c) {
  var i = CL.indexOf(c);
  return i < 3
    ? ["Telugu", "Hindi", "English", "Mathematics", "EVS"]
    : i < 8
      ? ["Telugu", "Hindi", "English", "Mathematics", "EVS", "Computer Science"]
      : i < 10
        ? [
            "Telugu",
            "Hindi",
            "English",
            "Mathematics",
            "General Science",
            "Social Studies",
            "Computer Science",
          ]
        : [
            "Telugu",
            "Hindi",
            "English",
            "Mathematics",
            "Physical Science",
            "Biological Science",
            "Social Studies",
            "Computer Science",
          ];
}
function subs(c) {
  var a = Object.keys(S.cur[c] || {});
  if (ME && ME.role == "teacher") {
    var q = tA();
    a = a.filter((s) => q.some((x) => x.c == c && x.s == s));
  }
  return a;
}
function allsub() {
  return uniq([].concat.apply([], CL.map(subs)));
}
function addcur(c, s, ch, tp) {
  S.cur[c] = S.cur[c] || {};
  S.cur[c][s] = S.cur[c][s] || {};
  var C = S.cur[c][s];
  C[ch] = C[ch] || [];
  if (tp && C[ch].indexOf(tp) < 0) C[ch].push(tp);
}
S.cur = S.cur || {};
CL.forEach((c) => {
  if (!S.cur[c]) {
    S.cur[c] = {};
    dsub(c).forEach((s) => {
      S.cur[c][s] = {};
    });
  }
});
S.qb.forEach((q) => addcur(q.c, q.s, q.ch, q.tp));
var SY = { c: "X", s: "" };
function qcap() {
  var g = gv("q_ch"),
    t = gv("q_tp");
  QD.c = gv("q_c");
  QD.s = gv("q_s");
  QD.ch = g == "(choose)" ? "" : g;
  QD.tp = t == "(choose)" ? "" : t;
  QD.nch = gv("q_nch");
  QD.ntp = gv("q_ntp");
  QD.ty = gv("q_ty");
  QD.l = gv("q_l");
  QD.m = parseFloat(gv("q_m")) || 1;
  QD.q = gv("q_q");
  QD.o = gv("q_o");
  QD.a = gv("q_a");
  QD.x = gv("q_x");
}
function sylv() {
  var ss = subs(SY.c);
  if (ss.indexOf(SY.s) < 0) SY.s = ss[0] || "";
  var C = (S.cur[SY.c] || {})[SY.s] || {},
    K = Object.keys(C);
  var h = head(
    "Syllabus (Chapters & Topics)",
    "Set up chapters / lessons and topics for every class and subject. They appear as pick-up fields in the Question Bank and Online Exams.",
  );
  h +=
    '<div class="card"><div class="g">' +
    sel("sy_c", "Class", ccl(), SY.c) +
    "</div></div>";
  h +=
    '<div class="card"><b>Step 1 \u2013 Subjects in Class ' +
    SY.c +
    '</b><p class="s" style="margin:6px 0 10px">Tap a subject to open it. \u2715 removes it (only if it has no questions).</p><p>' +
    (ss
      .map(
        (s, i) =>
          '<span class="b' +
          (s == SY.s ? " ok" : "") +
          '" style="margin:0 6px 6px 0;display:inline-block;padding:5px 10px"><a class="ssel" data-i="' +
          i +
          '" style="cursor:pointer">' +
          esc(s) +
          '</a> <a class="sdel" data-i="' +
          i +
          '" style="cursor:pointer;color:var(--bad)">\u2715</a></span>',
      )
      .join("") || "No subjects yet") +
    '</p><div style="display:flex;gap:8px"><input id="sy_ns" placeholder="New subject name"><button id="sy_as">Add subject</button></div></div>';
  h +=
    '<div class="card"><b>Step 2 \u2013 Chapters / lessons in ' +
    esc(SY.s || "(select a subject)") +
    '</b><div style="display:flex;gap:8px;margin-top:10px"><input id="sy_nc" placeholder="New chapter / lesson name"><button id="sy_ac">Add chapter</button></div></div>';
  if (K.length) h += '<p class="s">Step 3 \u2013 Topics in each chapter</p>';
  K.forEach((k, i) => {
    h +=
      '<div class="card"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b>' +
      esc(k) +
      " <small>(" +
      S.qb.filter((q) => q.c == SY.c && q.s == SY.s && q.ch == k).length +
      ' questions)</small></b><button class="l src" data-i="' +
      i +
      '">Delete chapter</button></div><p>' +
      (C[k]
        .map(
          (t, j) =>
            '<span class="b" style="margin:0 6px 6px 0;display:inline-block">' +
            esc(t) +
            ' <a class="srt" data-i="' +
            i +
            '" data-j="' +
            j +
            '" style="cursor:pointer;color:var(--bad)">\u2715</a></span>',
        )
        .join("") || "<small>No topics yet</small>") +
      '</p><div style="display:flex;gap:8px"><input id="sy_t' +
      i +
      '" placeholder="New topic"><button class="sat" data-i="' +
      i +
      '">Add topic</button></div></div>';
  });
  if (!K.length)
    h += '<div class="card">No chapters yet for this subject.</div>';
  return h;
}
function wire4() {
  function q(i, f) {
    var e = $(i);
    if (e) e.onclick = f;
  }
  var a = $("sy_c");
  if (a)
    a.onchange = () => {
      SY.c = a.value;
      SY.s = "";
      go();
    };
  a = $("sy_s");
  if (a)
    a.onchange = () => {
      SY.s = a.value;
      go();
    };
  q("sy_as", () => {
    var n = gv("sy_ns");
    if (!n) {
      note = "Type the subject name.";
      return go();
    }
    S.cur[SY.c][n] = S.cur[SY.c][n] || {};
    SY.s = n;
    save();
    go();
  });
  q("sy_ac", () => {
    var n = gv("sy_nc");
    if (!n || !SY.s) {
      note = "Type the chapter name.";
      return go();
    }
    var C = S.cur[SY.c][SY.s];
    C[n] = C[n] || [];
    save();
    go();
  });
  var K = () => Object.keys(S.cur[SY.c][SY.s] || {});
  [].forEach.call(document.querySelectorAll(".sat"), (b) => {
    b.onclick = () => {
      var k = K()[b.dataset.i],
        t = gv("sy_t" + b.dataset.i);
      if (!t) return;
      var L = S.cur[SY.c][SY.s][k];
      if (L.indexOf(t) < 0) L.push(t);
      save();
      go();
    };
  });
  [].forEach.call(document.querySelectorAll(".srt"), (b) => {
    b.onclick = () => {
      S.cur[SY.c][SY.s][K()[b.dataset.i]].splice(+b.dataset.j, 1);
      save();
      go();
    };
  });
  [].forEach.call(document.querySelectorAll(".src"), (b) => {
    b.onclick = () => {
      delete S.cur[SY.c][SY.s][K()[b.dataset.i]];
      save();
      go();
    };
  });
  [].forEach.call(document.querySelectorAll(".ssel"), (b) => {
    b.onclick = () => {
      SY.s = subs(SY.c)[b.dataset.i];
      go();
    };
  });
  [].forEach.call(document.querySelectorAll(".sdel"), (b) => {
    b.onclick = () => {
      var s = subs(SY.c)[b.dataset.i];
      if (S.qb.some((z) => z.c == SY.c && z.s == s)) {
        note =
          "Subject " +
          esc(s) +
          " has questions in the Question Bank, so it can\u2019t be deleted.";
        return go();
      }
      delete S.cur[SY.c][s];
      SY.s = "";
      save();
      go();
    };
  });
  ["q_c", "q_s", "q_ch"].forEach((i) => {
    var e = $(i);
    if (e)
      e.onchange = () => {
        qcap();
        go();
      };
  });
}
