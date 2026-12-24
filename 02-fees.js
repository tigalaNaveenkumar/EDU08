/* Fee module: structure, collection, receipts, dues, promotion */
/* ---- FEES ---- */
var F = "All";
function ta(s, i) {
  if (s.out) return 0;
  var f = S.fs[s.c];
  return f && f[i] != null ? f[i] : i < 3 ? fee(s.c) * 2 : 0;
}
function pd(s, i) {
  return (s.pay || [])
    .filter(function (p) {
      return p.t == i;
    })
    .reduce(function (t, p) {
      return t + p.a;
    }, 0);
}
function tdue(s) {
  var t = 0;
  S.T.forEach(function (_, i) {
    t += ta(s, i) - pd(s, i);
  });
  return t;
}
function ar(s) {
  return (s.arr || 0) - pd(s, -1);
}
function due(s) {
  return tdue(s) + ar(s);
}
function inr(n) {
  return "₹" + Number(n).toLocaleString("en-IN");
}
function cs(s) {
  return s.out ? "Passed out" : s.c + "-" + (s.sec || "A");
}
function tb(H, R) {
  return (
    '<div class="tw"><table><tr>' +
    H.map(function (x) {
      return "<th>" + x + "</th>";
    }).join("") +
    "</tr>" +
    R.map(function (r) {
      return (
        "<tr>" +
        r
          .map(function (c) {
            return "<td>" + esc(c) + "</td>";
          })
          .join("") +
        "</tr>"
      );
    }).join("") +
    "</table></div>"
  );
}
async function dl(f, D) {
  var u = null;
  try {
    u = await claude.use("downloads");
  } catch (e) {}
  if (u) {
    try {
      await u.save({ filename: f, data: D.output("blob") });
    } catch (e) {}
  } else D.save(f);
}
function lpdf(t, H, R, f) {
  var D = new jspdf.jsPDF({ orientation: "landscape" }),
    y = ph(D, 14);
  D.setFontSize(11);
  D.text(
    t + "  |  Year " + S.yr + "  |  " + new Date().toISOString().slice(0, 10),
    14,
    y + 2,
  );
  D.autoTable({
    startY: y + 6,
    head: [H],
    body: R,
    styles: { fontSize: 8 },
    headStyles: { fillColor: [0, 60, 103] },
  });
  dl(f, D);
}
function slip(s, p) {
  var D = new jspdf.jsPDF({ format: "a5" });
  var P = S.pf;
  if (P.logo) {
    try {
      D.addImage(P.logo, "PNG", 8, 6, 16, 16);
    } catch (e) {}
  }
  D.setFontSize(14);
  D.text(P.name, 74, 13, { align: "center" });
  D.setFontSize(8);
  D.text(P.tag || P.sub || "", 74, 18, { align: "center" });
  D.text([P.addr, P.mob].filter(Boolean).join(" | "), 74, 22, {
    align: "center",
  });
  D.setFontSize(12);
  D.text("FEE RECEIPT", 74, 29, { align: "center" });
  D.autoTable({
    startY: 33,
    theme: "grid",
    styles: { fontSize: 9 },
    body: [
      ["Receipt No.", p.rc, "Date", p.d],
      ["Student ID", s.id, "Class / Section", cs(s)],
      ["Student name", s.n, "Father name", s.p],
      ["Paid for", p.t < 0 ? "Arrears" : S.T[p.t], "Amount paid", "Rs. " + p.a],
    ],
  });
  var R = S.T.map(function (t, i) {
    return [t, ta(s, i), pd(s, i), ta(s, i) - pd(s, i)];
  });
  R.push(["Arrears (previous year)", s.arr || 0, pd(s, -1), ar(s)]);
  R.push(["TOTAL DUE", "", "", "Rs. " + due(s)]);
  D.autoTable({
    startY: D.lastAutoTable.finalY + 4,
    head: [["Term", "Fee (Rs.)", "Paid (Rs.)", "Due (Rs.)"]],
    body: R,
    styles: { fontSize: 9 },
    headStyles: { fillColor: [0, 60, 103] },
  });
  D.setFontSize(9);
  D.text("Authorised signatory", 120, D.lastAutoTable.finalY + 20);
  dl("receipt-" + p.rc + ".pdf", D);
}
function fstr() {
  var h = head(
    "Fee Structure",
    "Set the fee for each class and term (minimum 3 terms). Add more terms if needed. Amounts in ₹.",
  );
  h +=
    '<div class="card tw"><table><tr><th>Class</th>' +
    S.T.map(function (t) {
      return "<th>" + t + "</th>";
    }).join("") +
    "<th>Annual</th></tr>";
  CL.forEach(function (c) {
    var t = 0;
    h += "<tr><td>" + c + "</td>";
    S.T.forEach(function (_, i) {
      var v = ta({ c: c }, i);
      t += v;
      h +=
        '<td><input class="fs" data-c="' +
        c +
        '" data-i="' +
        i +
        '" type="number" value="' +
        v +
        '" style="width:90px"></td>';
    });
    h += "<td>" + inr(t) + "</td></tr>";
  });
  return (
    h +
    '</table></div><button id="fs_s">Save structure</button> <button class="l" id="fs_a">+ Add term</button> <button class="l" id="fs_r">Remove last term</button>'
  );
}
function coll() {
  var h = head(
    "Fee Collection & Slips",
    "Receive a term payment or arrears. A fee slip PDF is generated for each receipt.",
  );
  h +=
    '<div class="card"><div class="g"><div><label>Student</label><select id="c_s">' +
    S.stu
      .map(function (s) {
        return (
          '<option value="' +
          s.id +
          '">' +
          s.id +
          " · " +
          esc(s.n) +
          " · " +
          cs(s) +
          "</option>"
        );
      })
      .join("") +
    '</select></div><div><label>Pay for</label><select id="c_t">' +
    S.T.map(function (t, i) {
      return '<option value="' + i + '">' + t + "</option>";
    }).join("") +
    '<option value="-1">Arrears</option></select></div>' +
    fld("c_a", "Amount ₹", "number") +
    '</div><div style="margin-top:10px"><button id="c_go">Receive &amp; generate slip</button></div></div>';
  h +=
    '<div class="card"><b>Student fee status</b>' +
    tb(
      ["ID", "Name", "Father", "Class", "Arrears"].concat(
        S.T.map(function (t) {
          return t + " due";
        }),
        ["Total due"],
      ),
      S.stu.map(srow),
    ) +
    "</div>";
  h +=
    '<div class="card tw"><b>Receipts</b><table><tr><th>Receipt</th><th>Date</th><th>Student</th><th>For</th><th>Amount</th><th></th></tr>';
  S.stu.forEach(function (s) {
    (s.pay || []).forEach(function (p) {
      h +=
        "<tr><td>" +
        p.rc +
        "</td><td>" +
        p.d +
        "</td><td>" +
        s.id +
        " " +
        esc(s.n) +
        "</td><td>" +
        (p.t < 0 ? "Arrears" : S.T[p.t]) +
        "</td><td>" +
        inr(p.a) +
        '</td><td><button class="l sl" data-id="' +
        s.id +
        '" data-rc="' +
        p.rc +
        '">Slip PDF</button></td></tr>';
    });
  });
  return h + "</table></div>";
}
function srow(s) {
  return [s.id, s.n, s.p, cs(s), ar(s)].concat(
    S.T.map(function (_, i) {
      return ta(s, i) - pd(s, i);
    }),
    [due(s)],
  );
}
function drows() {
  return S.stu.filter(function (s) {
    return (F == "All" || (s.c == F && !s.out)) && due(s) > 0;
  });
}
function shd() {
  return ["ID", "Name", "Father", "Class", "Arrears"].concat(S.T, [
    "Total due",
  ]);
}
function chd() {
  return ["Class", "Students", "Arrears"].concat(S.T, ["Total due"]);
}
function crows() {
  var R = [];
  CL.concat(["Passed out"]).forEach(function (k) {
    var L = S.stu.filter(function (s) {
      return (s.out ? "Passed out" : s.c) == k;
    });
    if (!L.length) return;
    var sm = function (f) {
      return L.reduce(function (t, s) {
        return t + f(s);
      }, 0);
    };
    R.push(
      [k, L.length, sm(ar)].concat(
        S.T.map(function (_, i) {
          return sm(function (s) {
            return ta(s, i) - pd(s, i);
          });
        }),
        [sm(due)],
      ),
    );
  });
  var T = ["TOTAL"];
  for (var j = 1; j < (R[0] || [1, 1, 1, 1, 1]).length; j++)
    T.push(
      R.reduce(function (t, r) {
        return t + r[j];
      }, 0),
    );
  R.push(T);
  return R;
}
function dues() {
  var h = head(
    "Dues & Arrears",
    "Student-wise, class-wise and total school due lists. Download each as PDF.",
  );
  h +=
    '<div class="card"><b>Student-wise due list</b><div class="g" style="margin:8px 0"><div><label>Class</label><select id="d_c">' +
    opts(["All"].concat(ccl()), F) +
    "</select></div></div>" +
    tb(shd(), drows().map(srow)) +
    '<p><button id="pd_s">Download PDF</button></p></div>';
  h +=
    '<div class="card"><b>Class-wise due list</b>' +
    tb(chd(), crows()) +
    '<p><button id="pd_c">Download PDF</button></p></div>';
  var R = crows(),
    T = R[R.length - 1];
  h +=
    '<div class="card"><b>Total school due</b><div class="kp" style="margin-top:10px"><div><b>' +
    inr(T[T.length - 1]) +
    "</b>Total due (all students)</div><div><b>" +
    inr(T[2]) +
    '</b>of which arrears</div></div><button id="pd_t">Download total school due PDF</button></div>';
  return h;
}
function nyr() {
  var a = parseInt(S.yr, 10);
  return a + 1 + "-" + String(a + 2).slice(2);
}
function pro() {
  return (
    head(
      "Promote to Next Class",
      "Moves every student to the next class. Unpaid dues are carried forward as arrears and term payments reset for the new year.",
    ) +
    '<div class="card"><div class="g">' +
    fld("p_y", "New academic year", "text", nyr()) +
    '</div><p><label style="display:flex;gap:6px;font-size:14px;color:var(--tx)"><input type="checkbox" id="p_c" style="width:auto"> I confirm promotion of all ' +
    S.stu.filter(function (s) {
      return !s.out;
    }).length +
    " students from " +
    S.yr +
    '</label></p><button class="o" id="p_go">Promote all</button></div>'
  );
}
function wire2() {
  function q(i, f) {
    var e = $(i);
    if (e) e.onclick = f;
  }
  q("pf_s2", function () {
    pfsave();
    note = "Profile saved.";
    go();
  });
  q("pf_x", function () {
    pfsave();
    S.pf.logo = "";
    save();
    go();
  });
  var lf = $("pf_f");
  if (lf)
    lf.onchange = function () {
      var f = lf.files[0];
      if (!f) return;
      pfsave();
      var r = new FileReader();
      r.onload = function () {
        var im = new Image();
        im.onload = function () {
          var k = Math.min(1, 256 / Math.max(im.width, im.height)),
            c = document.createElement("canvas");
          c.width = Math.round(im.width * k);
          c.height = Math.round(im.height * k);
          c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
          S.pf.logo = c.toDataURL("image/png");
          save();
          note = "Logo updated.";
          go();
        };
        im.onerror = function () {
          note = "Could not read that image.";
          go();
        };
        im.src = r.result;
      };
      r.readAsDataURL(f);
    };
  q("fs_s", function () {
    [].forEach.call(document.querySelectorAll(".fs"), function (x) {
      var c = x.dataset.c;
      S.fs[c] = S.fs[c] || [];
      S.fs[c][+x.dataset.i] = +x.value || 0;
    });
    save();
    note = "Fee structure saved.";
    go();
  });
  q("fs_a", function () {
    S.T.push("Term " + (S.T.length + 1));
    save();
    go();
  });
  q("fs_r", function () {
    var i = S.T.length - 1;
    if (
      i < 3 ||
      S.stu.some(function (s) {
        return pd(s, i) > 0;
      })
    ) {
      note = "Minimum 3 terms, and a term with payments can\u2019t be removed.";
      return go();
    }
    S.T.pop();
    Object.keys(S.fs).forEach(function (c) {
      S.fs[c].length = S.T.length;
    });
    save();
    go();
  });
  q("c_go", function () {
    var s = S.stu.filter(function (z) {
        return z.id == gv("c_s");
      })[0],
      a = parseInt(gv("c_a"), 10),
      t = parseInt(gv("c_t"), 10);
    if (!s || !a || a <= 0) {
      note = "Choose a student and enter an amount.";
      return go();
    }
    S.rn++;
    var p = {
      rc: "FR" + String(S.rn).padStart(5, "0"),
      d: new Date().toISOString().slice(0, 10),
      t: t,
      a: a,
    };
    (s.pay = s.pay || []).push(p);
    save();
    slip(s, p);
    note = "Receipt " + p.rc + " recorded for " + esc(s.n) + ".";
    go();
  });
  [].forEach.call(document.querySelectorAll(".sl"), function (x) {
    x.onclick = function () {
      var s = S.stu.filter(function (z) {
        return z.id == x.dataset.id;
      })[0];
      slip(
        s,
        s.pay.filter(function (p) {
          return p.rc == x.dataset.rc;
        })[0],
      );
    };
  });
  var f = $("d_c");
  if (f)
    f.onchange = function () {
      F = f.value;
      go();
    };
  q("pd_s", function () {
    lpdf(
      "Student-wise Due List" + (F == "All" ? "" : " - Class " + F),
      shd(),
      drows().map(srow),
      "student-wise-dues.pdf",
    );
  });
  q("pd_c", function () {
    var R = crows();
    lpdf("Class-wise Due List", chd(), R, "class-wise-dues.pdf");
  });
  q("pd_t", function () {
    lpdf("Total School Due List", chd(), crows(), "total-school-dues.pdf");
  });
  q("p_go", function () {
    if (!$("p_c").checked) {
      note = "Tick the confirmation box first.";
      return go();
    }
    S.stu.forEach(function (s) {
      if (s.out) return;
      var d = due(s);
      (s.hist = s.hist || []).push({ yr: S.yr, c: s.c, due: d });
      s.arr = d;
      s.pay = [];
      var i = CL.indexOf(s.c);
      if (i < CL.length - 1) s.c = CL[i + 1];
      else s.out = 1;
    });
    S.yr = gv("p_y") || nyr();
    save();
    V = "fdue";
    note = "All students promoted. Unpaid dues are now shown as arrears.";
    go();
  });
}
function prof() {
  var P = S.pf;
  return (
    head(
      "Institution Profile",
      "Edit your institution details. They appear in the sidebar, on fee slips and on PDF reports.",
    ) +
    '<div class="card"><div class="g">' +
    fld("pf_n", "Institution name", "text", P.name) +
    fld("pf_s", "Sub-title / affiliated institution", "text", P.sub) +
    fld("pf_t", "Tagline", "text", P.tag) +
    fld("pf_p", "Principal / Director", "text", P.prin) +
    fld("pf_m", "Mobile number", "tel", P.mob) +
    fld("pf_e", "Email", "email", P.email) +
    fld("pf_w", "Website", "text", P.web) +
    fld("pf_u", "UDISE / registration no.", "text", P.udise) +
    fld("pf_sn", "School name on question papers", "text", P.school) +
    fld("pf_sa", "School address line on question papers", "text", P.saddr) +
    '</div><div style="margin:10px 0"><label>Address</label><textarea id="pf_a" rows="2">' +
    esc(P.addr) +
    '</textarea></div><div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><div style="width:80px;height:80px;border:1px dashed var(--bd);border-radius:8px;display:flex;align-items:center;justify-content:center;overflow:hidden">' +
    (P.logo
      ? '<img src="' + P.logo + '" style="max-width:100%;max-height:100%">'
      : "No logo") +
    '</div><div><label>Institution logo (PNG / JPG)</label><input id="pf_f" type="file" accept="image/*"><p style="margin:8px 0 0"><button class="l" id="pf_x">Remove logo</button></p></div></div><p><button id="pf_s2">Save profile</button></p></div>'
  );
}
function pfsave() {
  var P = S.pf;
  P.name = gv("pf_n") || P.name;
  P.sub = gv("pf_s");
  P.tag = gv("pf_t");
  P.prin = gv("pf_p");
  P.mob = gv("pf_m");
  P.email = gv("pf_e");
  P.web = gv("pf_w");
  P.udise = gv("pf_u");
  P.addr = gv("pf_a");
  P.school = gv("pf_sn") || P.school;
  P.saddr = gv("pf_sa") || P.saddr;
  save();
}
function ph(D, y0) {
  var P = S.pf,
    x = 14;
  if (P.logo) {
    try {
      D.addImage(P.logo, "PNG", 14, y0 - 6, 16, 16);
      x = 34;
    } catch (e) {}
  }
  D.setFontSize(14);
  D.text(P.name + (P.sub ? " - " + P.sub : ""), x, y0 + 2);
  D.setFontSize(8);
  D.text(
    [P.addr, [P.mob, P.email].filter(Boolean).join(" | ")]
      .filter(Boolean)
      .join("  |  "),
    x,
    y0 + 8,
  );
  return y0 + 14;
}
