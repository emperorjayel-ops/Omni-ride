/* Omni Rides — free account gate (static site, localStorage only).
   A free account is required: sign up or sign in on this device to open the app.
   The account is stored only in this browser's localStorage. */
(function () {
  "use strict";
  var AKEY = "omni_rides_account", SKEY = "omni_rides_session";
  function get(k) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function signedIn() { var a = get(AKEY), s = get(SKEY); return !!(a && s && s === a.email); }

  var CSS = [
    ".om-gate{position:fixed;inset:0;z-index:2147483600;overflow-y:auto;background:radial-gradient(1200px 600px at 80% -10%,rgba(245,196,81,.14),transparent 60%),radial-gradient(900px 500px at -10% 0%,rgba(55,224,200,.10),transparent 55%),#070a14;color:#eef1ff;font-family:\"Avenir Next\",\"Segoe UI\",system-ui,-apple-system,Roboto,Helvetica,Arial,sans-serif;line-height:1.5;padding:28px 16px 48px}",
    ".om-gate .om-box{max-width:460px;margin:0 auto}",
    ".om-gate .om-brandrow{display:flex;align-items:center;gap:12px;margin-bottom:22px}",
    ".om-gate .om-mark{width:44px;height:44px;border-radius:12px;background:linear-gradient(135deg,#f5c451,#a8743f);display:flex;align-items:center;justify-content:center;font-weight:800;color:#17100d;font-size:19px;flex:none}",
    ".om-gate .om-brandrow b{font-size:19px;letter-spacing:.2px;display:block}",
    ".om-gate .om-brandrow span{display:block;font-size:12.5px;color:#a7b0d0;font-weight:500}",
    ".om-gate .om-kicker{color:#f5c451;font-size:12.5px;font-weight:700;letter-spacing:2.2px;text-transform:uppercase}",
    ".om-gate h1{font-size:31px;line-height:1.15;margin:10px 0 10px}",
    ".om-gate h1 em{color:#f5c451;font-style:normal}",
    ".om-gate .om-lede{color:#a7b0d0;font-size:15.5px;margin-bottom:20px}",
    ".om-gate .om-panel{background:#0e1530;border:1px solid rgba(167,176,208,.22);border-radius:18px;padding:22px}",
    ".om-gate .om-tabs{display:flex;gap:8px;margin-bottom:18px}",
    ".om-gate .om-tab{flex:1;background:transparent;color:#eef1ff;border:1px solid rgba(167,176,208,.35);border-radius:999px;padding:11px 10px;font-size:15px;font-weight:700;cursor:pointer;min-height:48px}",
    ".om-gate .om-tab[aria-selected=\"true\"]{background:#f5c451;color:#17100d;border-color:#f5c451}",
    ".om-gate label{display:block;font-size:13.5px;font-weight:600;color:#a7b0d0;margin:14px 0 6px}",
    ".om-gate label:first-of-type{margin-top:0}",
    ".om-gate input,.om-gate select{width:100%;box-sizing:border-box;background:#0a1022;border:1px solid rgba(167,176,208,.35);border-radius:10px;color:#eef1ff;font-size:16px;padding:12px 14px;min-height:48px}",
    ".om-gate .om-go{width:100%;margin-top:20px;background:#f5c451;color:#17100d;font-weight:700;border:0;border-radius:999px;padding:13px 20px;font-size:16px;cursor:pointer;min-height:52px}",
    ".om-gate .om-err{background:rgba(255,90,90,.12);border:1px solid rgba(255,90,90,.45);color:#ffb3b3;border-radius:10px;padding:10px 14px;font-size:14px;margin-top:14px}",
    ".om-gate .om-note{color:#a7b0d0;font-size:13px;margin-top:16px}",
    ".om-gate .om-note a{color:#eef1ff}"
  ].join("\n");

  function addSignOut() {
    var links = document.querySelector(".om-topbar .om-links");
    if (!links || document.getElementById("omSignOut")) return;
    var a = document.createElement("a");
    a.href = "#"; a.id = "omSignOut"; a.textContent = "Sign Out";
    a.addEventListener("click", function (e) { e.preventDefault(); del(SKEY); location.reload(); });
    links.appendChild(a);
  }

  function showGate() {
    var style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);
    if (document.body) document.body.style.overflow = "hidden";

    var gate = document.createElement("div");
    gate.className = "om-gate";
    gate.innerHTML =
      '<div class="om-box">' +
      '<div class="om-brandrow"><div class="om-mark">OR</div><div><b>Omni Rides</b><span>Omni-Present Solutions, Inc.</span></div></div>' +
      '<div class="om-kicker">Members only</div>' +
      '<h1>The Southern Hospitality <em>of Transportation.</em></h1>' +
      '<p class="om-lede">Omni Rides is free to join. Create your free account — or sign in — to open the app.</p>' +
      '<div class="om-panel">' +
      '<div class="om-tabs" role="tablist">' +
      '<button type="button" class="om-tab" id="omTabUp" role="tab" aria-selected="true">Sign Up</button>' +
      '<button type="button" class="om-tab" id="omTabIn" role="tab" aria-selected="false">Sign In</button>' +
      '</div>' +
      '<form id="omUpForm">' +
      '<label for="omUpName">Your name</label>' +
      '<input type="text" id="omUpName" autocomplete="name" required>' +
      '<label for="omUpEmail">Email</label>' +
      '<input type="email" id="omUpEmail" autocomplete="email" required>' +
      '<label for="omUpPass">Password</label>' +
      '<input type="password" id="omUpPass" autocomplete="new-password" required>' +
      '<label for="omUpPlan">Plan</label>' +
      '<select id="omUpPlan">' +
      '<option value="Free Member">Free Member</option>' +
      '<option value="$1.99 App Access">$1.99 App Access</option>' +
      '</select>' +
      '<p class="om-err" id="omUpErr" hidden></p>' +
      '<button class="om-go" type="submit">Create my free account</button>' +
      '</form>' +
      '<form id="omInForm" hidden>' +
      '<label for="omInEmail">Email</label>' +
      '<input type="email" id="omInEmail" autocomplete="email" required>' +
      '<label for="omInPass">Password</label>' +
      '<input type="password" id="omInPass" autocomplete="current-password" required>' +
      '<p class="om-err" id="omInErr" hidden></p>' +
      '<button class="om-go" type="submit">Sign in</button>' +
      '</form>' +
      '<p class="om-note">Your account is stored only on this device, in your browser. See the <a href="../privacy.html">Privacy Policy</a>.</p>' +
      '</div></div>';
    document.body.appendChild(gate);

    var upForm = gate.querySelector("#omUpForm"), inForm = gate.querySelector("#omInForm");
    var tabUp = gate.querySelector("#omTabUp"), tabIn = gate.querySelector("#omTabIn");
    function show(which) {
      var up = which === "up";
      upForm.hidden = !up; inForm.hidden = up;
      tabUp.setAttribute("aria-selected", up ? "true" : "false");
      tabIn.setAttribute("aria-selected", up ? "false" : "true");
    }
    tabUp.addEventListener("click", function () { show("up"); });
    tabIn.addEventListener("click", function () { show("in"); });

    upForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = gate.querySelector("#omUpName").value.trim();
      var email = gate.querySelector("#omUpEmail").value.trim();
      var pass = gate.querySelector("#omUpPass").value;
      var plan = gate.querySelector("#omUpPlan").value;
      var err = gate.querySelector("#omUpErr");
      if (!name || !email || !pass) {
        err.textContent = "Fill in your name, email, and a password.";
        err.hidden = false; return;
      }
      set(AKEY, { name: name, email: email, password: pass, plan: plan, created: Date.now() });
      set(SKEY, email);
      location.reload();
    });

    inForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var email = gate.querySelector("#omInEmail").value.trim();
      var pass = gate.querySelector("#omInPass").value;
      var err = gate.querySelector("#omInErr");
      var acct = get(AKEY);
      if (!acct) {
        err.textContent = "No account on this device yet — create your free account first.";
        err.hidden = false; show("up"); return;
      }
      if (acct.email !== email || acct.password !== pass) {
        err.textContent = "That email and password do not match the account on this device.";
        err.hidden = false; return;
      }
      set(SKEY, email);
      location.reload();
    });
  }

  function init() {
    if (signedIn()) { addSignOut(); return; }
    showGate();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
