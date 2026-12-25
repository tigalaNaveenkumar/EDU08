/* Supabase login for Admin and Teacher. Loaded after 14-main.js.
   Student login still uses the old method until the exam module is moved. */
var SB = supabase.createClient(
  "https://wlarocxysfniugenhigt.supabase.co",
  "sb_publishable_i56-yO5_xpgAVb9Iz4bIsg_Ak2SmCix"
);

var oldLoginUI = loginUI,
  oldDoLogin = doLogin,
  oldLogout = logout;

function setME(v) {
  ME = v;
  try {
    if (v) sessionStorage.setItem("ans360me", JSON.stringify(v));
    else sessionStorage.removeItem("ans360me");
  } catch (e) {}
}

loginUI = function () {
  oldLoginUI();
  $("lg_u").previousElementSibling.textContent =
    "Email (students: Student ID)";
  [].forEach.call($("m").querySelectorAll("p.s"), function (p) {
    if (p.textContent.indexOf("admin123") > -1) p.remove();
  });
};

doLogin = async function () {
  var r = gv("lg_r");
  if (r == "Student") return oldDoLogin();
  function fail(t) {
    $("lg_e").textContent = t;
  }
  var email = gv("lg_u").toLowerCase();
  var a = await SB.auth.signInWithPassword({
    email: email,
    password: $("lg_p").value,
  });
  if (a.error) return fail(a.error.message);
  var q = await SB.from("profiles")
    .select("role")
    .eq("id", a.data.user.id)
    .single();
  var role = q.data && q.data.role,
    me = null;
  if (r == "Admin" && role == "admin")
    me = { role: "admin", id: "admin", n: "Administrator" };
  if (r == "Teacher" && role == "teacher") {
    var t = S.tch.filter(function (x) {
      return x.u.toLowerCase() == email;
    })[0];
    if (t) me = { role: "teacher", id: t.id, n: t.n };
  }
  if (!me) {
    await SB.auth.signOut();
    return fail("This account has no " + r + " access.");
  }
  setME(me);
  initRole();
  V = defV();
  go();
};

logout = async function () {
  await SB.auth.signOut();
  oldLogout();
};

/* End any old-style Admin/Teacher login that has no Supabase session */
SB.auth.getSession().then(function (x) {
  if (ME && ME.role != "student" && !x.data.session) setME(null);
  go();
});
