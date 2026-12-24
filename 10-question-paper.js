/* Create Exam / Question Paper: chapter, subject and class-wise; editing; PDF, Word, print */
/* ---- EXAM CREATION & QUESTION PAPER (chapter / subject / class wise) ---- */
S.qp = S.qp || [];
S.pf.school = S.pf.school || "NEO ROYAL HIGH SCHOOL";
S.pf.saddr = S.pf.saddr || "Karmanghat, Hyderabad";
var ETY = [
    "Grand Test",
    "Revision Test",
    "Practice Test",
    "Unit Test",
    "Other",
  ],
  MODES = ["Chapter-Wise", "Subject-Wise", "Class-Wise"],
  FMT = {
    "All types": QT,
    Objective: [
      "Multiple Choice",
      "Fill in the Blanks",
      "True or False",
      "Match the Following",
    ],
    Descriptive: [
      "Multiple Choice",
      "Fill in the Blanks",
      "Very Short Answer",
      "Short Answer",
      "Long Answer",
      "Very Long Answer",
    ],
  },
  DMK = {
    "Multiple Choice": 1,
    "Fill in the Blanks": 1,
    "True or False": 1,
    "Match the Following": 2,
    "Very Short Answer": 1,
    "Short Answer": 2,
    "Long Answer": 5,
    "Very Long Answer": 8,
  },
  SN = {
    "Multiple Choice": "MULTIPLE CHOICE QUESTIONS",
    "Fill in the Blanks": "FILL IN THE BLANKS",
    "True or False": "TRUE OR FALSE",
    "Match the Following": "MATCH THE FOLLOWING",
    "Very Short Answer": "VERY SHORT ANSWER QUESTIONS",
    "Short Answer": "SHORT ANSWER QUESTIONS",
    "Long Answer": "LONG ANSWER QUESTIONS",
    "Very Long Answer": "VERY LONG ANSWER QUESTIONS",
  },
  G = {
    mode: "Chapter-Wise",
    fm: "All types",
    ti: "",
    tt: "",
    ety: "Revision Test",
    c: "X",
    sec: "A",
    s: "",
    chs: [],
    sbs: [],
    by: "Topic",
    lv: LV.slice(),
    dur: 120,
    mm: 50,
    dt: "",
    ins: "All questions are compulsory.\nWrite neatly and legibly.",
    cnt: {},
    mk: Object.assign({}, DMK),
    ty: QT.slice(),
    pv: null,
  };
function zm(X, z) {
  return (X.pm && X.pm[z.id]) || z.m;
}
function pmv(p, z) {
  return (p.pm && p.pm[z.id]) || z.m;
}
function qqs(sc) {
  return sc.qs.map((id) => S.qb.filter((q) => q.id == id)[0]).filter(Boolean);
}
function dur(m) {
  m = +m || 0;
  return m % 60 == 0 ? m / 60 + " Hour" + (m > 60 ? "s" : "") : m + " Minutes";
}
function chaps(s) {
  return Object.keys((S.cur[G.c] || {})[s] || {});
}
function qrows() {
  var R = [],
    C = S.cur[G.c] || {};
  if (G.mode == "Class-Wise")
    return G.sbs
      .filter((s) => C[s])
      .map((s) => ({ k: s, l: s, s: s, ch: null, tp: null }));
  var C2 = C[G.s] || {};
  G.chs
    .filter((ch) => C2[ch])
    .forEach((ch) => {
      if (G.by == "Chapter") R.push({ k: ch, l: ch, s: G.s, ch: ch, tp: null });
      else
        C2[ch].forEach((tp) =>
          R.push({
            k: ch + "~~" + tp,
            l: ch + " \u203a " + tp,
            s: G.s,
            ch: ch,
            tp: tp,
          }),
        );
    });
  return R;
}
function qpool(r, ty) {
  return S.qb.filter(
    (q) =>
      q.c == G.c &&
      q.s == r.s &&
      q.ty == ty &&
      G.lv.indexOf(q.l) > -1 &&
      (r.ch == null || q.ch == r.ch) &&
      (r.tp == null || q.tp == r.tp),
  );
}
function rdg() {
  var c = gv("g_c"),
    md = gv("g_md") || G.mode,
    s = gv("g_s") || G.s,
    r = c != G.c || md != G.mode || s != G.s,
    qa = (x) => [].slice.call(document.querySelectorAll(x));
  G.ti = gv("g_ti");
  G.tt = gv("g_tt");
  G.ety = gv("g_ety");
  G.sec = gv("g_sec");
  G.dt = gv("g_dt");
  G.dur = parseInt(gv("g_d"), 10) || G.dur;
  G.mm = parseFloat(gv("g_mm")) || 0;
  if ($("g_ins")) G.ins = $("g_ins").value;
  G.by = gv("g_by") || G.by;
  if (r) {
    G.chs = [];
    if (c != G.c || md != G.mode) G.sbs = [];
  } else {
    if (md == "Chapter-Wise" && $("g_ch1")) G.chs = [gv("g_ch1")];
    else if (qa(".gc").length)
      G.chs = qa(".gc")
        .filter((x) => x.checked)
        .map((x) => x.value);
    if (qa(".gs").length)
      G.sbs = qa(".gs")
        .filter((x) => x.checked)
        .map((x) => x.value);
  }
  G.c = c;
  G.mode = md;
  G.s = c != G.c ? "" : s;
  G.s = s;
  if (qa(".gl").length)
    G.lv = qa(".gl")
      .filter((x) => x.checked)
      .map((x) => x.value);
  if (qa(".gt").length)
    G.ty = QT.filter((t) => qa(".gt").some((x) => x.checked && x.value == t));
  qa(".gm").forEach((x) => {
    G.mk[x.dataset.t] = parseFloat(x.value) || 0;
  });
  qa(".qc").forEach((x) => {
    G.cnt[x.dataset.k] = parseInt(x.value, 10) || 0;
  });
}
function ptot(p) {
  p.nq = p.secs.reduce((t, s) => t + s.qs.length, 0);
  p.tm = p.secs.reduce(
    (t, s) => t + qqs(s).reduce((u, z) => u + pmv(p, z), 0),
    0,
  );
  return p;
}
function dtxt(tm, mm) {
  if (!mm) return "";
  var d = tm - mm;
  return d == 0
    ? '<span style="color:var(--ok)">Matches the maximum marks (' +
        mm +
        ").</span>"
    : '<span style="color:var(--bad)">' +
        (d > 0
          ? "Exceeds the maximum marks by " + d
          : "Short of the maximum marks by " + -d) +
        " (selected " +
        tm +
        " of " +
        mm +
        ").</span>";
}
function qpv() {
  var ss = subs(G.c);
  if (ss.indexOf(G.s) < 0) G.s = ss[0] || "";
  var chs = chaps(G.s);
  G.chs = G.chs.filter((c) => chs.indexOf(c) > -1);
  if (!G.chs.length && G.mode != "Class-Wise")
    G.chs = G.mode == "Chapter-Wise" ? chs.slice(0, 1) : chs.slice();
  G.sbs = G.sbs.filter((s) => ss.indexOf(s) > -1);
  if (!G.sbs.length) G.sbs = ss.slice();
  if (xmn().indexOf(G.ti) < 0) G.ti = xmn()[0];
  var T = G.ty,
    R = qrows(),
    CW = G.mode == "Class-Wise",
    cb = (cls, v, on, l) =>
      '<label style="display:inline-flex;gap:4px;margin-right:12px;font-size:13px;color:var(--tx)"><input type="checkbox" class="' +
      cls +
      '" value="' +
      esc(v) +
      '" style="width:auto"' +
      (on ? " checked" : "") +
      "> " +
      esc(l || v) +
      "</label>";
  var h = head(
    "Create Exam / Question Paper",
    "Pick the exam mode, then set how many questions of each type you need from every topic, chapter or subject. Questions are drawn at random from the Question Bank. The paper can be edited, downloaded, printed or turned into an online exam.",
  );
  h +=
    '<div class="card"><div class="g">' +
    sel("g_md", "Examination mode", MODES, G.mode) +
    sel("g_ti", "Examination title (Exam Master)", xmn(), G.ti) +
    sel("g_ety", "Examination type", ETY, G.ety) +
    fld("g_tt", "Custom heading on paper (optional)", "text", G.tt) +
    sel("g_c", "Class", ccl(), G.c) +
    sel("g_sec", "Section", ["All", "A", "B", "C", "D"], G.sec) +
    (CW ? "" : sel("g_s", "Subject", ss, G.s)) +
    fld("g_dt", "Examination date", "date", G.dt) +
    fld("g_d", "Duration (minutes)", "number", G.dur) +
    fld("g_mm", "Maximum marks", "number", G.mm) +
    (CW ? "" : sel("g_by", "Select questions by", ["Topic", "Chapter"], G.by)) +
    (G.mode == "Chapter-Wise" ? sel("g_ch1", "Chapter", chs, G.chs[0]) : "") +
    "</div>";
  if (G.mode == "Subject-Wise")
    h +=
      '<p style="margin:10px 0 4px"><label>Chapters (select several)</label>' +
      chs.map((c) => cb("gc", c, G.chs.indexOf(c) > -1)).join("") +
      "</p>";
  if (CW)
    h +=
      '<p style="margin:10px 0 4px"><label>Subjects of Class ' +
      G.c +
      " (select several)</label>" +
      ss.map((c) => cb("gs", c, G.sbs.indexOf(c) > -1)).join("") +
      "</p>";
  h +=
    '<p style="margin:10px 0 4px"><label>Question types (select or deselect)</label>' +
    QT.map((t) => cb("gt", t, T.indexOf(t) > -1)).join("") +
    '</p><div class="g" style="max-width:420px">' +
    sel("g_fmt", "Quick preset", Object.keys(FMT), G.fm) +
    '</div><p style="margin:10px 0 4px"><label>Difficulty level</label>' +
    LV.map((l) => cb("gl", l, G.lv.indexOf(l) > -1)).join("") +
    '</p><div style="margin:8px 0"><label>General instructions</label><textarea id="g_ins" rows="2">' +
    esc(G.ins) +
    "</textarea></div></div>";
  var tq = 0,
    tmk = 0;
  h +=
    '<div class="card"><b>Questions and marks</b><p class="s" style="margin:4px 0 8px">Enter marks per question once for each type, then the number of questions for each ' +
    (CW ? "subject" : G.by.toLowerCase()) +
    '. \u201cavail\u201d shows how many matching questions the Question Bank has (red = not enough).</p><div class="g" style="margin-bottom:8px">' +
    sel("g_qt", "Quick fill: question type", T, T[0]) +
    fld("g_qn", "Number", "number", 1) +
    '<div style="align-self:end"><button class="l" id="g_qa">Apply to all rows</button></div></div><div class="tw"><table><tr><th>' +
    (CW ? "Subject" : G.by) +
    "</th>" +
    T.map((t) => "<th>" + t + "</th>").join("") +
    "<th>Marks</th></tr><tr><td><b>Marks per question</b></td>" +
    T.map(
      (t) =>
        '<td><input type="number" min="0" step="0.5" class="gm" data-t="' +
        t +
        '" value="' +
        (G.mk[t] || 0) +
        '" style="width:64px"></td>',
    ).join("") +
    "<td></td></tr>";
  R.forEach((r) => {
    var rm = 0;
    h +=
      "<tr><td>" +
      esc(r.l) +
      "</td>" +
      T.map((t) => {
        var k = r.k + "@@" + t,
          n = G.cnt[k] || 0,
          av = qpool(r, t).length;
        tq += n;
        rm += n * (G.mk[t] || 0);
        return (
          '<td><input type="number" min="0" class="qc" data-k="' +
          esc(k) +
          '" value="' +
          n +
          '" style="width:64px"><br><small style="color:' +
          (n > av ? "var(--bad)" : "var(--mut)") +
          '">avail ' +
          av +
          "</small></td>"
        );
      }).join("") +
      "<td><b>" +
      rm +
      "</b></td></tr>";
    tmk += rm;
  });
  if (!R.length)
    h +=
      '<tr><td colspan="' +
      (T.length + 2) +
      '">Nothing to show. Add chapters and topics in the Syllabus tab, or select chapters / subjects above.</td></tr>';
  h +=
    "</table></div><p>Total questions: <b>" +
    tq +
    "</b> \u00b7 Total marks: <b>" +
    tmk +
    "</b>" +
    (G.mm ? " \u00b7 " + dtxt(tmk, G.mm) : "") +
    '</p><button id="g_go">Generate question paper</button></div>';
  h +=
    '<div class="card tw"><b>Saved question papers</b><table><tr><th>Paper</th><th>Mode</th><th>Class-Sec / Subject</th><th>Questions</th><th>Marks</th><th></th></tr>' +
    S.qp
      .filter((p) => p.mode == "Class-Wise" || can(p.c, p.s))
      .map(
        (p) =>
          "<tr><td>" +
          p.id +
          " \u00b7 " +
          esc(p.tt || p.ti || p.title) +
          "</td><td>" +
          (p.mode || "-") +
          "</td><td>" +
          p.c +
          "-" +
          p.sec +
          " / " +
          esc(p.sl || p.s) +
          "</td><td>" +
          p.nq +
          "</td><td>" +
          p.tm +
          '</td><td><button class="l qv" data-id="' +
          p.id +
          '">Open / edit</button></td></tr>',
      )
      .join("") +
    (S.qp.length ? "" : '<tr><td colspan="6">No papers yet.</td></tr>') +
    "</table></div>";
  var p = S.qp.filter((x) => x.id == G.pv)[0];
  if (p) h += pedit(p);
  return h;
}
function pedit(p) {
  var h =
    '<div class="card"><b>' +
    p.id +
    ' \u2013 edit, preview and download</b><div class="g" style="margin:8px 0">' +
    fld("p_tt", "Heading", "text", p.tt || p.ti) +
    fld("p_dt", "Date", "date", p.dt) +
    fld("p_dur", "Duration (minutes)", "number", p.dur) +
    fld("p_mm", "Maximum marks", "number", p.mm) +
    '</div><div style="margin:8px 0"><label>General instructions</label><textarea id="p_ins" rows="2">' +
    esc(p.ins || "") +
    "</textarea></div><p>Total questions: <b>" +
    p.nq +
    "</b> \u00b7 Total marks: <b>" +
    p.tm +
    "</b> " +
    dtxt(p.tm, p.mm) +
    "</p>";
  var n = 0;
  p.secs.forEach((sc, si) => {
    h +=
      '<p style="margin-top:12px"><b>' +
      (sc.sub ? esc(sc.sub) + " \u2013 " : "") +
      SN[sc.ty] +
      "</b></p>";
    qqs(sc).forEach((z, i) => {
      n++;
      h +=
        '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;border-top:1px solid var(--bd);padding:6px 0"><span style="flex:1;min-width:200px">' +
        n +
        ". " +
        esc(z.q.slice(0, 120)) +
        '</span><input type="number" min="0" step="0.5" class="pmk" data-id="' +
        z.id +
        '" value="' +
        pmv(p, z) +
        '" style="width:60px" title="Marks"><button class="l pu" data-s="' +
        si +
        '" data-i="' +
        i +
        '">\u2191</button><button class="l pdn" data-s="' +
        si +
        '" data-i="' +
        i +
        '">\u2193</button><button class="l px" data-s="' +
        si +
        '" data-i="' +
        i +
        '">\u2715</button></div>';
    });
  });
  return (
    h +
    '<p style="margin-top:12px"><button id="p_sv">Save edits</button> </p>' +
    '<div style="margin-top:12px;padding:10px;border:1px solid var(--bd);border-radius:8px"><b>Print / download</b><div class="g" style="margin:8px 0">' +
    sel(
      "pr_k",
      "Print",
      [
        "Question paper without answers",
        "Question paper with answers (answer key)",
      ],
      PRN2.k,
    ) +
    sel("pr_l", "Printing format", PLN, PRN2.l) +
    sel(
      "pr_n",
      "Copies per A4 sheet (several-copies format)",
      ["3", "4", "6", "8"],
      PRN2.n,
    ) +
    '<div><label>Second paper (two papers on both sides)</label><select id="pr_p2">' +
    S.qp
      .filter((x) => x.mode == "Class-Wise" || can(x.c, x.s))
      .map(
        (x) =>
          '<option value="' +
          x.id +
          '"' +
          (x.id == (PRN2.p2 || p.id) ? " selected" : "") +
          ">" +
          x.id +
          " \u00b7 " +
          esc((x.tt || x.ti || "") + " \u2013 " + (x.sl || x.s)) +
          "</option>",
      )
      .join("") +
    '</select></div></div><button class="qpg">Download PDF in this format</button> <button class="l qpw2">Download Word (standard A4)</button> <button class="l qpr2">Preview / Print (standard A4)</button></div>' +
    '<p><button class="o qex">Create online exam from this paper</button> <button class="l qrg">Regenerate with new questions</button> <button class="l qdl">Delete paper</button></p></div>'
  );
}
function gen() {
  var T = G.ty,
    R = qrows(),
    by = {},
    sh = [],
    pm = {},
    CW = G.mode == "Class-Wise";
  R.forEach((r) =>
    T.forEach((t) => {
      var n = G.cnt[r.k + "@@" + t] || 0;
      if (!n) return;
      var pl = qpool(r, t).sort(() => Math.random() - 0.5);
      if (pl.length < n)
        sh.push(r.l + " \u2013 " + t + " (" + pl.length + " of " + n + ")");
      var k = r.s + "|" + t;
      by[k] = by[k] || [];
      pl.slice(0, n).forEach((z) => {
        by[k].push(z.id);
        pm[z.id] = G.mk[t] || z.m;
      });
    }),
  );
  var secs = [];
  uniq(R.map((r) => r.s)).forEach((s) =>
    T.forEach((t) => {
      var q = by[s + "|" + t];
      if (q && q.length) secs.push({ ty: t, qs: q, sub: CW ? s : "" });
    }),
  );
  if (!secs.length) {
    note =
      "Enter the number of questions needed in at least one box. Make sure the Question Bank has matching questions.";
    return null;
  }
  S.qpx = (S.qpx || 0) + 1;
  var bp = JSON.parse(JSON.stringify(G));
  bp.pv = null;
  var p = ptot({
    id: "QP" + String(S.qpx).padStart(3, "0"),
    mode: G.mode,
    ti: G.ti,
    tt: G.tt || G.ti,
    ety: G.ety,
    title:
      G.ti + " \u2013 " + (CW ? "All subjects" : G.s) + " \u2013 Class " + G.c,
    c: G.c,
    sec: G.sec,
    s: CW ? "All subjects" : G.s,
    sl: CW ? "All subjects" : G.s,
    dur: G.dur,
    dt: G.dt,
    mm: G.mm,
    ins: G.ins,
    secs: secs,
    pm: pm,
    bp: bp,
    d: new Date().toISOString().slice(0, 10),
  });
  S.qp.unshift(p);
  G.pv = p.id;
  save();
  note =
    "Question paper " +
    p.id +
    " generated with " +
    p.nq +
    " question(s), " +
    p.tm +
    " marks." +
    (sh.length ? " Not enough questions for: " + sh.join("; ") + "." : "");
  return p;
}
function pmodel(p, key) {
  var B = [],
    n = 0,
    L = 0,
    ps = "";
  p.secs.forEach((sc) => {
    var qs = qqs(sc);
    if ((sc.sub || "") != ps) {
      ps = sc.sub || "";
      L = 0;
      if (ps) B.push({ k: "sub", t: ps });
    }
    B.push({
      k: "sec",
      t: "SECTION \u2013 " + String.fromCharCode(65 + L++) + ": " + SN[sc.ty],
      r:
        qs.length +
        " question" +
        (qs.length > 1 ? "s" : "") +
        ", " +
        qs.reduce((t, z) => t + pmv(p, z), 0) +
        " marks",
    });
    qs.forEach((z) => {
      n++;
      var o = [],
        a = [];
      if (z.ty == "Multiple Choice")
        o = z.o
          .split("|")
          .map((x, i) => String.fromCharCode(65 + i) + ") " + x.trim());
      else if (z.ty == "Match the Following") {
        var P = z.o.split("|").map((x) => x.split("=")),
          k = P.length;
        o = P.map(
          (x, i) =>
            i +
            1 +
            ". " +
            x[0] +
            "        " +
            String.fromCharCode(65 + ((i + 1) % k)) +
            ". " +
            ((P[(i + 1) % k] || [])[1] || ""),
        );
      }
      if (key) {
        a.push(
          "Answer: " +
            (z.ty == "Match the Following"
              ? z.o
                  .split("|")
                  .map(
                    (x, i) =>
                      i +
                      1 +
                      "-" +
                      String.fromCharCode(65 + i) +
                      " (" +
                      x.replace("=", " = ") +
                      ")",
                  )
                  .join(", ")
              : z.a),
        );
        if (z.x) a.push("Explanation: " + z.x);
      }
      B.push({
        k: "q",
        n: n,
        t: z.q + (z.ty == "True or False" ? "  (True / False)" : ""),
        m: pmv(p, z),
        o: o,
        a: a,
        sp: key
          ? 0
          : {
              "Very Short Answer": 2,
              "Short Answer": 3,
              "Long Answer": 8,
              "Very Long Answer": 14,
            }[z.ty] || 0,
      });
    });
  });
  return B;
}
function qppdf(p, key) {
  return prn(p, key, "std");
  var D = new jspdf.jsPDF({ format: "a4" }),
    W = 210,
    M = 15,
    y = 14,
    P = S.pf,
    H = phead(p, key),
    A2 = (s) =>
      String(s)
        .replace(/\u2013/g, "-")
        .replace(/\u2022/g, "-");
  var np = (h) => {
      if (y + h > 280) {
        D.addPage();
        y = 16;
      }
    },
    wr = (t, x, w, sz, b) => {
      D.setFontSize(sz || 10);
      D.setFont(undefined, b ? "bold" : "normal");
      D.splitTextToSize(A2(t), w).forEach((l) => {
        np(5);
        D.text(l, x, y);
        y += 5;
      });
    };
  if (P.logo) {
    try {
      D.addImage(P.logo, "PNG", M, y - 2, 20, 20);
    } catch (e) {}
  }
  D.setFont(undefined, "bold");
  D.setFontSize(18);
  D.text(H.sn, W / 2, y + 7, { align: "center" });
  D.setFont(undefined, "italic");
  D.setFontSize(10);
  D.text(H.ad, W / 2, y + 13, { align: "center" });
  y += 23;
  D.line(M, y, W - M, y);
  y += 7;
  D.setFont(undefined, "bold");
  D.setFontSize(14);
  D.text(A2(H.ti), W / 2, y, { align: "center" });
  y += 7;
  D.setFont(undefined, "normal");
  D.setFontSize(10);
  D.text(H.l1, W / 2, y, { align: "center" });
  y += 5.5;
  D.text(H.l2, W / 2, y, { align: "center" });
  y += 4;
  D.line(M, y, W - M, y);
  y += 6;
  if (p.ins && !key) {
    wr("General Instructions:", M, 180, 10, 1);
    p.ins.split("\n").forEach((l) => wr(l, M + 4, 176, 9));
  }
  pmodel(p, key).forEach((b) => {
    if (b.k == "sub") {
      y += 3;
      np(12);
      wr(b.t, M, 180, 12, 1);
    } else if (b.k == "sec") {
      y += 3;
      np(16);
      wr(b.t + "   (" + b.r + ")", M, 180, 11, 1);
    } else {
      np(14);
      var y0 = y;
      wr(b.n + ". " + b.t, M, 165, 10);
      D.setFontSize(10);
      D.text("[" + b.m + "]", W - M, y0, { align: "right" });
      b.o.forEach((o) => wr(o, M + 8, 160, 10));
      b.a.forEach((a) => wr(a, M + 8, 160, 9, 1));
      for (var i = 0; i < b.sp; i++) {
        np(8);
        y += 7;
        D.setDrawColor(170);
        D.line(M + 8, y, W - M, y);
      }
      D.setDrawColor(0);
      y += 3;
    }
  });
  var N = D.getNumberOfPages();
  for (var i = 1; i <= N; i++) {
    D.setPage(i);
    D.setFontSize(8);
    D.setFont(undefined, "normal");
    D.text(A2(H.sn) + "  |  Page " + i + " of " + N, W / 2, 291, {
      align: "center",
    });
  }
  dl("question-paper-" + (key ? "key-" : "") + p.id + ".pdf", D);
}
async function qpdoc(p, key) {
  if (typeof docx == "undefined") {
    note = "The Word library did not load. Refresh the page and try again.";
    return go();
  }
  var d = docx,
    Pa = d.Paragraph,
    AL = d.AlignmentType,
    P = S.pf,
    H = phead(p, key),
    K = [],
    tx = (t, o) =>
      new d.TextRun(
        Object.assign({ text: String(t), font: "Arial", size: 21 }, o || {}),
      ),
    pa = (c, o) =>
      new Pa(
        Object.assign(
          { children: [].concat(c), spacing: { after: 70 } },
          o || {},
        ),
      );
  if (P.logo) {
    var bs = atob(P.logo.split(",")[1]),
      u = new Uint8Array(bs.length);
    for (var i = 0; i < bs.length; i++) u[i] = bs.charCodeAt(i);
    K.push(
      new Pa({
        alignment: AL.CENTER,
        children: [
          new d.ImageRun({
            data: u,
            transformation: { width: 70, height: 70 },
          }),
        ],
      }),
    );
  }
  K.push(
    pa(tx(H.sn, { bold: true, size: 38 }), { alignment: AL.CENTER }),
    pa(tx(H.ad, { italics: true }), { alignment: AL.CENTER }),
    pa(tx(H.ti, { bold: true, size: 28 }), {
      alignment: AL.CENTER,
      spacing: { before: 160, after: 60 },
    }),
    pa(tx(H.l1), { alignment: AL.CENTER }),
    pa(tx(H.l2), { alignment: AL.CENTER }),
    pa(tx(H.l3), { alignment: AL.CENTER }),
    pa(tx(H.pd, { size: 17 }), {
      alignment: AL.RIGHT,
      border: {
        bottom: {
          style: d.BorderStyle.SINGLE,
          size: 8,
          color: "000000",
          space: 6,
        },
      },
    }),
  );
  if (p.ins && !key) {
    K.push(
      pa(tx("General Instructions:", { bold: true }), {
        spacing: { before: 120, after: 40 },
      }),
    );
    p.ins
      .split("\n")
      .forEach((l) =>
        K.push(pa(tx(l, { size: 19 }), { indent: { left: 300 } })),
      );
  }
  pmodel(p, key).forEach((b) => {
    if (b.k == "sub")
      K.push(
        pa(tx(b.t, { bold: true, size: 26 }), {
          alignment: AL.CENTER,
          spacing: { before: 240, after: 80 },
        }),
      );
    else if (b.k == "sec")
      K.push(
        pa(
          [
            tx(b.t, { bold: true, size: 23 }),
            tx("    (" + b.r + ")", { size: 19 }),
          ],
          { spacing: { before: 240, after: 100 }, keepNext: true },
        ),
      );
    else {
      K.push(
        pa([tx(b.n + ".  " + b.t), tx("     [" + b.m + "]", { bold: true })], {
          keepNext: b.o.length > 0,
          spacing: { before: 80, after: 50 },
        }),
      );
      b.o.forEach((o) =>
        K.push(pa(tx(o), { indent: { left: 500 }, spacing: { after: 20 } })),
      );
      b.a.forEach((a) =>
        K.push(
          pa(tx(a, { bold: a.indexOf("Answer") == 0, size: 19 }), {
            indent: { left: 500 },
          }),
        ),
      );
      for (var j = 0; j < b.sp; j++)
        K.push(
          new Pa({
            children: [tx(" ")],
            spacing: { before: 100, after: 60 },
            border: {
              bottom: {
                style: d.BorderStyle.SINGLE,
                size: 4,
                color: "AAAAAA",
                space: 1,
              },
            },
          }),
        );
    }
  });
  var doc = new d.Document({
    sections: [
      {
        properties: {
          page: { margin: { top: 720, bottom: 720, left: 900, right: 900 } },
        },
        footers: {
          default: new d.Footer({
            children: [
              new Pa({
                alignment: AL.CENTER,
                children: [
                  new d.TextRun({
                    children: [
                      H.sn + "  |  Page ",
                      d.PageNumber.CURRENT,
                      " of ",
                      d.PageNumber.TOTAL_PAGES,
                    ],
                    font: "Arial",
                    size: 16,
                  }),
                ],
              }),
            ],
          }),
        },
        children: K,
      },
    ],
  });
  svb(
    "question-paper-" + (key ? "key-" : "") + p.id + ".docx",
    await d.Packer.toBlob(doc),
  );
}
function paperHtml(p, key) {
  var P = S.pf,
    H = phead(p, key),
    h =
      '<div style="max-width:780px;margin:0 auto;font-family:Georgia,serif;line-height:1.45;color:#000"><div style="display:flex;align-items:center;gap:14px;justify-content:center;border-bottom:2px solid #000;padding-bottom:8px">' +
      (P.logo ? '<img src="' + P.logo + '" style="height:70px">' : "") +
      '<div style="text-align:center"><div style="font-size:26px;font-weight:bold">' +
      esc(H.sn) +
      '</div><div style="font-style:italic">' +
      esc(H.ad) +
      '</div></div></div><h2 style="text-align:center;margin:10px 0 2px">' +
      esc(H.ti) +
      '</h2><p style="text-align:center;margin:2px">' +
      esc(H.l1) +
      '</p><p style="text-align:center;margin:2px">' +
      esc(H.l2) +
      '</p><p style="text-align:center;margin:2px">' +
      esc(H.l3) +
      '</p><p style="text-align:right;margin:2px;font-size:12px">' +
      esc(H.pd) +
      "</p><hr>";
  if (p.ins && !key)
    h +=
      "<p><b>General Instructions:</b><br>" +
      esc(p.ins).replace(/\n/g, "<br>") +
      "</p>";
  pmodel(p, key).forEach((b) => {
    if (b.k == "sub")
      h +=
        '<h3 style="text-align:center;border:1px solid #000;margin:16px 0 4px">' +
        esc(b.t) +
        "</h3>";
    else if (b.k == "sec")
      h +=
        '<h4 style="margin:16px 0 6px;border-bottom:1px solid #000">' +
        esc(b.t) +
        ' <span style="float:right;font-weight:normal">(' +
        b.r +
        ")</span></h4>";
    else {
      h +=
        '<div style="margin:8px 0;page-break-inside:avoid"><b>' +
        b.n +
        ".</b> " +
        esc(b.t) +
        ' <b style="float:right">[' +
        b.m +
        "]</b>" +
        b.o
          .map(
            (o) =>
              '<div style="margin-left:24px;white-space:pre">' +
              esc(o) +
              "</div>",
          )
          .join("") +
        b.a
          .map(
            (a) =>
              '<div style="margin-left:24px;font-size:13px">' +
              esc(a) +
              "</div>",
          )
          .join("");
      for (var i = 0; i < b.sp; i++)
        h +=
          '<div style="height:26px;border-bottom:1px solid #999;margin-left:24px"></div>';
      h += "</div>";
    }
  });
  return h + "</div>";
}
function qpprint(p, key) {
  var d = document.createElement("div");
  d.id = "prv";
  d.style.cssText =
    "position:fixed;inset:0;z-index:10001;background:#fff;color:#000;overflow:auto;padding:20px";
  d.innerHTML =
    '<div class="noprint" style="margin-bottom:10px"><button id="pv_p">Print</button> <button class="l" id="pv_x">Close preview</button> <small style="color:#555">If Print does nothing here, use Paper PDF and print the PDF.</small></div>' +
    paperHtml(p, key);
  document.body.appendChild(d);
  $("pv_p").onclick = () => window.print();
  $("pv_x").onclick = () => d.remove();
}
function rdp(p) {
  if (!p || p.id != G.pv || !$("p_ins")) return;
  p.tt = gv("p_tt") || p.tt;
  p.dt = gv("p_dt");
  p.dur = parseInt(gv("p_dur"), 10) || p.dur;
  p.mm = parseFloat(gv("p_mm")) || 0;
  p.ins = $("p_ins").value;
  [].forEach.call(document.querySelectorAll(".pmk"), (x) => {
    p.pm = p.pm || {};
    p.pm[x.dataset.id] = parseFloat(x.value) || 0;
  });
  ptot(p);
  save();
}
function wire9() {
  function q(i, f) {
    var e = $(i);
    if (e) e.onclick = f;
  }
  [
    "g_md",
    "g_ti",
    "g_ety",
    "g_c",
    "g_sec",
    "g_s",
    "g_by",
    "g_ch1",
    "g_dt",
    "g_d",
    "g_mm",
  ].forEach((i) => {
    var e = $(i);
    if (e)
      e.onchange = () => {
        rdg();
        go();
      };
  });
  [].forEach.call(document.querySelectorAll(".gl,.gc,.gs,.gt,.gm,.qc"), (x) => {
    x.onchange = () => {
      rdg();
      go();
    };
  });
  var f = $("g_fmt");
  if (f)
    f.onchange = () => {
      rdg();
      G.fm = f.value;
      G.ty = FMT[f.value].slice();
      go();
    };
  ["g_tt", "g_ins"].forEach((i) => {
    var e = $(i);
    if (e) e.onchange = rdg;
  });
  q("g_qa", () => {
    rdg();
    var t = gv("g_qt"),
      n = parseInt(gv("g_qn"), 10) || 0;
    qrows().forEach((r) => {
      G.cnt[r.k + "@@" + t] = n;
    });
    go();
  });
  q("g_go", () => {
    rdg();
    gen();
    go();
  });
  var cur = () => S.qp.filter((p) => p.id == G.pv)[0];
  [].forEach.call(document.querySelectorAll(".qv"), (b) => {
    b.onclick = () => {
      G.pv = G.pv == b.dataset.id ? null : b.dataset.id;
      go();
    };
  });
  q("p_sv", () => {
    rdp(cur());
    note = "Edits saved.";
    go();
  });
  [].forEach.call(document.querySelectorAll(".pu,.pdn,.px"), (b) => {
    b.onclick = () => {
      var p = cur();
      rdp(p);
      var s = p.secs[+b.dataset.s],
        i = +b.dataset.i,
        c = b.className;
      if (c.indexOf("px") > -1) {
        var id = s.qs.splice(i, 1)[0];
        if (p.pm) delete p.pm[id];
        if (!s.qs.length) p.secs.splice(+b.dataset.s, 1);
      } else {
        var j = c.indexOf("pu") > -1 ? i - 1 : i + 1;
        if (j >= 0 && j < s.qs.length) {
          var t = s.qs[i];
          s.qs[i] = s.qs[j];
          s.qs[j] = t;
        }
      }
      ptot(p);
      save();
      go();
    };
  });
  [].forEach.call(document.querySelectorAll(".qpd"), (b) => {
    b.onclick = () => {
      var p = cur();
      rdp(p);
      qppdf(p, +b.dataset.k);
    };
  });
  [].forEach.call(document.querySelectorAll(".qpw"), (b) => {
    b.onclick = () => {
      var p = cur();
      rdp(p);
      qpdoc(p, +b.dataset.k);
    };
  });
  [].forEach.call(document.querySelectorAll(".qpr"), (b) => {
    b.onclick = () => {
      var p = cur();
      rdp(p);
      qpprint(p, +b.dataset.k);
    };
  });
  q2(".qpg", () => {
    var p = cur();
    rdp(p);
    PRN2.k = gv("pr_k");
    PRN2.l = gv("pr_l");
    PRN2.n = gv("pr_n");
    PRN2.p2 = gv("pr_p2");
    prn(
      p,
      PRN2.k.indexOf("with answers") > -1 ? 1 : 0,
      PLK[PLN.indexOf(PRN2.l)],
      { n: +PRN2.n, p2: S.qp.filter((x) => x.id == PRN2.p2)[0] },
    );
  });
  q2(".qpw2", () => {
    var p = cur();
    rdp(p);
    qpdoc(p, gv("pr_k").indexOf("with answers") > -1 ? 1 : 0);
  });
  q2(".qpr2", () => {
    var p = cur();
    rdp(p);
    qpprint(p, gv("pr_k").indexOf("with answers") > -1 ? 1 : 0);
  });
  q2(".qdl", () => {
    S.qp = S.qp.filter((p) => p.id != G.pv);
    G.pv = null;
    save();
    go();
  });
  q2(".qrg", () => {
    var p = cur();
    if (!p.bp) {
      note = "This older paper cannot be regenerated.";
      return go();
    }
    Object.assign(G, JSON.parse(JSON.stringify(p.bp)));
    G.pv = null;
    gen();
    go();
  });
  q2(".qex", () => {
    var p = cur();
    rdp(p);
    S.xn = (S.xn || 0) + 1;
    S.ex.push({
      id: "EX" + String(S.xn).padStart(3, "0"),
      ti: p.ti,
      name:
        (p.tt || p.ti) +
        " \u2013 " +
        (p.sl || p.s) +
        " \u2013 Class " +
        p.c +
        (p.sec != "All" ? "-" + p.sec : ""),
      c: p.c,
      sec: p.sec,
      s: p.sl || p.s,
      ch: "All",
      tp: "All",
      ty: "All",
      per: "Subject",
      pn: p.nq,
      d: p.dur,
      dt: p.dt,
      mm: p.mm,
      mode: p.mode,
      ety: p.ety,
      pr: { fs: 1, tab: 1, cp: 1 },
      ins: p.ins,
      qs: [].concat.apply(
        [],
        p.secs.map((s) => s.qs),
      ),
      pm: p.pm,
      t: p.tm,
    });
    save();
    note =
      "Online exam created from " +
      p.id +
      " (duration " +
      p.dur +
      " minutes). Find it in Online Exams and Conduct Exam & Results.";
    go();
  });
  function q2(sel2, fn) {
    [].forEach.call(document.querySelectorAll(sel2), (b) => {
      b.onclick = fn;
    });
  }
}
