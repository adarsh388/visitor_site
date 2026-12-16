// Visit tracker. Include on every page: <script src="/js/track.js" defer></script>
(function () {
  var ENDPOINTS = ["/api/visit", "/.netlify/functions/visit"]; // second one works on older Netlify CLI

  function showStatus(text, ok) {
    var el = document.getElementById("status");
    if (el) { el.textContent = text; el.className = ok ? "ok" : "err"; }
    console.log("[tracker] " + text);
  }

  function baseInfo() {
    return {
      page: location.href,
      ref: new URLSearchParams(location.search).get("ref"),
      referrer: document.referrer,
      device: navigator.userAgent,
      screen: screen.width + "x" + screen.height,
      lang: navigator.language
    };
  }

  // Tries /api/visit first, then the classic functions URL if that gives 404.
  function send(payload, i) {
    i = i || 0;
    return fetch(ENDPOINTS[i], {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify(payload)
    }).then(function (res) {
      if (res.status === 404 && i + 1 < ENDPOINTS.length) return send(payload, i + 1);
      return res.text().then(function (body) { return { status: res.status, body: body, url: ENDPOINTS[i] }; });
    });
  }

  function report(r) {
    if (r.status === 200) showStatus("✅ Alert sent (" + r.url + "). Check Telegram.", true);
    else if (r.status === 404) showStatus("❌ 404: function not found. Are you on http://localhost:8888 (netlify dev)?", false);
    else showStatus("❌ " + r.status + ": " + r.body, false);
  }

  function fail(e) {
    showStatus("❌ Could not reach the function: " + e.message, false);
  }

  // Expose for the test button and contact form
  window.sendVisit = function (extra) {
    var payload = baseInfo();
    for (var k in extra) payload[k] = extra[k];
    return send(payload).then(function (r) { report(r); return r; }).catch(fail);
  };

  // --- Automatic tracking on page load ---
  var skip = false;
  try {
    if (location.search.indexOf("notrack=1") !== -1) localStorage.setItem("notrack", "1");
    if (location.search.indexOf("notrack=0") !== -1) localStorage.removeItem("notrack");
    if (localStorage.getItem("notrack") === "1") {
      skip = true;
      showStatus("⏸️ Tracking is off in this browser (open the site with ?notrack=0 to turn it back on).", false);
    } else {
      var key = "tracked:" + location.pathname;
      if (sessionStorage.getItem(key)) {
        skip = true;
        showStatus("ℹ️ Already tracked in this tab. Open a new tab or incognito window for another alert.", true);
      } else {
        sessionStorage.setItem(key, "1");
      }
    }
  } catch (e) { /* storage blocked: still track */ }

  if (!skip) window.sendVisit({});

  // --- Test button (index.html) ---
  document.addEventListener("DOMContentLoaded", function () {
    var btn = document.getElementById("testBtn");
    if (btn) btn.addEventListener("click", function () { window.sendVisit({ event: "Test button" }); });

    // --- Contact form (contact.html) ---
    var form = document.getElementById("contactForm");
    if (form) form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var fd = new FormData(form);
      var out = document.getElementById("formStatus");
      out.textContent = "Sending…";
      window.sendVisit({
        event: "Contact form",
        name: fd.get("name"),
        email: fd.get("email"),
        message: fd.get("message")
      }).then(function (r) {
        if (r && r.status === 200) { out.textContent = "Thanks! Your message was sent."; out.className = "ok"; form.reset(); }
        else { out.textContent = "Sorry, something went wrong."; out.className = "err"; }
      });
    });
  });
})();
