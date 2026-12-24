/* View router and application start */
function view() {
  if (V == "tdash") return tdash();
  if (V == "sdash") return sdash();
  if (V == "sexam") return sexv();
  if (V == "usr") return usrv();
  if (V == "ntf") return ntfv();
  if (V == "dash") return dash();
  if (V == "enq") return enq();
  if (V == "app") return appf();
  if (V == "fee") return feev();
  if (V == "stu") return stu();
  if (V == "fstr") return fstr();
  if (V == "mfee") return coll();
  if (V == "fdue") return dues();
  if (V == "fpro") return pro();
  if (V == "msy") return sylv();
  if (V == "mqb") return qbv();
  if (V == "mxm") return xmv();
  if (V == "mqp") return qpv();
  if (V == "mexam") return exv();
  if (V == "mlearn") return lrv();
  if (V == "mrep") return repv();
  if (V == "mcon") return cnv();
  if (V == "mass")
    return mod(
      "Assessment",
      "FA / SA records opened for each student",
      ["FA-I", "FA-II", "SA-I"],
      function (x) {
        return ["–", "–", "–"];
      },
    );
  return prof();
}
function wire() {
  var b = $("e_go");
  if (b)
    b.onclick = function () {
      var n = gv("e_n"),
        p = gv("e_p"),
        m = gv("e_m");
      if (!n || !p || !m) {
        note = "Please fill student name, parent name and mobile.";
        return go();
      }
      S.enq.push({
        n: n,
        p: p,
        m: m,
        e: gv("e_e"),
        c: gv("e_c"),
        ps: gv("e_s"),
        src: gv("e_src"),
        st: gv("e_st"),
        r: gv("e_r"),
        d: new Date().toISOString().slice(0, 10),
      });
      save();
      note = "Enquiry saved.";
      go();
    };
  [].forEach.call(document.querySelectorAll(".est"), function (s) {
    s.onchange = function () {
      S.enq[s.dataset.i].st = s.value;
      save();
      go();
    };
  });
  [].forEach.call(document.querySelectorAll("button.o[data-i]"), function (x) {
    x.onclick = function () {
      var e = S.enq[x.dataset.i];
      e.conv = 1;
      P = { n: e.n, p: e.p, m: e.m, e: e.e, c: e.c, ps: e.ps };
      V = "app";
      note = "Enquiry converted. Complete the application.";
      go();
    };
  });
  b = $("a_go");
  if (b)
    b.onclick = function () {
      var q = [
        "a_n",
        "a_dob",
        "a_mo",
        "a_fa",
        "a_aa",
        "a_ad",
        "a_pin",
        "a_m",
        "a_mt",
      ];
      for (var i = 0; i < q.length; i++)
        if (!gv(q[i])) {
          note = "Please fill all mandatory (*) fields.";
          return go();
        }
      if (!/^\d{12}$/.test(gv("a_aa").replace(/\s/g, ""))) {
        note = "Aadhaar must be 12 digits.";
        return go();
      }
      var no = "APP" + String(S.app.length + 1).padStart(4, "0");
      var d = [].filter
        .call(document.querySelectorAll(".dc"), function (c) {
          return c.checked;
        })
        .map(function (c) {
          return c.value;
        });
      S.app.push({
        no: no,
        n: gv("a_n"),
        g: gv("a_g"),
        dob: gv("a_dob"),
        mo: gv("a_mo"),
        p: gv("a_fa"),
        aa: gv("a_aa"),
        ad: gv("a_ad"),
        pin: gv("a_pin"),
        m: gv("a_m"),
        e: gv("a_e"),
        c: gv("a_c"),
        sec: gv("a_sec"),
        ps: gv("a_ps"),
        tc: gv("a_tc"),
        docs: d,
        st: "Fee pending",
      });
      save();
      P = null;
      V = "fee";
      note =
        "Application " +
        no +
        " submitted. Collect the admission fee to confirm.";
      go();
    };
  [].forEach.call(document.querySelectorAll("button.o[data-no]"), function (x) {
    x.onclick = function () {
      var no = x.dataset.no,
        a = S.app.filter(function (z) {
          return z.no == no;
        })[0],
        amt = parseInt(gv("f_a" + no), 10);
      if (!amt || amt <= 0) {
        note = "Enter a valid amount.";
        return go();
      }
      S.n++;
      var yy = String(new Date().getFullYear()).slice(2),
        id = "ANS" + yy + "-" + String(S.n).padStart(4, "0");
      S.stu.push({
        id: id,
        sec: a.sec || "A",
        pay: [],
        arr: 0,
        adm: "ADM" + yy + String(S.n).padStart(4, "0"),
        n: a.n,
        c: a.c,
        p: a.p,
        m: a.m,
        paid: amt,
        mode: gv("f_m" + no),
        rc: "RCP" + String(S.n).padStart(4, "0"),
        d: new Date().toISOString().slice(0, 10),
      });
      a.st = "Admitted";
      save();
      V = "stu";
      note =
        "Admission confirmed. Student ID <b>" +
        id +
        "</b> created and added to Fee, Online Exams, Learning, Reports and Assessment.";
      go();
    };
  });
}
function go() {
  if (!ME) {
    loginUI();
    return;
  }
  $("nav").style.display = "";
  if (!okv(V)) V = defV();
  nav();
  $("m").innerHTML = view();
  wire();
  wire2();
  wire3();
  wire4();
  wire5();
  wire6();
  wire7();
  wire8();
  wire9();
  wire10();
  $("m").scrollTop = 0;
  note = "";
}
go();
