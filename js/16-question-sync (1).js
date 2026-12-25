/* Question Bank <-> Supabase. Load after 15-cloud.js. Deletions are not synced. */
function qbMsg(t) {
  note = t;
  go();
}

async function qbUpload() {
  var L = S.qb.filter(function (q) { return can(q.c, q.s); });
  if (!L.length) return qbMsg("There are no questions to upload.");
  L.forEach(function (q) { q.u = q.u || crypto.randomUUID(); });
  save();
  for (var i = 0; i < L.length; i += 200) {
    var part = L.slice(i, i + 200);
    var r = await SB.from("questions").upsert(part.map(function (q) {
      return {
        uid: q.u,
        class: q.c,
        subject: q.s,
        chapter: q.ch || null,
        question_type: q.ty == "Multiple Choice" ? "mcq" : "written",
        question: q.q,
        options: q.o ? String(q.o).split("|").map(function (x) { return x.trim(); }) : null,
        marks: q.m || 1,
        data: { id: q.id, tp: q.tp, ty: q.ty, l: q.l, o: q.o }
      };
    }), { onConflict: "uid" }).select("id,uid");
    if (r.error) return qbMsg("Upload failed: " + esc(r.error.message));
    var ids = {};
    r.data.forEach(function (x) { ids[x.uid] = x.id; });
    var k = await SB.from("answer_keys").upsert(part.map(function (q) {
      return { question_id: ids[q.u], correct_answer: q.a || "", explanation: q.x || "" };
    }), { onConflict: "question_id" });
    if (k.error) return qbMsg("Answer upload failed: " + esc(k.error.message));
  }
  qbMsg("Uploaded " + L.length + " question(s) to the server.");
}

async function qbDownload() {
  var all = [];
  for (var from = 0; ; from += 500) {
    var r = await SB.from("questions").select("*, answer_keys(*)")
      .not("uid", "is", null).order("id").range(from, from + 499);
    if (r.error) return qbMsg("Download failed: " + esc(r.error.message));
    all = all.concat(r.data);
    if (r.data.length < 500) break;
  }
  var n = 0;
  all.forEach(function (x) {
    if (!can(x.class, x.subject)) return;
    var k = [].concat(x.answer_keys || [])[0] || {}, d = x.data || {};
    var old = S.qb.filter(function (q) { return q.u == x.uid; })[0];
    var id = old ? old.id : d.id;
    if (!old && (!id || S.qb.some(function (q) { return q.id == id; })))
      do { id = "Q" + String(++S.qn).padStart(4, "0"); }
      while (S.qb.some(function (q) { return q.id == id; }));
    S.qn = Math.max(S.qn, parseInt(String(id).slice(1), 10) || 0);
    var o = {
      id: id, u: x.uid, c: x.class, s: x.subject, ch: x.chapter || "",
      tp: d.tp || "", ty: d.ty, l: d.l, q: x.question, o: d.o || "",
      a: k.correct_answer || "", x: k.explanation || "", m: Number(x.marks)
    };
    if (old) Object.assign(old, o);
    else S.qb.push(o);
    addcur(o.c, o.s, o.ch, o.tp);
    n++;
  });
  save();
  qbMsg("Downloaded " + n + " question(s) from the server.");
}

var oldGo = go;
go = function () {
  oldGo();
  if (!ME || ME.role == "student" || V != "mqb") return;
  var d = document.createElement("div");
  d.className = "card";
  d.innerHTML = '<b>Server</b><p><button id="qb_up">Upload to server</button> ' +
    '<button id="qb_down">Download from server</button></p>';
  $("m").prepend(d);
  $("qb_up").onclick = qbUpload;
  $("qb_down").onclick = qbDownload;
};
