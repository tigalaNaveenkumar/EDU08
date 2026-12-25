/* Printing layouts for primary and higher classes */
/* ---- PRINT LAYOUTS (primary & higher classes) ---- */
var PLN = [
    "A4 \u2013 standard",
    "A4 \u2013 two columns (higher classes)",
    "Half A4 \u2013 A5 pages (higher classes)",
    "Half A4 \u2013 two copies per A4 sheet (higher classes)",
    "One paper on both sides of one A4 sheet (primary)",
    "Two papers on both sides of one A4 sheet (primary)",
    "Several copies on one A4 sheet (primary)",
  ],
  PLK = ["std", "col2", "a5", "a5x2", "fb", "two", "nup"],
  PRN2 = { k: "Question paper without answers", l: PLN[0], n: "3", p2: "" },
  MD = null;
function md() {
  return MD || (MD = new jspdf.jsPDF());
}
function fmtd(d) {
  if (!d) return "";
  var a = d.split("-"),
    w = "";
  try {
    w = new Date(d + "T00:00:00").toLocaleDateString("en-GB", {
      weekday: "long",
    });
  } catch (e) {}
  return a[2] + "-" + a[1] + "-" + a[0] + (w ? " (" + w + ")" : "");
}
function todayd() {
  var a = new Date().toISOString().slice(0, 10).split("-");
  return a[2] + "-" + a[1] + "-" + a[0];
}
function chl(p) {
  var m = {};
  p.secs.forEach((sc) =>
    qqs(sc).forEach((z) => {
      m[z.s] = m[z.s] || [];
      if (m[z.s].indexOf(z.ch) < 0) m[z.s].push(z.ch);
    }),
  );
  var k = Object.keys(m);
  return k.length == 1
    ? m[k[0]].join(", ")
    : k.map((s) => s + ": " + m[s].join(", ")).join("; ");
}
function phead(p, key) {
  var P = S.pf,
    ch = chl(p);
  return {
    sn: (P.school || P.name).toUpperCase(),
    ad: P.saddr || P.addr || "",
    ti:
      (p.tt || p.ti || p.title).toUpperCase() +
      (key ? " \u2013 WITH ANSWERS" : ""),
    l1:
      "Subject: " +
      (p.sl || p.s) +
      "  |  Class: " +
      p.c +
      "  |  Section: " +
      p.sec,
    l2:
      "Date of Examination: " +
      (p.dt ? fmtd(p.dt) : "__________") +
      "  |  Maximum Marks: " +
      (p.mm || p.tm) +
      "  |  Time Duration: " +
      dur(p.dur),
    l3:
      "Examination: " +
      (p.ety || p.ti || "") +
      (ch ? "  |  Chapter(s): " + ch : ""),
    pd: "Printed on: " + todayd(),
  };
}
function lay(p, key, W, f) {
  var C = W < 125,
    M = md(),
    H = phead(p, key),
    A2 = (s) => String(s).replace(/[\u2013\u2022]/g, "-"),
    lh = (z) => z * f * 0.47,
    bk = () => ({ h: 0, c: [] }),
    tx = (b, t, x, z, o) => {
      o = o || {};
      M.setFont(undefined, o.b ? "bold" : o.i ? "italic" : "normal");
      M.setFontSize(z * f);
      M.splitTextToSize(A2(t), o.w || W - x).forEach((l) => {
        b.c.push({
          t: l,
          x: o.a == "c" ? W / 2 : o.a == "r" ? W : x,
          y: b.h + lh(z),
          z: z * f,
          b: o.b,
          i: o.i,
          a: o.a,
        });
        b.h += lh(z);
      });
    },
    hd = [],
    b = bk();
  if (S.pf.logo)
    b.c.push({
      img: S.pf.logo,
      x: 0,
      y: 0,
      w: (C ? 10 : 17) * f,
      h: (C ? 10 : 17) * f,
    });
  tx(b, H.sn, 0, C ? 12 : 17, { a: "c", b: 1 });
  tx(b, H.ad, 0, C ? 7.5 : 9, { a: "c", i: 1 });
  b.h = Math.max(b.h, (C ? 10 : 17) * f) + 1.5 * f;
  b.c.push({ ln: 1, x1: 0, y1: b.h, x2: W, y2: b.h });
  b.h += 3 * f;
  tx(b, H.ti, 0, C ? 10 : 13, { a: "c", b: 1 });
  tx(b, H.l1, 0, C ? 7.5 : 9.5, { a: "c" });
  tx(b, H.l2, 0, C ? 7.5 : 9.5, { a: "c" });
  tx(b, H.l3, 0, C ? 7 : 9, { a: "c" });
  tx(b, H.pd, 0, C ? 6.5 : 8, { a: "r" });
  b.h += 1 * f;
  b.c.push({ ln: 1, x1: 0, y1: b.h, x2: W, y2: b.h });
  b.h += 3 * f;
  hd.push(b);
  if (p.ins && !key) {
    b = bk();
    tx(b, "General Instructions:", 0, 10, { b: 1 });
    p.ins.split("\n").forEach((l) => tx(b, l, 4 * f, 9));
    b.h += 2 * f;
    hd.push(b);
  }
  var B = [];
  pmodel(p, key).forEach((m) => {
    b = bk();
    if (m.k == "sub") {
      b.h += 2 * f;
      tx(b, m.t, 0, 12, { a: "c", b: 1 });
      b.h += 1 * f;
      b.kn = 1;
    } else if (m.k == "sec") {
      b.h += 2 * f;
      tx(b, m.t + "   (" + m.r + ")", 0, 11, { b: 1 });
      b.h += 1 * f;
      b.kn = 1;
    } else {
      var y0 = b.h;
      tx(b, m.n + ". " + m.t, 0, 10, { w: W - 14 * f });
      b.c.push({ t: "[" + m.m + "]", x: W, y: y0 + lh(10), z: 10 * f, a: "r" });
      var oo = m.o;
      if (C && oo.length && oo[0].indexOf("A)") == 0) {
        oo = [];
        for (var j = 0; j < m.o.length; j += 2)
          oo.push(m.o[j] + (m.o[j + 1] ? "      " + m.o[j + 1] : ""));
      }
      oo.forEach((o) => tx(b, o, 7 * f, 10));
      m.a.forEach((a) => tx(b, a, 7 * f, 9, { b: 1 }));
      for (var i = 0; i < m.sp; i++) {
        b.h += (C ? 5 : 7) * f;
        b.c.push({ ln: 1, x1: 7 * f, y1: b.h, x2: W, y2: b.h, g: 170 });
      }
      b.h += 2.5 * f;
    }
    B.push(b);
  });
  return { h: hd, b: B };
}
function pflow(L, cap) {
  var C = [[]],
    y = 0,
    k = 0,
    cp = (i) => (typeof cap == "function" ? cap(i) : cap);
  L.forEach((b, i) => {
    var nx = L[i + 1],
      need = b.h + (b.kn && nx ? nx.h : 0);
    if (y > 0 && y + need > cp(k)) {
      C.push([]);
      k++;
      y = 0;
    }
    C[k].push({ b: b, y: y });
    y += b.h;
  });
  return C;
}
function drawC(D, items, x0, y0) {
  items.forEach((it) =>
    it.b.c.forEach((c) => {
      var oy = y0 + it.y;
      if (c.ln) {
        D.setDrawColor(c.g || 0);
        D.line(x0 + c.x1, oy + c.y1, x0 + c.x2, oy + c.y2);
      } else if (c.img) {
        try {
          D.addImage(c.img, "PNG", x0 + c.x, oy + c.y, c.w, c.h);
        } catch (e) {}
      } else {
        D.setFont(undefined, c.b ? "bold" : c.i ? "italic" : "normal");
        D.setFontSize(c.z);
        D.text(c.t, x0 + c.x, oy + c.y, {
          align: c.a == "c" ? "center" : c.a == "r" ? "right" : "left",
        });
      }
    }),
  );
  D.setDrawColor(0);
}
function foot(D, cx, y, t) {
  D.setFont(undefined, "normal");
  D.setFontSize(7);
  D.text(String(t).replace(/[\u2013\u2022]/g, "-"), cx, y, { align: "center" });
}
function fit(p, key, W, capH, maxN, f0, fm) {
  for (
    var f = f0 || 1;
    f >= (fm || 0.4);
    f = Math.round((f - 0.05) * 100) / 100
  ) {
    var L = lay(p, key, W, f),
      A = L.h.concat(L.b);
    if (A.some((b) => b.h > capH)) continue;
    var C = pflow(A, capH);
    if (C.length <= maxN) return { f: f, C: C };
  }
  return null;
}
function prn(p, key, mode, o) {
  o = o || {};
  var nm =
      "question-paper-" +
      (key ? "with-answers-" : "") +
      mode +
      "-" +
      p.id +
      ".pdf",
    pd = "Printed on " + todayd(),
    sn = S.pf.school || S.pf.name,
    D,
    msg = "",
    fail = (m) => {
      note = m;
      go();
    },
    dash = (a) => {
      try {
        D.setLineDashPattern(a, 0);
      } catch (e) {}
    };
  if (mode == "std") {
    D = new jspdf.jsPDF({ format: "a4" });
    var L = lay(p, key, 180, 1),
      C = pflow(L.h.concat(L.b), 267);
    C.forEach((it, i) => {
      if (i) D.addPage();
      drawC(D, it, 15, 15);
      foot(
        D,
        105,
        291,
        sn + "  |  Page " + (i + 1) + " of " + C.length + "  |  " + pd,
      );
    });
  } else if (mode == "col2") {
    D = new jspdf.jsPDF({ format: "a4" });
    var Lh = lay(p, key, 180, 1).h,
      Lb = lay(p, key, 87, 0.95).b,
      hh = Lh.reduce((t, b) => t + b.h, 0),
      C = pflow(Lb, (k) => (k < 2 ? 267 - hh : 267)),
      n = Math.ceil(C.length / 2);
    for (var s = 0; s < n; s++) {
      if (s) D.addPage();
      var yy = 15,
        top = 15;
      if (s == 0) {
        Lh.forEach((b) => {
          drawC(D, [{ b: b, y: yy - 15 }], 15, 15);
          yy += b.h;
        });
        top = 15 + hh;
      }
      if (C[2 * s]) drawC(D, C[2 * s], 15, top);
      if (C[2 * s + 1]) drawC(D, C[2 * s + 1], 108, top);
      D.setDrawColor(190);
      D.line(105, top, 105, 282);
      D.setDrawColor(0);
      foot(
        D,
        105,
        291,
        sn + "  |  Page " + (s + 1) + " of " + n + "  |  " + pd,
      );
    }
  } else if (mode == "a5" || mode == "a5x2") {
    var L = lay(p, key, 128, 0.9),
      C = pflow(L.h.concat(L.b), 186);
    D = new jspdf.jsPDF(
      mode == "a5"
        ? { format: "a5" }
        : { orientation: "landscape", format: "a4" },
    );
    C.forEach((it, i) => {
      if (i) D.addPage();
      if (mode == "a5") {
        drawC(D, it, 10, 10);
        foot(
          D,
          74,
          205,
          sn + "  |  Page " + (i + 1) + " of " + C.length + "  |  " + pd,
        );
      } else {
        [0, 148.5].forEach((dx) => {
          drawC(D, it, dx + 10, 10);
          foot(
            D,
            dx + 74,
            205,
            sn + "  |  Page " + (i + 1) + " of " + C.length + "  |  " + pd,
          );
        });
        dash([2, 2]);
        D.setDrawColor(130);
        D.line(148.5, 4, 148.5, 206);
        dash([]);
        D.setDrawColor(0);
      }
    });
  } else if (mode == "fb") {
    var r = fit(p, key, 180, 267, 2, 1, 0.55);
    if (!r)
      return fail(
        "This paper is too long to fit on the front and back of one A4 sheet. Reduce the number of questions or choose another format.",
      );
    D = new jspdf.jsPDF({ format: "a4" });
    r.C.forEach((it, i) => {
      if (i) D.addPage();
      drawC(D, it, 15, 15);
      foot(
        D,
        105,
        291,
        sn + "  |  " + (i ? "Back" : "Front") + " side  |  " + pd,
      );
    });
    msg =
      " Fitted on " +
      r.C.length +
      " side(s) at " +
      Math.round(r.f * 100) +
      "% size.";
  } else if (mode == "two") {
    var p2 = o.p2 || p,
      r1 = fit(p, key, 180, 267, 1, 1, 0.55),
      r2 = fit(p2, key, 180, 267, 1, 1, 0.55);
    if (!r1 || !r2)
      return fail(
        "One of the papers is too long to fit on a single side of A4. Reduce its questions or choose another format.",
      );
    D = new jspdf.jsPDF({ format: "a4" });
    drawC(D, r1.C[0], 15, 15);
    foot(D, 105, 291, sn + "  |  Front: " + p.id + "  |  " + pd);
    D.addPage();
    drawC(D, r2.C[0], 15, 15);
    foot(D, 105, 291, sn + "  |  Back: " + p2.id + "  |  " + pd);
    msg =
      " Front: " +
      p.id +
      " (" +
      Math.round(r1.f * 100) +
      "%), back: " +
      p2.id +
      " (" +
      Math.round(r2.f * 100) +
      "%).";
  } else {
    var n = o.n || 3,
      g = { 3: [3, 1, 1], 4: [2, 2, 0], 6: [3, 2, 1], 8: [4, 2, 1] }[n] || [
        3, 1, 1,
      ],
      PW = g[2] ? 297 : 210,
      PH = g[2] ? 210 : 297,
      cw = (PW - 10) / g[0],
      ch = (PH - 10) / g[1],
      r = fit(p, key, cw - 8, ch - 10, 1, 0.8, 0.6);
    if (!r)
      return fail(
        "The paper is too long to print " +
          n +
          " copies on one A4 sheet. The text would be too small to read. Choose fewer copies per sheet or reduce the questions.",
      );
    D = new jspdf.jsPDF({
      orientation: g[2] ? "landscape" : "portrait",
      format: "a4",
    });
    for (var i = 0; i < g[0] * g[1]; i++) {
      var cx = 5 + (i % g[0]) * cw,
        cy = 5 + Math.floor(i / g[0]) * ch;
      drawC(D, r.C[0], cx + 4, cy + 4);
    }
    dash([2, 2]);
    D.setDrawColor(130);
    for (var c = 1; c < g[0]; c++) D.line(5 + c * cw, 5, 5 + c * cw, PH - 5);
    for (var q = 1; q < g[1]; q++) D.line(5, 5 + q * ch, PW - 5, 5 + q * ch);
    dash([]);
    D.setDrawColor(0);
    msg =
      " " +
      n +
      " copies on one A4 sheet at " +
      Math.round(r.f * 100) +
      "% size.";
  }
  dl(nm, D);
  note =
    "PDF created: " + (key ? "with answers" : "without answers") + "." + msg;
  go();
}
