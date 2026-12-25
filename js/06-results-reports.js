/* Results entry (Conduct Exam) and reports with charts, PDF and weak-area analysis */
/* ---- RESULTS & REPORTS ---- */
S.rs = S.rs || [];
var C = { ex: "", sid: "" },
  R = {
    l: "Student-wise",
    ti: "All",
    c: "All",
    sec: "All",
    s: "All",
    ch: "All",
    tp: "All",
    wk: 50,
  },
  LVL = [
    "Student-wise",
    "Topic-wise",
    "Chapter-wise",
    "Subject-wise",
    "Class-wise",
    "School-wise",
  ],
  PAL = [
    "#003C67",
    "#E79A1A",
    "#2e9e6b",
    "#c0392b",
    "#7d5ba6",
    "#2a9fd6",
    "#8c6d1f",
    "#d1478b",
    "#5b7083",
    "#4caf50",
  ];
function pct(g, m) {
  return m ? Math.round((g / m) * 1000) / 10 : 0;
}
function man(z) {
  return (
    z.ty == "Match the Following" ||
    z.ty == "Very Short Answer" ||
    z.ty == "Short Answer" ||
    z.ty == "Long Answer" ||
    z.ty == "Very Long Answer"
  );
}
function cvs(t) {
  var c = document.createElement("canvas");
  c.width = 700;
  c.height = 320;
  var x = c.getContext("2d");
  x.fillStyle = "#fff";
  x.fillRect(0, 0, 700, 320);
  x.fillStyle = "#14213d";
  x.font = "bold 14px sans-serif";
  x.fillText(t, 10, 20);
  return [c, x];
}
function barImg(L, V, t) {
  var o = cvs(t),
    c = o[0],
    x = o[1],
    n = Math.max(L.length, 1),
    gp = 640 / n,
    bw = Math.min(50, gp * 0.7);
  x.font = "10px sans-serif";
  for (var i = 0; i <= 4; i++) {
    var y = 270 - i * 55;
    x.strokeStyle = "#ccd";
    x.beginPath();
    x.moveTo(40, y);
    x.lineTo(690, y);
    x.stroke();
    x.fillStyle = "#555";
    x.fillText(i * 25 + "%", 8, y + 3);
  }
  L.forEach((l, i) => {
    var h = (V[i] / 100) * 220,
      px = 48 + i * gp + (gp - bw) / 2;
    x.fillStyle = PAL[i % PAL.length];
    x.fillRect(px, 270 - h, bw, h);
    x.fillStyle = "#14213d";
    x.fillText(V[i] + "", px, 266 - h);
    x.save();
    x.translate(px + bw / 2, 280);
    x.rotate(0.6);
    x.fillText(String(l).slice(0, 14), 0, 0);
    x.restore();
  });
  return c.toDataURL("image/png");
}
function pieImg(L, V, t) {
  var o = cvs(t),
    c = o[0],
    x = o[1],
    s = V.reduce((a, b) => a + b, 0) || 1,
    a0 = -Math.PI / 2;
  V.forEach((v, i) => {
    var a = (v / s) * Math.PI * 2;
    x.beginPath();
    x.moveTo(170, 175);
    x.arc(170, 175, 115, a0, a0 + a);
    x.closePath();
    x.fillStyle = PAL[i % PAL.length];
    x.fill();
    a0 += a;
    if (i < 14) {
      x.fillRect(320, 40 + i * 18, 10, 10);
      x.fillStyle = "#14213d";
      x.font = "11px sans-serif";
      x.fillText(
        String(L[i]).slice(0, 40) +
          " \u2013 " +
          ((v / s) * 100).toFixed(1) +
          "%",
        336,
        49 + i * 18,
      );
    }
  });
  return c.toDataURL("image/png");
}
function rrs() {
  return S.rs.filter(
    (r) =>
      (r.s == "All subjects" || can(r.c, r.s)) &&
      (!ME || ME.role != "student" || r.sid == ME.id) &&
      (R.ti == "All" || r.ti == R.ti) &&
      (R.c == "All" || r.c == R.c) &&
      (R.sec == "All" || r.sec == R.sec) &&
      (R.s == "All" || r.s == R.s || r.s == "All subjects"),
  );
}
function fl() {
  return (
    "Exam type: " +
    R.ti +
    ", Class: " +
    R.c +
    ", Section: " +
    R.sec +
    ", Subject: " +
    R.s +
    ", Chapter: " +
    R.ch +
    ", Topic: " +
    R.tp
  );
}
function rdata() {
  var m = {},
    ord = [],
    TW = R.l == "Topic-wise",
    TP = {},
    wk = (o) =>
      Object.keys(o.sm).filter((s) => pct(o.sm[s].g, o.sm[s].m) < R.wk).length;
  function add(k, pre, lab, cl, r, g, x, t) {
    var o = m[k];
    if (!o) {
      o = { pre: pre, lab: lab, cl: cl, g: 0, m: 0, st: {}, sm: {}, t: t };
      m[k] = o;
      ord.push(k);
    }
    o.g += g;
    o.m += x;
    o.st[r.sid] = 1;
    var z = o.sm[r.sid] || (o.sm[r.sid] = { g: 0, m: 0 });
    z.g += g;
    z.m += x;
  }
  rrs().forEach((r) => {
    var l = R.l,
      K = "Class " + r.c,
      k;
    if (l == "Student-wise") {
      k = r.nm + " (" + r.sid + ") " + r.c + "-" + r.sec;
      add(k, [k], k, "", r, r.g, r.t, 1);
      var q = (TP[k] = TP[k] || {});
      r.a.forEach((e) => {
        var kk = e.ch + " / " + e.tp,
          w = q[kk] || (q[kk] = { g: 0, m: 0 });
        w.g += e.g;
        w.m += e.m;
      });
      return;
    }
    r.a.forEach((e) => {
      if ((R.ch != "All" && e.ch != R.ch) || (R.tp != "All" && e.tp != R.tp))
        return;
      var sj = e.sb || r.s;
      if ((R.s != "All" && sj != R.s) || !can(r.c, sj)) return;
      if (TW) {
        k = [r.ti, r.c, r.sec, sj, e.ch, e.tp].join("|");
        add(
          k,
          [r.ti, r.c, r.sec, sj, e.ch, e.tp],
          "Cl " + r.c + r.sec + " " + e.tp,
          r.c,
          r,
          e.g,
          e.m,
          1,
        );
      } else if (l == "Chapter-wise") {
        k = K + " " + sj + " \u2013 " + e.ch;
        add(k, [k], k, r.c, r, e.g, e.m, 1);
      } else if (l == "Subject-wise") {
        k = K + " " + sj;
        add(k, [k], k, r.c, r, e.g, e.m, 1);
      } else if (l == "Class-wise") {
        k = K + " \u2013 " + sj;
        add(k, [k], k, r.c, r, e.g, e.m, 0);
        k = K + " TOTAL";
        add(k, [k], k, r.c, r, e.g, e.m, 1);
      } else {
        add(K, [K], K, r.c, r, e.g, e.m, 1);
        add(
          "SCHOOL TOTAL",
          ["SCHOOL TOTAL"],
          "SCHOOL TOTAL",
          "~",
          r,
          e.g,
          e.m,
          2,
        );
      }
    });
  });
  var ci = (c) => (c === "~" ? 99 : c === "" ? 98 : CL.indexOf(c));
  ord.sort(
    (a, b) =>
      ci(m[a].cl) - ci(m[b].cl) ||
      m[a].t - m[b].t ||
      (a < b ? -1 : a > b ? 1 : 0),
  );
  var rows = ord.map((k) => {
    var o = m[k];
    return {
      r: o.pre.concat([
        Object.keys(o.st).length,
        o.g,
        o.m,
        pct(o.g, o.m) + "%",
        R.l == "Student-wise"
          ? Object.keys(TP[k] || {})
              .filter((x) => pct(TP[k][x].g, TP[k][x].m) < R.wk)
              .join("; ") || "-"
          : wk(o),
      ]),
      p: pct(o.g, o.m),
      g: o.g,
      t: o.t,
      lab: o.lab,
    };
  });
  var cr = rows.filter((x) => x.t == 1).slice(0, 25),
    bar = barImg(
      cr.map((x) => x.lab),
      cr.map((x) => x.p),
      R.l + " \u2013 average %",
    ),
    pie;
  if (R.l == "Student-wise") {
    var b = [0, 0, 0, 0];
    rows.forEach((x) => b[x.p >= 80 ? 0 : x.p >= 60 ? 1 : x.p >= 40 ? 2 : 3]++);
    pie = pieImg(
      ["80% and above", "60\u201379%", "40\u201359%", "Below 40%"],
      b,
      "Students by performance band",
    );
  } else
    pie = pieImg(
      cr.map((x) => x.lab),
      cr.map((x) => x.g),
      "Share of marks obtained",
    );
  return {
    H: TW
      ? [
          "Exam type",
          "Class",
          "Section",
          "Subject",
          "Chapter",
          "Topic",
          "Students",
          "Marks obtained",
          "Total marks",
          "Average %",
          "Weak students (<" + R.wk + "%)",
        ]
      : [
          "Group",
          "Students",
          "Marks obtained",
          "Total marks",
          "Average %",
          R.l == "Student-wise"
            ? "Weak topics (<" + R.wk + "%)"
            : "Weak students (<" + R.wk + "%)",
        ],
    R: rows.map((x) => x.r),
    bar: bar,
    pie: pie,
  };
}
function rpdf() {
  var d = rdata(),
    D = new jspdf.jsPDF({ orientation: "landscape" }),
    y = ph(D, 14);
  D.setFontSize(11);
  D.text(
    R.l +
      " report  |  " +
      fl() +
      "  |  " +
      new Date().toISOString().slice(0, 10),
    14,
    y + 2,
  );
  D.autoTable({
    startY: y + 6,
    head: [d.H],
    body: d.R,
    styles: { fontSize: 8 },
    headStyles: { fillColor: [0, 60, 103] },
  });
  D.addPage();
  D.setFontSize(12);
  D.text(R.l + " report \u2013 charts", 14, 14);
  D.addImage(d.bar, "PNG", 10, 20, 135, 62);
  D.addImage(d.pie, "PNG", 150, 20, 135, 62);
  dl(R.l.toLowerCase() + "-report.pdf", D);
}
function repv() {
  var P = S.rs.filter(
      (r) => (R.c == "All" || r.c == R.c) && (R.s == "All" || r.s == R.s),
    ),
    chs = uniq(
      [].concat.apply(
        [],
        P.map((r) => r.a.map((e) => e.ch)),
      ),
    ),
    tps;
  if (chs.indexOf(R.ch) < 0) R.ch = "All";
  tps = uniq(
    [].concat.apply(
      [],
      P.map((r) =>
        r.a.filter((e) => R.ch == "All" || e.ch == R.ch).map((e) => e.tp),
      ),
    ),
  );
  if (tps.indexOf(R.tp) < 0) R.tp = "All";
  var rs = rrs(),
    h = head(
      "Reports",
      "Exam results by student, topic, chapter, subject, class and school. Each report has a bar chart, a pie chart and a PDF.",
    );
  h +=
    '<div class="card"><div class="g">' +
    sel("r_l", "Report type", lvls(), R.l) +
    sel("r_ti", "Exam title", ["All"].concat(xmn()), R.ti) +
    sel("r_c", "Class", ["All"].concat(ccl()), R.c) +
    sel("r_sec", "Section", ["All", "A", "B", "C", "D"], R.sec) +
    sel("r_s", "Subject", ["All"].concat(allsub()), R.s) +
    sel("r_ch", "Chapter", ["All"].concat(chs), R.ch) +
    sel("r_tp", "Topic", ["All"].concat(tps), R.tp) +
    sel("r_wk", "Weak below (%)", ["40", "50", "60"], String(R.wk)) +
    "</div></div>";
  if (!rs.length)
    h +=
      '<div class="card">No results for these filters. Record results in <b>Conduct Exam &amp; Results</b>, or use the demo button below to preview the reports.</div>';
  else {
    var d = rdata(),
      G = rs.reduce((t, r) => t + r.g, 0),
      T = rs.reduce((t, r) => t + r.t, 0),
      st = {};
    rs.forEach((r) => (st[r.sid] = 1));
    h +=
      '<div class="kp"><div><b>' +
      rs.length +
      "</b>Results</div><div><b>" +
      Object.keys(st).length +
      "</b>Students</div><div><b>" +
      pct(G, T) +
      "%</b>Overall average</div></div>";
    h +=
      '<div class="card"><b>' +
      R.l +
      ' report</b><p class="s">' +
      fl() +
      "</p>" +
      tb(d.H, d.R) +
      '<p><button id="r_pdf">Download PDF (table + charts)</button></p></div>';
    h +=
      '<div class="card"><b>Charts</b><div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:10px"><img src="' +
      d.bar +
      '" style="max-width:100%;border:1px solid var(--bd);border-radius:8px"><img src="' +
      d.pie +
      '" style="max-width:100%;border:1px solid var(--bd);border-radius:8px"></div></div>';
  }
  return (
    h +
    (ME && ME.role != "admin"
      ? ""
      : '<div class="card"><button class="l" id="r_demo">Generate demo results</button> <button class="l" id="r_clr">Clear demo results</button><p class="s" style="margin-top:6px">Demo results are random and only for previewing reports.</p></div>')
  );
}
function cnv() {
  var h = head(
    "Conduct Exam & Results",
    "Pick an exam and a student and record the answers. Multiple choice, true or false and fill in the blanks are marked automatically. Match the following, short and long answers are marked by you.",
  );
  if (!EXL().some((x) => x.id == C.ex)) C.ex = EXL()[0] ? EXL()[0].id : "";
  var X = S.ex.filter((x) => x.id == C.ex)[0];
  if (!X)
    return h + '<div class="card">Create an exam in Online Exams first.</div>';
  var st = enr(X);
  if (!st.some((s) => s.id == C.sid)) C.sid = st[0] ? st[0].id : "";
  h +=
    '<div class="card"><div class="g"><div><label>Exam</label><select id="n_x">' +
    EXL()
      .map(
        (x) =>
          '<option value="' +
          x.id +
          '"' +
          (x.id == C.ex ? " selected" : "") +
          ">" +
          x.id +
          " \u00b7 " +
          esc(x.name) +
          "</option>",
      )
      .join("") +
    '</select></div><div><label>Student</label><select id="n_s">' +
    st
      .map(
        (s) =>
          '<option value="' +
          s.id +
          '"' +
          (s.id == C.sid ? " selected" : "") +
          ">" +
          s.id +
          " \u00b7 " +
          esc(s.n) +
          "</option>",
      )
      .join("") +
    "</select></div></div></div>";
  var s1 = st.filter((s) => s.id == C.sid)[0];
  if (!s1)
    return (
      h +
      '<div class="card">No students are enrolled for this exam\u2019s class and section.</div>'
    );
  var dn = S.rs.filter((r) => r.ex == X.id && r.sid == C.sid)[0];
  h +=
    '<div class="card"><b>Student exam mode</b><p class="s" style="margin:6px 0 10px">' +
    pbadgeText(X) +
    '</p><button class="o" id="n_start">Start exam as student</button></div>';
  h +=
    '<div class="card"><b>' +
    esc(X.name) +
    " \u2013 " +
    esc(s1.n) +
    "</b>" +
    (dn
      ? ' <span class="b ok">Saved: ' +
        dn.g +
        " / " +
        dn.t +
        "</span>" +
        (dn.auto
          ? ' <span class="b x">Auto-submitted: ' +
            esc(dn.why || "") +
            "</span>"
          : "") +
        (dn.pend
          ? ' <span class="b w">' +
            dn.pend +
            " written answer(s) need marking</span>"
          : "")
      : "");
  X.qs.forEach((id, i) => {
    var z = S.qb.filter((q) => q.id == id)[0];
    if (!z) return;
    h +=
      '<p style="margin-top:12px"><b>' +
      (i + 1) +
      ".</b> " +
      esc(z.q) +
      " <small>[" +
      z.ty +
      " \u00b7 " +
      zm(X, z) +
      " mark(s)]</small></p>";
    if (man(z))
      h +=
        "<small>Model answer: " +
        esc(z.a) +
        "</small>" +
        (dn && dn.ans && dn.ans[id]
          ? "<br><small>Student answer: " + esc(dn.ans[id]) + "</small>"
          : "") +
        '<div style="max-width:170px"><label>Marks awarded (max ' +
        zm(X, z) +
        ')</label><input id="na' +
        i +
        '" type="number" min="0" max="' +
        zm(X, z) +
        '" step="0.5" value="0"></div>';
    else if (z.ty == "Multiple Choice")
      h +=
        '<select id="na' +
        i +
        '"><option value="">- choose -</option>' +
        z.o
          .split("|")
          .map((o) => "<option>" + esc(o.trim()) + "</option>")
          .join("") +
        "</select>";
    else if (z.ty == "True or False")
      h +=
        '<select id="na' +
        i +
        '"><option value="">- choose -</option><option>True</option><option>False</option></select>';
    else h += '<input id="na' + i + '" placeholder="Answer">';
  });
  return h + '<p><button id="n_save">Save result</button></p></div>';
}
function wire6() {
  function q(i, f) {
    var e = $(i);
    if (e) e.onclick = f;
  }
  [
    ["r_l", "l"],
    ["r_ti", "ti"],
    ["r_c", "c"],
    ["r_sec", "sec"],
    ["r_s", "s"],
    ["r_ch", "ch"],
    ["r_tp", "tp"],
    ["r_wk", "wk"],
  ].forEach((p) => {
    var e = $(p[0]);
    if (e)
      e.onchange = () => {
        R[p[1]] = e.value;
        go();
      };
  });
  q("r_pdf", rpdf);
  q("r_demo", () => {
    var n = 0;
    S.ex.forEach((X) =>
      enr(X).forEach((s) => {
        if (S.rs.some((r) => r.ex == X.id && r.sid == s.id)) return;
        var p = 0.35 + Math.random() * 0.6,
          a = [],
          g = 0,
          t = 0;
        X.qs.forEach((id) => {
          var z = S.qb.filter((q) => q.id == id)[0];
          if (!z) return;
          var got = Math.random() < p ? z.m : 0;
          a.push({ g: got, m: z.m, ch: z.ch, tp: z.tp });
          g += got;
          t += z.m;
        });
        S.rs.push({
          ex: X.id,
          ti: X.ti,
          sid: s.id,
          nm: s.n,
          c: X.c,
          sec: s.sec || "A",
          s: X.s,
          g: g,
          t: t,
          a: a,
          demo: 1,
          d: new Date().toISOString().slice(0, 10),
        });
        n++;
      }),
    );
    save();
    note = n
      ? "Generated " + n + " demo result(s)."
      : "Nothing to generate. Create exams and admit students first.";
    go();
  });
  q("r_clr", () => {
    S.rs = S.rs.filter((r) => !r.demo);
    save();
    note = "Demo results cleared.";
    go();
  });
  var a = $("n_x");
  if (a)
    a.onchange = () => {
      C.ex = a.value;
      C.sid = "";
      go();
    };
  a = $("n_s");
  if (a)
    a.onchange = () => {
      C.sid = a.value;
      go();
    };
  q("n_start", startExam);
  q("n_save", () => {
    var X = S.ex.filter((x) => x.id == C.ex)[0],
      s = S.stu.filter((z) => z.id == C.sid)[0];
    if (!X || !s) return;
    var a = [],
      g = 0,
      t = 0;
    X.qs.forEach((id, i) => {
      var z = S.qb.filter((q) => q.id == id)[0];
      if (!z) return;
      var v = gv("na" + i),
        got = man(z)
          ? Math.max(0, Math.min(zm(X, z), parseFloat(v) || 0))
          : v.toLowerCase() == String(z.a).trim().toLowerCase()
            ? zm(X, z)
            : 0;
      a.push({ g: got, m: zm(X, z), ch: z.ch, tp: z.tp, sb: z.s });
      g += got;
      t += zm(X, z);
    });
    var old = S.rs.filter((r) => r.ex == X.id && r.sid == s.id)[0] || {};
    S.rs = S.rs.filter((r) => !(r.ex == X.id && r.sid == s.id));
    S.rs.push({
      ans: old.ans,
      auto: old.auto,
      why: old.why,
      viol: old.viol,
      rec: old.rec,
      ex: X.id,
      ti: X.ti,
      sid: s.id,
      nm: s.n,
      c: X.c,
      sec: s.sec || "A",
      s: X.s,
      g: g,
      t: t,
      a: a,
      d: new Date().toISOString().slice(0, 10),
    });
    save();
    note = "Result saved: " + g + " / " + t + " for " + esc(s.n) + ".";
    go();
  });
}
