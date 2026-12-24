/* Question Bank (8 question types, explanations, CSV/Excel import) and the original Online Exams builder */
/* ---- QUESTION BANK & EXAMS ---- */
var SUBJ2 = [
  "Telugu",
  "Hindi",
  "English",
  "Mathematics",
  "Physical Science",
  "Biological Science",
  "Social Studies",
  "Computer Science",
];
var QT = [
  "Multiple Choice",
  "Fill in the Blanks",
  "True or False",
  "Match the Following",
  "Very Short Answer",
  "Short Answer",
  "Long Answer",
  "Very Long Answer",
];
var LV = ["Very Easy", "Easy", "Medium", "Hard", "Very Hard"];
var QD = {
    c: "X",
    s: "Mathematics",
    ch: "",
    tp: "",
    ty: "Multiple Choice",
    l: "Easy",
    m: 1,
  },
  QF = { c: "All", s: "All", t: "All", l: "All" },
  E = {
    name: "",
    cls: "X",
    sub: "Mathematics",
    ch: "All",
    tp: "All",
    ty: "All",
    lv: LV.slice(),
    n: 10,
    dur: 30,
    ti: "",
    sec: "All",
    per: "Topic",
    pr: { fs: 1, tab: 1, cp: 1, cam: 0, rec: 0, sh: 0 },
    ins: "",
  },
  XP = null;
var TH = [
  "Class",
  "Subject",
  "Chapter",
  "Topic",
  "Type",
  "Level",
  "Question",
  "Options",
  "Answer",
  "Marks",
  "Explanation",
];
var SMP = [
  [
    "X",
    "Mathematics",
    "Real Numbers",
    "Euclid\u2019s Division Lemma",
    "Multiple Choice",
    "Easy",
    "The HCF of 12 and 18 is",
    "3|6|9|12",
    "6",
    1,
    "HCF is the highest common factor: 12 = 2x2x3 and 18 = 2x3x3, so the HCF is 6.",
  ],
  [
    "IX",
    "Physical Science",
    "Motion",
    "Speed",
    "True or False",
    "Very Easy",
    "Speed is a scalar quantity.",
    "",
    "True",
    1,
    "Speed has magnitude only and no direction, so it is a scalar quantity.",
  ],
  [
    "VIII",
    "English",
    "Grammar",
    "Articles",
    "Fill in the Blanks",
    "Medium",
    "She is ____ honest girl.",
    "",
    "an",
    1,
  ],
  [
    "X",
    "Social Studies",
    "Resources",
    "Types of resources",
    "Match the Following",
    "Hard",
    "Match the resource with its type",
    "Coal=Non-renewable|Wind=Renewable",
    "Coal=Non-renewable|Wind=Renewable",
    2,
  ],
  [
    "X",
    "Physical Science",
    "Light",
    "Refraction",
    "Short Answer",
    "Medium",
    "State Snell\u2019s law.",
    "",
    "The ratio of sine of angle of incidence to sine of angle of refraction is constant.",
    2,
  ],
  [
    "X",
    "Physical Science",
    "Light",
    "Refraction",
    "Long Answer",
    "Very Hard",
    "Explain refraction of light through a glass slab with a ray diagram.",
    "",
    "Model answer here",
    5,
  ],
];
function uniq(a) {
  return a.filter((x, i) => x && a.indexOf(x) == i);
}
function csv(rows) {
  return rows
    .map((r) =>
      r
        .map((c) => {
          c = String(c == null ? "" : c);
          return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c;
        })
        .join(","),
    )
    .join("\r\n");
}
async function sv(f, txt) {
  var b = new Blob(["\ufeff" + txt], { type: "text/csv" }),
    u = null;
  try {
    u = await claude.use("downloads");
  } catch (e) {}
  if (u) {
    try {
      await u.save({ filename: f, data: b });
    } catch (e) {}
  } else {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(b);
    a.download = f;
    a.click();
  }
}
function pcsv(t, sp) {
  sp = sp || ",";
  var R = [],
    r = [],
    c = "",
    q = 0,
    i,
    h;
  t = t.replace(/^\ufeff/, "");
  for (i = 0; i < t.length; i++) {
    h = t[i];
    if (q) {
      if (h == '"') {
        if (t[i + 1] == '"') {
          c += '"';
          i++;
        } else q = 0;
      } else c += h;
    } else if (h == '"') q = 1;
    else if (h == sp) {
      r.push(c);
      c = "";
    } else if (h == "\n" || h == "\r") {
      if (h == "\r" && t[i + 1] == "\n") i++;
      r.push(c);
      c = "";
      R.push(r);
      r = [];
    } else c += h;
  }
  if (c || r.length) {
    r.push(c);
    R.push(r);
  }
  return R;
}
function nm(a, v) {
  v = String(v || "")
    .trim()
    .toLowerCase()
    .replace(/^class\s*/, "");
  for (var i = 0; i < a.length; i++) if (a[i].toLowerCase() == v) return a[i];
  return null;
}
function match() {
  return S.qb.filter(
    (q) =>
      q.c == E.cls &&
      q.s == E.sub &&
      (E.ch == "All" || q.ch == E.ch) &&
      (E.tp == "All" || q.tp == E.tp) &&
      (E.ty == "All" || q.ty == E.ty) &&
      E.lv.indexOf(q.l) > -1,
  );
}
function qbv() {
  var h = head(
    "Question Bank",
    "Questions added here are used to build Online Exams (mandatory source). Add one by one or import in bulk.",
  );
  var ss = subs(QD.c);
  if (ss.indexOf(QD.s) < 0) QD.s = ss[0];
  var cur = (S.cur[QD.c] || {})[QD.s] || {},
    chs = Object.keys(cur);
  if (chs.indexOf(QD.ch) < 0) QD.ch = "";
  var tps = cur[QD.ch] || [];
  if (tps.indexOf(QD.tp) < 0) QD.tp = "";
  h +=
    '<div class="card"><b>Add question</b><div id="q_err" class="msg" style="display:none;background:#b4231822;border-color:var(--bad);margin-top:8px"></div><div class="g" style="margin-top:8px">' +
    sel("q_c", "Class", ccl(), QD.c) +
    sel("q_s", "Subject", ss, QD.s) +
    sel(
      "q_ch",
      "Chapter / lesson",
      ["(choose)"].concat(chs),
      QD.ch || "(choose)",
    ) +
    sel("q_tp", "Topic", ["(choose)"].concat(tps), QD.tp || "(choose)") +
    fld("q_nch", "Or add a new chapter / lesson", "text", QD.nch) +
    fld("q_ntp", "Or add a new topic", "text", QD.ntp) +
    sel("q_ty", "Question type", QT, QD.ty) +
    sel("q_l", "Level", LV, QD.l) +
    fld("q_m", "Marks", "number", QD.m) +
    '</div><div style="margin:10px 0"><label>Question *</label><textarea id="q_q" rows="2">' +
    esc(QD.q || "") +
    '</textarea></div><div class="g">' +
    fld("q_o", "Options / pairs (separate with |)", "text", QD.o) +
    fld("q_a", "Correct answer", "text", QD.a, 1) +
    '</div><div style="margin:10px 0"><label>Explanation (optional, shown with the answer)</label><textarea id="q_x" rows="2">' +
    esc(QD.x || "") +
    '</textarea></div><p class="s" style="margin:8px 0">Multiple choice: options A|B|C|D, answer = correct option text. True or False: answer True / False. Fill in the blanks: use ____ in the question. Match the following: pairs like Left1=Right1|Left2=Right2. Short / Long: model answer. New chapters and topics are saved to the Syllabus automatically.</p><button id="q_go">Add question</button></div>';
  h +=
    '<div class="card"><b>Bulk import (topic-wise)</b><p class="s">1) Download the template. 2) Fill one question per row; Chapter and Topic columns make it topic-wise. 3) Upload it here as Excel (.xlsx) or CSV. <b>Quick option:</b> select Class, Subject, Chapter, Topic, Type and Level in the Add question form above, then upload a file with just one question per row (or a .txt file with one question per line). They are imported using those selections.<br>Class: ' +
    CL.join(", ") +
    "<br>Subjects: Nursery\u2013UKG: Telugu, Hindi, English, Mathematics, EVS \u00b7 I\u2013V: same + Computer Science \u00b7 VI\u2013VII: Telugu, Hindi, English, Mathematics, General Science, Social Studies, Computer Science \u00b7 VIII\u2013X: Physical Science and Biological Science instead of General Science (plus any subject added in Syllabus). Chapter and Topic names are added to the Syllabus automatically." +
    "<br>Type: " +
    QT.join(", ") +
    "<br>Level: " +
    LV.join(", ") +
    '</p><button class="l" id="q_t">Download CSV template</button> <button class="l" id="q_tx">Download Excel template</button> <input id="q_f" type="file" style="width:auto;margin-top:8px"></div>';
  var L = S.qb.filter(
    (q) =>
      can(q.c, q.s) &&
      (QF.c == "All" || q.c == QF.c) &&
      (QF.s == "All" || q.s == QF.s) &&
      (QF.t == "All" || q.ty == QF.t) &&
      (QF.l == "All" || q.l == QF.l),
  );
  h +=
    '<div class="card"><b>Questions (' +
    L.length +
    " of " +
    S.qb.length +
    ')</b><div class="g" style="margin:8px 0">' +
    sel("qf_c", "Class", ["All"].concat(ccl()), QF.c) +
    sel("qf_s", "Subject", ["All"].concat(allsub()), QF.s) +
    sel("qf_t", "Type", ["All"].concat(QT), QF.t) +
    sel("qf_l", "Level", ["All"].concat(LV), QF.l) +
    '</div><div class="tw"><table><tr><th>ID</th><th>Class</th><th>Subject</th><th>Chapter / Topic</th><th>Type</th><th>Level</th><th>Question</th><th>Marks</th><th></th></tr>';
  L.slice(0, 100).forEach((q) => {
    h +=
      "<tr><td>" +
      q.id +
      "</td><td>" +
      q.c +
      "</td><td>" +
      q.s +
      "</td><td>" +
      esc(q.ch) +
      " / " +
      esc(q.tp) +
      "</td><td>" +
      q.ty +
      "</td><td>" +
      q.l +
      "</td><td>" +
      esc(q.q.slice(0, 80)) +
      "</td><td>" +
      q.m +
      '</td><td><button class="l qd" data-id="' +
      q.id +
      '">Delete</button></td></tr>';
  });
  if (!L.length) h += '<tr><td colspan="9">No questions yet.</td></tr>';
  return (
    h +
    "</table></div>" +
    (L.length > 100 ? '<p class="s">Showing first 100.</p>' : "") +
    "</div>"
  );
}
function exv() {
  if (xmn().indexOf(E.ti) < 0) E.ti = xmn()[0];
  var cur = (S.cur[E.cls] || {})[E.sub] || {},
    chs = Object.keys(cur),
    tps = cur[E.ch] || [];
  var h = head(
    "Online Exams",
    "Exams are built only from the Question Bank. Pick class, subject, chapter, topic, question type and level.",
  );
  h +=
    '<div class="card"><div class="g">' +
    sel("x_ti", "Exam title (from Exam Master)", xmn(), E.ti) +
    fld("x_n", "Exam name (optional)", "text", E.name) +
    sel("x_c", "Class", ccl(), E.cls) +
    sel("x_sec", "Section", ["All", "A", "B", "C", "D"], E.sec) +
    sel("x_s", "Subject", subs(E.cls), E.sub) +
    sel("x_ch", "Chapter", ["All"].concat(chs), E.ch) +
    sel("x_tp", "Topic", ["All"].concat(tps), E.tp) +
    sel("x_ty", "Question type", ["All"].concat(QT), E.ty) +
    sel(
      "x_per",
      "Questions picked per",
      ["Topic", "Chapter", "Subject"],
      E.per,
    ) +
    fld("x_q", "No. of questions (per above)", "number", E.n) +
    fld("x_d", "Duration (minutes)", "number", E.dur) +
    '</div><p style="margin:10px 0 4px"><label>Difficulty level</label>' +
    LV.map(
      (l) =>
        '<label style="display:inline-flex;gap:4px;margin-right:12px;font-size:13px;color:var(--tx)"><input type="checkbox" class="xl" value="' +
        l +
        '" style="width:auto"' +
        (E.lv.indexOf(l) > -1 ? " checked" : "") +
        "> " +
        l +
        "</label>",
    ).join("") +
    "</p>" +
    prx() +
    "<p>Matching questions in bank: <b>" +
    match().length +
    "</b> \u00b7 Will be drawn: <b>" +
    groups().reduce((t, g) => t + Math.min(E.n, g.length), 0) +
    '</b></p><button id="x_go">Create exam</button></div>';
  h +=
    '<div class="card tw"><b>Exams</b><table><tr><th>ID</th><th>Exam</th><th>Class-Sec / Subject</th><th>Questions</th><th>Marks</th><th>Minutes</th><th>Students</th><th></th></tr>';
  S.ex
    .filter((x) => can(x.c, x.s))
    .forEach((x) => {
      h +=
        "<tr><td>" +
        x.id +
        "</td><td>" +
        esc(x.name) +
        "<br><small>" +
        esc(x.ti || "") +
        "</small><br><small>" +
        (x.pr ? pbadgeText(x) : "") +
        "</small></td><td>" +
        x.c +
        "-" +
        (x.sec || "All") +
        " / " +
        x.s +
        "</td><td>" +
        x.qs.length +
        "</td><td>" +
        x.t +
        "</td><td>" +
        x.d +
        "</td><td>" +
        enr(x).length +
        '</td><td><button class="l xp" data-id="' +
        x.id +
        '">Preview</button> <button class="l xdel" data-id="' +
        x.id +
        '">Delete</button></td></tr>';
    });
  if (!S.ex.length) h += '<tr><td colspan="8">No exams yet.</td></tr>';
  h += "</table></div>";
  var X = XP && S.ex.filter((e) => e.id == XP)[0];
  if (X) {
    h += '<div class="card"><b>' + esc(X.name) + " \u2013 paper preview</b>";
    X.qs.forEach((id, i) => {
      var z = S.qb.filter((q) => q.id == id)[0];
      if (!z) return;
      h +=
        "<p><b>" +
        (i + 1) +
        ".</b> " +
        esc(z.q) +
        " <small>[" +
        z.ty +
        " \u00b7 " +
        z.l +
        " \u00b7 " +
        z.m +
        " mark(s)]</small>" +
        (z.o
          ? "<br><small>Options: " +
            esc(z.o.split("|").join("  \u2022  ")) +
            "</small>"
          : "") +
        "<br><small>Answer: " +
        esc(z.a) +
        "</small>" +
        (z.x ? "<br><small>Explanation: " + esc(z.x) + "</small>" : "") +
        "</p>";
    });
    h += "</div>";
  }
  return (
    h +
    '<div class="card"><b>Enrolled students (auto-populated from admissions)</b>' +
    tb(
      ["Student ID", "Name", "Class", "Exams assigned"],
      S.stu.map((s) => [
        s.id,
        s.n,
        cs(s),
        S.ex
          .filter((x) => enr(x).indexOf(s) > -1)
          .map((x) => x.name)
          .join(", ") || "-",
      ]),
    ) +
    "</div>"
  );
}
function rdx() {
  var c = gv("x_c"),
    s = gv("x_s"),
    ch = gv("x_ch"),
    r = c != E.cls || s != E.sub;
  E.name = gv("x_n");
  E.ti = gv("x_ti");
  E.sec = gv("x_sec");
  E.per = gv("x_per");
  E.pr = {};
  [].forEach.call(document.querySelectorAll(".xpr"), (x) => {
    E.pr[x.dataset.k] = x.checked ? 1 : 0;
  });
  E.ins = gv("x_ins");
  E.n = parseInt(gv("x_q"), 10) || 10;
  E.dur = parseInt(gv("x_d"), 10) || 30;
  E.ty = gv("x_ty");
  E.lv = [].filter
    .call(document.querySelectorAll(".xl"), (x) => x.checked)
    .map((x) => x.value);
  E.tp = r || ch != E.ch ? "All" : gv("x_tp");
  E.ch = r ? "All" : ch;
  E.cls = c;
  E.sub = s;
  if (subs(c).indexOf(s) < 0) E.sub = subs(c)[0];
}
function rd() {
  rdx();
  go();
}
function wire3() {
  function q(i, f) {
    var e = $(i);
    if (e) e.onclick = f;
  }
  q("q_go", function () {
    qcap();
    var nc = QD.nch.trim(),
      ch = nc || QD.ch,
      tp = QD.ntp.trim() || (nc ? "" : QD.tp);
    if (!ch || !tp || !QD.q || !QD.a) {
      var e = $("q_err");
      e.style.display = "block";
      e.textContent =
        "Please choose (or add) a chapter and topic, and fill the question and correct answer.";
      return;
    }
    var o = {
      c: QD.c,
      s: QD.s,
      ch: ch,
      tp: tp,
      ty: QD.ty,
      l: QD.l,
      m: QD.m,
      q: QD.q,
      o: QD.o,
      a: QD.a,
      x: QD.x,
    };
    o.id = "Q" + String(++S.qn).padStart(4, "0");
    addcur(o.c, o.s, ch, tp);
    S.qb.push(o);
    QD.q = "";
    QD.o = "";
    QD.a = "";
    QD.x = "";
    QD.nch = "";
    QD.ntp = "";
    QD.ch = ch;
    QD.tp = tp;
    save();
    note = "Question " + o.id + " added.";
    go();
  });
  q("q_t", function () {
    sv("question-bank-template.csv", csv([TH].concat(SMP)));
  });
  q("q_tx", function () {
    if (typeof XLSX == "undefined") {
      note = "The Excel library did not load. Refresh the page and try again.";
      return go();
    }
    var wb = XLSX.utils.book_new(),
      ws = XLSX.utils.aoa_to_sheet([TH].concat(SMP));
    ws["!cols"] = TH.map((h, i) => ({ wch: i > 5 ? 34 : 16 }));
    XLSX.utils.book_append_sheet(wb, ws, "Data");
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.aoa_to_sheet([
        [
          "Fill one question per row. Options are separated with | . For Multiple Choice the Answer is the exact text of the correct option.",
        ],
        ["Class: " + CL.join(", ")],
        [
          "Subject: must match the subjects set for that class in the Syllabus tab",
        ],
        ["Type: " + QT.join(", ")],
        ["Level: " + LV.join(", ")],
      ]),
      "Instructions",
    );
    svb(
      "question-bank-template.xlsx",
      new Blob([XLSX.write(wb, { type: "array", bookType: "xlsx" })], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
    );
  });
  var lf = $("q_f");
  if (lf)
    lf.onchange = function () {
      var f = lf.files[0];
      if (!f) return;
      qcap();
      var D0 = {
        c: QD.c,
        s: QD.s,
        ch: QD.nch.trim() || QD.ch,
        tp: QD.ntp.trim() || QD.tp,
        ty: QD.ty,
        l: QD.l,
        m: QD.m,
      };
      var run = function (R) {
        var K = [
            "class",
            "subject",
            "chapter",
            "topic",
            "type",
            "level",
            "question",
            "options",
            "answer",
            "marks",
            "explanation",
          ],
          ix = {},
          hd = R[0] || [],
          hasH = hd.some((c) => /^\s*question\s*$/i.test(c));
        if (hasH) {
          hd.forEach((c, i) => {
            var k = c.trim().toLowerCase();
            if (K.indexOf(k) > -1) ix[k] = i;
          });
          R = R.slice(1);
        } else if (hd.length > 1)
          K.forEach((k, i) => {
            ix[k] = i;
          });
        else ix.question = 0;
        var ok = 0,
          bad = 0,
          er = [];
        R.forEach((w, n) => {
          if (w.join("").trim() === "") return;
          var g = (k) => (ix[k] == null ? "" : String(w[ix[k]] || "").trim()),
            why = "";
          var c = g("class") ? clsn(g("class")) : D0.c,
            s = null,
            ty = g("type") ? typn(g("type")) : D0.ty,
            l = g("level") ? lvn(g("level")) : D0.l,
            ch = g("chapter") || D0.ch,
            tp = g("topic") || D0.tp,
            qq = g("question");
          if (!c)
            why =
              'class "' +
              g("class") +
              '" not recognised (use Nursery, LKG, UKG, I to X)';
          else {
            s = g("subject") ? subn(c, g("subject")) : D0.s;
            if (!s)
              why =
                'subject "' +
                g("subject") +
                '" is not in Class ' +
                c +
                " (add it in Syllabus)";
            else if (subs(c).indexOf(s) < 0)
              why = 'subject "' + s + '" is not in Class ' + c;
          }
          if (!why && !ty) why = 'type "' + g("type") + '" not recognised';
          else if (!why && !l)
            why = 'level "' + g("level") + '" not recognised';
          else if (!why && !qq) why = "question is empty";
          else if (!why && !ch)
            why =
              "chapter is missing (add a Chapter column, or select one in the form above before importing)";
          else if (!why && !tp)
            why =
              "topic is missing (add a Topic column, or select one in the form above before importing)";
          if (why) {
            bad++;
            if (er.length < 6)
              er.push("Row " + (n + (hasH ? 2 : 1)) + ": " + why);
            return;
          }
          S.qb.push({
            id: "Q" + String(++S.qn).padStart(4, "0"),
            c: c,
            s: s,
            ch: ch,
            tp: tp,
            ty: ty,
            l: l,
            q: qq,
            o: g("options"),
            a: g("answer"),
            x: g("explanation"),
            m: parseFloat(g("marks")) || D0.m || 1,
          });
          addcur(c, s, ch, tp);
          ok++;
        });
        save();
        lf.value = "";
        note =
          "Imported " +
          ok +
          " question(s)." +
          (bad ? " Skipped " + bad + ". " + er.map(esc).join(" \u00b7 ") : "") +
          (hasH
            ? ""
            : " (No header row found, so columns were read in template order" +
              (hd.length > 1 ? "" : ", or as one question per line") +
              ".)");
        go();
      };
      if (/\.txt$/i.test(f.name)) {
        var r = new FileReader();
        r.onload = function () {
          run(
            String(r.result)
              .split(/\r?\n/)
              .filter((x) => x.trim())
              .map((x) => [x]),
          );
        };
        r.readAsText(f);
      } else readRows(f, run);
    };
  [
    ["qf_c", "c"],
    ["qf_s", "s"],
    ["qf_t", "t"],
    ["qf_l", "l"],
  ].forEach((p) => {
    var e = $(p[0]);
    if (e)
      e.onchange = () => {
        QF[p[1]] = e.value;
        go();
      };
  });
  [].forEach.call(document.querySelectorAll(".qd"), (b) => {
    b.onclick = () => {
      S.qb = S.qb.filter((z) => z.id != b.dataset.id);
      save();
      go();
    };
  });
  [
    "x_ti",
    "x_n",
    "x_c",
    "x_sec",
    "x_s",
    "x_ch",
    "x_tp",
    "x_per",
    "x_ty",
    "x_q",
    "x_d",
  ].forEach((i) => {
    var e = $(i);
    if (e) e.onchange = rd;
  });
  [].forEach.call(document.querySelectorAll(".xl"), (x) => {
    x.onchange = rd;
  });
  [].forEach.call(document.querySelectorAll(".xpr"), (x) => {
    x.onchange = rdx;
  });
  var xi = $("x_ins");
  if (xi) xi.onchange = rdx;
  q("x_go", function () {
    rdx();
    if (!S.xm.length || !E.ti || E.ti.charAt(0) == "(") {
      note =
        "Create an exam type in Exam Master first, then pick it as the Exam title.";
      return go();
    }
    var M = [];
    groups().forEach((g) => {
      g = g.slice().sort(() => Math.random() - 0.5);
      M = M.concat(g.slice(0, E.n));
    });
    if (!M.length) {
      note =
        "No matching questions in the Question Bank. Add or import questions first.";
      return go();
    }
    var nn =
      E.name ||
      E.ti +
        " \u2013 " +
        E.sub +
        " \u2013 Class " +
        E.cls +
        (E.sec != "All" ? "-" + E.sec : "");
    S.xn = (S.xn || 0) + 1;
    S.ex.push({
      id: "EX" + String(S.xn).padStart(3, "0"),
      ti: E.ti,
      name: nn,
      c: E.cls,
      sec: E.sec,
      s: E.sub,
      ch: E.ch,
      tp: E.tp,
      ty: E.ty,
      per: E.per,
      pn: E.n,
      d: E.dur,
      pr: E.pr,
      ins: E.ins,
      qs: M.map((z) => z.id),
      t: M.reduce((t, z) => t + z.m, 0),
    });
    save();
    note =
      "Exam created with " +
      M.length +
      " question(s) (" +
      E.n +
      " per " +
      E.per.toLowerCase() +
      "). Students of Class " +
      E.cls +
      (E.sec != "All" ? "-" + E.sec : "") +
      " are enrolled automatically.";
    E.name = "";
    go();
  });
  [].forEach.call(document.querySelectorAll(".xp"), (b) => {
    b.onclick = () => {
      XP = XP == b.dataset.id ? null : b.dataset.id;
      go();
    };
  });
  [].forEach.call(document.querySelectorAll(".xdel"), (b) => {
    b.onclick = () => {
      S.ex = S.ex.filter((z) => z.id != b.dataset.id);
      save();
      go();
    };
  });
}
