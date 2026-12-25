/* Exam proctoring settings and student exam mode (full screen, tab-switch auto-submit, camera, recording) */
/* ---- EXAM SETTINGS & STUDENT EXAM MODE ---- */
var PRN = {
    fs: "Full screen",
    tab: "Auto-submit on tab switch",
    cam: "Camera on",
    rec: "Live recording",
    cp: "Copy / paste blocked",
    sh: "Shuffled questions",
  },
  A = null;
function pbadgeText(x) {
  var p = x.pr || {},
    a = Object.keys(PRN)
      .filter((k) => p[k])
      .map((k) => PRN[k]);
  return a.length
    ? "Proctoring: " + a.join(" \u00b7 ")
    : "No proctoring options selected for this exam.";
}
function prx() {
  var P = E.pr || {},
    o = [
      ["fs", "Full-screen exam (the exam must stay in full screen)"],
      [
        "tab",
        "Auto-submit if the student switches tab or opens a new tab / window",
      ],
      ["cam", "Enable camera (video) during the exam"],
      ["rec", "Record the live exam (camera + microphone)"],
      ["cp", "Block copy, paste and right-click"],
      ["sh", "Shuffle the questions for each student"],
    ];
  return (
    '<div style="margin:10px 0;padding:10px;border:1px solid var(--bd);border-radius:8px"><label style="margin-bottom:6px">Exam instructions &amp; proctoring</label>' +
    o
      .map(
        (x) =>
          '<label style="display:flex;gap:6px;font-size:13px;color:var(--tx);margin:4px 0"><input type="checkbox" class="xpr" data-k="' +
          x[0] +
          '" style="width:auto"' +
          (P[x[0]] ? " checked" : "") +
          "> " +
          x[1] +
          "</label>",
      )
      .join("") +
    '<div style="margin-top:8px"><label>Instructions shown to students before the exam</label><textarea id="x_ins" rows="2">' +
    esc(E.ins || "") +
    "</textarea></div></div>"
  );
}
function ov(h) {
  var d = $("exov");
  if (!d) {
    d = document.createElement("div");
    d.id = "exov";
    d.style.cssText =
      "position:fixed;inset:0;z-index:9999;background:var(--bg);color:var(--tx);overflow:auto;padding:20px";
    document.body.appendChild(d);
  }
  d.innerHTML = h;
  return d;
}
function ovx() {
  var d = $("exov");
  if (d) d.remove();
  d = $("exwarn");
  if (d) d.remove();
}
function startExam() {
  var X = S.ex.filter((x) => x.id == C.ex)[0],
    s = S.stu.filter((z) => z.id == C.sid)[0];
  if (!X || !s) return;
  A = {
    X: X,
    s: s,
    qs: X.qs.map((id) => S.qb.filter((q) => q.id == id)[0]).filter(Boolean),
    v: { fs: 0 },
    ov: 0,
    done: 0,
  };
  if ((X.pr || {}).sh) A.qs.sort(() => Math.random() - 0.5);
  ov(
    '<div style="max-width:640px;margin:0 auto"><h2>' +
      esc(X.name) +
      "</h2><p>Student: <b>" +
      esc(s.n) +
      "</b> (" +
      s.id +
      ") \u00b7 " +
      A.qs.length +
      " questions \u00b7 " +
      X.t +
      " marks \u00b7 " +
      X.d +
      " minutes</p>" +
      (X.ins
        ? '<div class="card"><b>Instructions</b><p>' + esc(X.ins) + "</p></div>"
        : "") +
      '<div class="card"><b>Exam rules</b><p class="s">' +
      pbadgeText(X) +
      '</p></div><div id="exmsg"></div><button class="o" id="ex_go">Start exam</button> <button class="l" id="ex_cx">Cancel</button></div>',
  );
  $("ex_cx").onclick = () => {
    ovx();
    A = null;
    if (document.fullscreenElement) document.exitFullscreen();
  };
  $("ex_go").onclick = prep;
}
async function prep() {
  var p = A.X.pr || {},
    bad = [],
    m = $("exmsg");
  if (p.fs) {
    try {
      await document.documentElement.requestFullscreen();
    } catch (e) {
      bad.push("full screen");
    }
  }
  if (p.cam || p.rec) {
    try {
      A.st = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: !!p.rec,
      });
    } catch (e) {
      bad.push("camera" + (p.rec ? " / microphone" : ""));
    }
  }
  if (bad.length) {
    m.innerHTML =
      '<div class="msg" style="background:#b4231822;border-color:var(--bad)">This device or viewer could not enable: <b>' +
      bad.join(", ") +
      '</b>. Allow the permissions and try again, or open the website in your own browser. A teacher can start anyway.</div><p><button class="l" id="ex_ov">Start anyway (teacher override)</button></p>';
    $("ex_ov").onclick = () => {
      A.ov = 1;
      begin();
    };
    return;
  }
  begin();
}
function begin() {
  var X = A.X,
    p = X.pr || {};
  A.end = Date.now() + X.d * 60000;
  A.t0 = Date.now();
  var rl = (n, v) =>
    '<label style="display:flex;gap:6px;font-size:14px;color:var(--tx);margin:4px 0"><input type="radio" name="' +
    n +
    '" value="' +
    esc(v) +
    '" style="width:auto"> ' +
    esc(v) +
    "</label>";
  var h =
    '<div style="max-width:760px;margin:0 auto"><div style="position:sticky;top:0;background:var(--bg);padding:8px 0;display:flex;justify-content:space-between;align-items:center;gap:8px;z-index:2"><b>' +
    esc(X.name) +
    '</b><span id="ex_t" class="b w"></span>' +
    (A.st
      ? '<video id="ex_v" autoplay muted playsinline style="width:110px;border-radius:8px"></video>'
      : "") +
    "</div>";
  A.qs.forEach((z, i) => {
    h +=
      '<div class="card"><p><b>' +
      (i + 1) +
      ".</b> " +
      esc(z.q) +
      " <small>(" +
      zm(X, z) +
      " mark" +
      (zm(X, z) > 1 ? "s" : "") +
      ")</small></p>";
    if (z.ty == "Multiple Choice")
      h += z.o
        .split("|")
        .map((o) => rl("sa" + i, o.trim()))
        .join("");
    else if (z.ty == "True or False")
      h += rl("sa" + i, "True") + rl("sa" + i, "False");
    else if (z.ty == "Fill in the Blanks")
      h += '<input id="sa' + i + '" placeholder="Your answer">';
    else
      h +=
        '<textarea id="sa' +
        i +
        '" rows="' +
        (z.ty == "Long Answer" ? 6 : z.ty == "Very Long Answer" ? 9 : 3) +
        '" placeholder="' +
        (z.ty == "Match the Following"
          ? "Write pairs like Left=Right, one per line"
          : "Write your answer") +
        '"></textarea>';
    h += "</div>";
  });
  h += '<p><button class="o" id="ex_sub">Submit exam</button></p></div>';
  ov(h);
  if (A.st) {
    $("ex_v").srcObject = A.st;
    if (p.rec && window.MediaRecorder) {
      A.ch = [];
      try {
        A.mr = new MediaRecorder(A.st);
        A.mr.ondataavailable = (e) => {
          if (e.data.size) A.ch.push(e.data);
        };
        A.mr.start(5000);
      } catch (e) {}
    }
  }
  A.tm = setInterval(tick, 1000);
  tick();
  A.h = {
    vis: () => {
      if (document.hidden && p.tab) finish(1, "Switched tab or window");
    },
    blur: () => {
      if (p.tab && A && !A.done && Date.now() - A.t0 > 2500)
        finish(1, "Left the exam window");
    },
    fsc: () => {
      if (p.fs && A && !A.ov && !A.done && !document.fullscreenElement) {
        A.v.fs++;
        warnfs();
      }
    },
    blk: (e) => {
      if (p.cp) e.preventDefault();
    },
    unl: (e) => {
      e.preventDefault();
      e.returnValue = "";
    },
  };
  document.addEventListener("visibilitychange", A.h.vis);
  window.addEventListener("blur", A.h.blur);
  document.addEventListener("fullscreenchange", A.h.fsc);
  ["contextmenu", "copy", "cut", "paste"].forEach((ev) =>
    document.addEventListener(ev, A.h.blk),
  );
  window.addEventListener("beforeunload", A.h.unl);
  $("ex_sub").onclick = () => finish(0, "");
}
function tick() {
  if (!A || A.done) return;
  var s = Math.max(0, Math.round((A.end - Date.now()) / 1000)),
    e = $("ex_t");
  if (e)
    e.textContent =
      String(Math.floor(s / 60)).padStart(2, "0") +
      ":" +
      String(s % 60).padStart(2, "0");
  if (s <= 0) finish(1, "Time over");
}
function warnfs() {
  var d = document.createElement("div");
  d.id = "exwarn";
  d.style.cssText =
    "position:fixed;inset:0;z-index:10000;background:#000c;color:#fff;display:flex;align-items:center;justify-content:center;text-align:center;padding:20px";
  d.innerHTML =
    "<div><h2>You left full screen</h2><p>Exit count: " +
    A.v.fs +
    '. Return to full screen to continue the exam.</p><button class="o" id="ex_fs">Return to full screen</button></div>';
  document.body.appendChild(d);
  $("ex_fs").onclick = async () => {
    try {
      await document.documentElement.requestFullscreen();
    } catch (e) {}
    d.remove();
  };
}
async function finish(auto, why) {
  if (!A || A.done) return;
  A.done = 1;
  clearInterval(A.tm);
  var h = A.h;
  document.removeEventListener("visibilitychange", h.vis);
  window.removeEventListener("blur", h.blur);
  document.removeEventListener("fullscreenchange", h.fsc);
  ["contextmenu", "copy", "cut", "paste"].forEach((ev) =>
    document.removeEventListener(ev, h.blk),
  );
  window.removeEventListener("beforeunload", h.unl);
  var ans = {},
    a = [],
    g = 0,
    t = 0,
    pend = 0;
  A.qs.forEach((z, i) => {
    var r = document.querySelector('input[name="sa' + i + '"]:checked'),
      e = $("sa" + i),
      v = r ? r.value : e ? e.value.trim() : "",
      got = 0;
    ans[z.id] = v;
    if (man(z)) {
      if (v) pend++;
    } else
      got =
        v.toLowerCase() == String(z.a).trim().toLowerCase() ? zm(A.X, z) : 0;
    a.push({ g: got, m: zm(A.X, z), ch: z.ch, tp: z.tp, sb: z.s });
    g += got;
    t += zm(A.X, z);
  });
  var rec = "";
  if (A.mr && A.mr.state != "inactive") {
    await new Promise((res) => {
      A.mr.onstop = res;
      A.mr.stop();
    });
    if (A.ch.length) {
      rec = "recording-" + A.X.id + "-" + A.s.id + ".webm";
      svb(rec, new Blob(A.ch, { type: "video/webm" }));
    }
  }
  if (A.st) A.st.getTracks().forEach((k) => k.stop());
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
  } catch (e) {}
  S.rs = S.rs.filter((r) => !(r.ex == A.X.id && r.sid == A.s.id));
  S.rs.push({
    ex: A.X.id,
    ti: A.X.ti,
    sid: A.s.id,
    nm: A.s.n,
    c: A.X.c,
    sec: A.s.sec || "A",
    s: A.X.s,
    g: g,
    t: t,
    a: a,
    ans: ans,
    auto: auto,
    why: why,
    viol: A.v,
    rec: rec,
    pend: pend,
    ovr: A.ov,
    d: new Date().toISOString().slice(0, 10),
  });
  save();
  ovx();
  note =
    ME && ME.role == "student"
      ? "Exam submitted" +
        (auto && why ? " automatically (" + why + ")" : "") +
        ". Your result is in My Results. Written answers are marked by your teacher."
      : "Exam submitted" +
        (auto && why ? " automatically (" + why + ")" : "") +
        ": " +
        g +
        " / " +
        t +
        " on objective questions." +
        (pend
          ? " " + pend + " written answer(s) need your marking below."
          : "") +
        (rec ? " Recording saved as " + rec + "." : "");
  A = null;
  go();
}
