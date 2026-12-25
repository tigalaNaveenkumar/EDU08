/* Excel / CSV import and templates for enquiry, application and admitted students */
/* ---- EXCEL IMPORT: enquiry / application / admitted students ---- */
var IMP = {
  enq: {
    fn: "enquiry-import-template.xlsx",
    req: ["n", "p", "m", "c"],
    f: [
      ["n", "Student Name", "name|student"],
      ["p", "Parent Name", "parent|father name|guardian"],
      ["m", "Mobile", "mobile number|phone"],
      ["e", "Email", "email id"],
      ["c", "Class", "class applied for|class applied"],
      ["ps", "Previous School", "previous school name"],
      ["src", "Source", ""],
      ["st", "Status", ""],
      ["f", "Follow-up Date", "followup date|next follow-up date"],
      ["r", "Remarks", "remark|notes"],
      ["d", "Enquiry Date", "date"],
    ],
    s: [
      {
        n: "Anil Kumar",
        p: "Ramesh Kumar",
        m: "9876543210",
        e: "ramesh@example.com",
        c: "VI",
        ps: "ABC School",
        src: "Walk-in",
        st: "Positive",
        f: "2026-12-20",
        r: "Interested in transport",
        d: "2026-12-10",
      },
    ],
    nt: [
      ["Status values: " + ST.join(", ")],
      [
        "Source examples: Walk-in, Phone, Referral, Social media, Banner / Flyer, Website",
      ],
    ],
    row: (g) => {
      var c = clsn(g("c"));
      if (!c) return 'class "' + g("c") + '" not recognised';
      if (S.enq.some((e) => e.n == g("n") && e.m == g("m")))
        return "duplicate enquiry (same name and mobile)";
      S.enq.push({
        n: g("n"),
        p: g("p"),
        m: g("m"),
        e: g("e"),
        c: c,
        ps: g("ps"),
        src: g("src") || "Walk-in",
        st: nm(ST, g("st")) || "New",
        r: g("r"),
        f: dt(g("f")),
        d: dt(g("d")) || new Date().toISOString().slice(0, 10),
      });
      return "";
    },
  },
  app: {
    fn: "application-import-template.xlsx",
    req: ["n", "dob", "mo", "p", "aa", "ad", "pin", "m", "mt", "c"],
    f: [
      ["n", "Student Name", "name|student"],
      ["g", "Gender", ""],
      ["dob", "Date of Birth", "dob"],
      ["mo", "Mother Name", "mother"],
      ["p", "Father Name", "father"],
      ["gu", "Guardian Name", "guardian"],
      ["aa", "Aadhaar Number", "aadhaar|aadhar|aadhaar no"],
      ["an", "Name as per Aadhaar", ""],
      ["ad", "Address", ""],
      ["pin", "Pincode", "pin code|pin"],
      ["m", "Mobile", "mobile number|phone"],
      ["alt", "Alternate Mobile", ""],
      ["e", "Email", "email id"],
      ["mt", "Mother Tongue", ""],
      ["c", "Class", "class applied for|class applied"],
      ["sec", "Section", ""],
      ["med", "Medium", ""],
      ["soc", "Social Category", "category"],
      ["rel", "Religion", ""],
      ["bg", "Blood Group", ""],
      ["bpl", "BPL", ""],
      ["cw", "CWSN", ""],
      ["im1", "Identification Mark 1", ""],
      ["im2", "Identification Mark 2", ""],
      ["ps", "Previous School", "previous school name"],
      ["pc", "Previous Class", "class last studied"],
      ["tc", "TC Number", "transfer certificate no|tc no"],
      ["res", "Previous Result", ""],
      ["pm", "Previous Marks", "marks percent"],
      ["att", "Days Attended", ""],
      ["docs", "Documents Received", "documents"],
    ],
    s: [
      {
        n: "Sneha Reddy",
        g: "Female",
        dob: "2013-06-15",
        mo: "Lakshmi",
        p: "Venkat Reddy",
        aa: "123412341234",
        ad: "Karmanghat, Hyderabad",
        pin: "500079",
        m: "9876501234",
        mt: "Telugu",
        c: "VII",
        sec: "A",
        med: "English",
        soc: "OBC",
        rel: "Hindu",
        bg: "B+",
        bpl: "No",
        cw: "No",
        ps: "XYZ School",
        pc: "VI",
        tc: "TC1234",
        res: "Promoted",
        pm: "78",
        att: "210",
        docs: "Birth Certificate; Aadhaar Card; Transfer Certificate",
      },
    ],
    nt: [
      [
        "Aadhaar must be 12 digits. Gender: Male, Female, Other. Section: A, B, C, D. Medium: English or Telugu.",
      ],
      [
        "Documents Received: separate with semicolons, e.g. Birth Certificate; Aadhaar Card",
      ],
      [
        "Imported applications are added with status Fee pending. Complete them in Admission Fee & Confirm.",
      ],
    ],
    row: (g) => {
      var c = clsn(g("c")),
        aa = g("aa").replace(/\s/g, ""),
        dob = dt(g("dob"));
      if (!c) return 'class "' + g("c") + '" not recognised';
      if (!/^\d{12}$/.test(aa)) return "Aadhaar must be 12 digits";
      if (!dob) return "date of birth not recognised (use YYYY-MM-DD)";
      if (S.app.some((a) => a.aa == aa)) return "duplicate Aadhaar";
      S.app.push({
        no: "APP" + String(S.app.length + 1).padStart(4, "0"),
        n: g("n"),
        g: nm(["Male", "Female", "Other"], g("g")) || "Male",
        dob: dob,
        mo: g("mo"),
        p: g("p"),
        gu: g("gu"),
        aa: aa,
        an: g("an"),
        ad: g("ad"),
        pin: g("pin"),
        m: g("m"),
        alt: g("alt"),
        e: g("e"),
        mt: g("mt"),
        c: c,
        sec: nm(["A", "B", "C", "D"], g("sec")) || "A",
        med: g("med"),
        soc: g("soc"),
        rel: g("rel"),
        bg: g("bg"),
        bpl: g("bpl"),
        cw: g("cw"),
        im1: g("im1"),
        im2: g("im2"),
        ps: g("ps"),
        pc: g("pc"),
        tc: g("tc"),
        res: g("res"),
        pm: g("pm"),
        att: g("att"),
        docs: g("docs")
          .split(/[;|]/)
          .map((x) => x.trim())
          .filter(Boolean),
        st: "Fee pending",
      });
      return "";
    },
  },
  stu: {
    fn: "admitted-students-import-template.xlsx",
    req: ["n", "p", "c", "sec", "m"],
    f: [
      ["id", "Student ID", "child id"],
      ["adm", "Admission Number", "admission no"],
      ["n", "Student Name", "name|student"],
      ["p", "Father Name", "father"],
      ["mo", "Mother Name", "mother"],
      ["g", "Gender", ""],
      ["dob", "Date of Birth", "dob"],
      ["c", "Class", ""],
      ["sec", "Section", ""],
      ["m", "Mobile", "mobile number|phone"],
      ["aa", "Aadhaar Number", "aadhaar|aadhar"],
      ["ad", "Address", ""],
      ["d", "Admission Date", "date of admission"],
      ["paid", "Admission Fee Paid", "admission fee"],
      ["arr", "Previous Dues", "arrears|previous dues arrears"],
    ],
    s: [
      {
        id: "",
        adm: "",
        n: "Ravi Teja",
        p: "Srinivas",
        mo: "Padma",
        g: "Male",
        dob: "2014-03-02",
        c: "VI",
        sec: "A",
        m: "9876500000",
        aa: "432143214321",
        ad: "Karmanghat",
        d: "2026-06-12",
        paid: "6000",
        arr: "0",
      },
    ],
    nt: [
      [
        "Mandatory columns: Student Name, Father Name, Class, Section and Mobile.",
      ],
      [
        "Leave Student ID blank to generate it automatically (for example ANS26-0001). If you fill it, it must be unique.",
      ],
      [
        "Previous Dues = fee already pending from earlier years; it is shown as arrears.",
      ],
      [
        "Students imported here appear in Fee, Online Exams, Learning, Reports and Assessment.",
      ],
    ],
    row: (g) => {
      var c = clsn(g("c")),
        yy = String(new Date().getFullYear()).slice(2),
        id = g("id");
      if (!c) return 'class "' + g("c") + '" not recognised';
      var sc2 = nm(["A", "B", "C", "D"], g("sec")),
        md = g("m").replace(/\D/g, "");
      if (!sc2)
        return 'section "' + g("sec") + '" not recognised (use A, B, C or D)';
      if (md.length < 10) return "mobile number must have at least 10 digits";
      if (S.stu.some((s) => s.n == g("n") && s.p == g("p") && s.c == c))
        return "duplicate student (same name, father and class)";
      if (id) {
        if (S.stu.some((s) => s.id == id))
          return "Student ID " + id + " already exists";
      } else {
        do {
          S.n++;
          id = "ANS" + yy + "-" + String(S.n).padStart(4, "0");
        } while (S.stu.some((s) => s.id == id));
      }
      S.stu.push({
        id: id,
        sec: sc2,
        pay: [],
        arr: parseFloat(g("arr")) || 0,
        adm: g("adm") || "ADM" + id.replace(/\D/g, ""),
        n: g("n"),
        c: c,
        p: g("p"),
        mo: g("mo"),
        g: g("g"),
        dob: dt(g("dob")),
        aa: g("aa"),
        ad: g("ad"),
        m: md.slice(-10),
        paid: parseFloat(g("paid")) || 0,
        mode: "Imported",
        rc: "IMP",
        d: dt(g("d")) || new Date().toISOString().slice(0, 10),
      });
      return "";
    },
  },
};
function nz(v) {
  return String(v == null ? "" : v)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}
function dt(v) {
  v = String(v == null ? "" : v).trim();
  if (!v) return "";
  if (/^\d{4}-\d{1,2}-\d{1,2}/.test(v)) {
    var a = v.slice(0, 10).split("-");
    return a[0] + "-" + a[1].padStart(2, "0") + "-" + a[2].padStart(2, "0");
  }
  var m = /^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/.exec(v);
  if (m)
    return m[3] + "-" + m[2].padStart(2, "0") + "-" + m[1].padStart(2, "0");
  if (/^\d{5}$/.test(v))
    return new Date(Math.round((+v - 25569) * 864e5))
      .toISOString()
      .slice(0, 10);
  return "";
}
function impCard(k) {
  return (
    pvc(k) +
    '<div class="card"><b>Import from Excel</b><p class="s" style="margin:6px 0 10px">Download the Excel template, fill one row per record, then upload the .xlsx (or .csv) file. Rows with problems are skipped and the reason is shown. <b>Mandatory columns:</b> ' +
    IMP[k].f
      .filter((x) => IMP[k].req.indexOf(x[0]) > -1)
      .map((x) => x[1])
      .join(", ") +
    '.</p><button class="l imt" data-k="' +
    k +
    '">Download Excel template</button> <button class="l imc" data-k="' +
    k +
    '">Download CSV template</button> <input type="file" class="imf" data-k="' +
    k +
    '" style="width:auto;margin-top:8px"></div>'
  );
}
async function svb(f, b) {
  var u = null;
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
function tpl(k) {
  if (typeof XLSX == "undefined") {
    note =
      "The Excel library did not load. Check your internet connection and refresh.";
    return go();
  }
  var sc = IMP[k],
    wb = XLSX.utils.book_new(),
    ws = XLSX.utils.aoa_to_sheet(
      [sc.f.map((x) => x[1])].concat(
        sc.s.map((o) => sc.f.map((x) => o[x[0]] || "")),
      ),
    );
  ws["!cols"] = sc.f.map((x) => ({ wch: Math.max(14, x[1].length + 2) }));
  XLSX.utils.book_append_sheet(wb, ws, "Data");
  var ins = [
    ["Instructions"],
    [
      "Fill one row per record from row 2. Keep the header row unchanged. The sample row can be replaced or deleted.",
    ],
    [
      "Required columns: " +
        sc.f
          .filter((x) => sc.req.indexOf(x[0]) > -1)
          .map((x) => x[1])
          .join(", "),
    ],
    ["Class values: " + CL.join(", ")],
    ["Dates: YYYY-MM-DD, for example 2012-05-14"],
  ].concat(sc.nt);
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.aoa_to_sheet(ins),
    "Instructions",
  );
  svb(
    sc.fn,
    new Blob([XLSX.write(wb, { type: "array", bookType: "xlsx" })], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    }),
  );
}
function readRows(f, cb) {
  var r = new FileReader();
  if (/\.xlsx?$/i.test(f.name)) {
    if (typeof XLSX == "undefined") {
      note = "The Excel library did not load. Refresh the page and try again.";
      return go();
    }
    r.onload = function () {
      try {
        var wb = XLSX.read(new Uint8Array(r.result), { type: "array" });
        cb(
          XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], {
            header: 1,
            raw: true,
            defval: "",
          }),
        );
      } catch (e) {
        note = "Could not read that Excel file.";
        go();
      }
    };
    r.readAsArrayBuffer(f);
  } else {
    r.onload = function () {
      var tx = String(r.result),
        l0 = tx.split(/\r?\n/)[0];
      cb(pcsv(tx, l0.indexOf(",") < 0 && l0.indexOf(";") > -1 ? ";" : ","));
    };
    r.readAsText(f);
  }
}
function doImp(k, f) {
  if (PEND) {
    note = "Please save or discard the previous import first.";
    return go();
  }
  readRows(f, function (R) {
    var sc = IMP[k],
      H = (R[0] || []).map(nz),
      ix = {};
    sc.f.forEach((fd) => {
      var L = [fd[1]].concat(fd[2] ? fd[2].split("|") : []);
      for (var i = 0; i < L.length; i++) {
        var j = H.indexOf(nz(L[i]));
        if (j > -1) {
          ix[fd[0]] = j;
          break;
        }
      }
    });
    var miss = sc.req.filter((r) => ix[r] == null);
    if (miss.length) {
      note =
        "These required columns were not found: " +
        sc.f
          .filter((x) => miss.indexOf(x[0]) > -1)
          .map((x) => x[1])
          .join(", ") +
        ". Download the Excel template and keep its header row.";
      return go();
    }
    var snap = JSON.stringify({ enq: S.enq, app: S.app, stu: S.stu, n: S.n }),
      a0 = { enq: S.enq, app: S.app, stu: S.stu }[k].length,
      ok = 0,
      bad = 0,
      er = [];
    R.slice(1).forEach((w, n) => {
      if (w.join("").trim() === "") return;
      var g = (key) =>
          ix[key] == null || w[ix[key]] == null
            ? ""
            : String(w[ix[key]]).trim(),
        why = "",
        e = sc.req.filter((r) => !g(r));
      why = e.length
        ? "missing " +
          sc.f
            .filter((x) => e.indexOf(x[0]) > -1)
            .map((x) => x[1])
            .join(", ")
        : sc.row(g);
      if (why) {
        bad++;
        if (er.length < 6) er.push("Row " + (n + 2) + ": " + why);
      } else ok++;
    });
    var m = bad ? " Skipped " + bad + ". " + er.map(esc).join(" \u00b7 ") : "";
    if (!ok) {
      var o = JSON.parse(snap);
      S.enq = o.enq;
      S.app = o.app;
      S.stu = o.stu;
      S.n = o.n;
      note = "Nothing to import." + m;
      return go();
    }
    PEND = { k: k, v: V, snap: snap, a0: a0, ok: ok };
    note =
      "Read " +
      ok +
      " record(s) from the file. They are NOT saved yet \u2013 check the list below, then press Save." +
      m;
    go();
  });
}
function wire8() {
  [].forEach.call(document.querySelectorAll(".imc"), (b) => {
    b.onclick = () => {
      var sc = IMP[b.dataset.k];
      sv(
        sc.fn.replace(".xlsx", ".csv"),
        csv(
          [sc.f.map((x) => x[1])].concat(
            sc.s.map((o) => sc.f.map((x) => o[x[0]] || "")),
          ),
        ),
      );
    };
  });
  var b = $("pv_s");
  if (b)
    b.onclick = () => {
      var n = PEND.ok;
      PEND = null;
      save();
      note = "Saved " + n + " record(s).";
      go();
    };
  b = $("pv_d");
  if (b)
    b.onclick = () => {
      var o = JSON.parse(PEND.snap);
      S.enq = o.enq;
      S.app = o.app;
      S.stu = o.stu;
      S.n = o.n;
      PEND = null;
      note = "Import discarded. Nothing was saved.";
      go();
    };
  [].forEach.call(document.querySelectorAll(".imt"), (b) => {
    b.onclick = () => tpl(b.dataset.k);
  });
  [].forEach.call(document.querySelectorAll(".imf"), (i) => {
    i.onchange = () => {
      var f = i.files[0];
      if (f) doImp(i.dataset.k, f);
    };
  });
}
