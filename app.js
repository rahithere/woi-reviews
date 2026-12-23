(function () {
  var cfg = window.WOI_CONFIG, blocks = window.WOI_BLOCKS;
  var $ = function (id) { return document.getElementById(id); };

  // ---- fill text from config ----
  $("company").textContent = cfg.companyName;
  $("tagline").textContent = cfg.tagline || "";
  document.title = cfg.companyName + " | Share your experience";
  $("steps").innerHTML = "";
  cfg.steps.forEach(function (s) {
    var li = document.createElement("li"); li.textContent = s; $("steps").appendChild(li);
  });

  // ---- safe storage (never crashes if blocked) ----
  var KEY = "woi_seen_v1", seen = {};
  try { seen = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { seen = {}; }
  function saveSeen() {
    try {
      var keys = Object.keys(seen);
      if (keys.length > 400) { seen = {}; }
      localStorage.setItem(KEY, JSON.stringify(seen));
    } catch (e) { }
  }

  // ---- generator ----
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function fill(t) { return t.replace(/\{company\}/g, cfg.companyName); }

  function makeReview() {
    // 35% of the time: a ready short one-liner (if the list exists)
    if (blocks.oneLiners && blocks.oneLiners.length && Math.random() < 0.35) {
      return fill(pick(blocks.oneLiners));
    }
    var parts = [];
    if (Math.random() < 0.4) parts.push(pick(blocks.openings));
    parts.push(pick(blocks.experiences));
    if (Math.random() < 0.35) parts.push(pick(blocks.details));
    if (Math.random() < 0.5) parts.push(pick(blocks.closings));
    return fill(parts.join(" "));
  }

  function makeBatch(n) {
    var out = [], tries = 0, used = {};
    while (out.length < n && tries < 500) {
      tries++;
      var r = makeReview();
      // avoid repeating a whole review, or the same experience line twice in one batch
      if (seen[r] || used[r]) continue;
      out.push(r); used[r] = 1; seen[r] = 1;
    }
    while (out.length < n) out.push(makeReview()); // pool exhausted, still never empty
    saveSeen();
    return out;
  }

  // ---- UI ----
  var selected = null;

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () { legacyCopy(text); });
    }
    legacyCopy(text);
    return Promise.resolve();
  }
  function legacyCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", "");
    ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch (e) { }
    document.body.removeChild(ta);
  }

  function setHint(msg, warn) {
    var h = $("hint"); h.textContent = msg; h.className = "hint" + (warn ? " warn" : "");
  }

  function render() {
    selected = null;
    setHint("");
    var list = $("list"); list.innerHTML = "";
    makeBatch(cfg.reviewsPerPage || 5).forEach(function (text) {
      var card = document.createElement("article"); card.className = "card";
      var p = document.createElement("p"); p.textContent = text;
      var b = document.createElement("button"); b.type = "button"; b.className = "copy"; b.textContent = "Copy";
      b.addEventListener("click", function () {
        copyText(text);
        selected = text;
        document.querySelectorAll(".card").forEach(function (c) {
          c.classList.remove("picked");
          c.querySelector(".copy").textContent = "Copy";
        });
        card.classList.add("picked"); b.textContent = "Copied";
        setHint("Copied. Now tap Next and paste it.");
      });
      card.appendChild(p); card.appendChild(b); list.appendChild(card);
    });
  }

  $("refresh").addEventListener("click", render);
  $("next").addEventListener("click", function () {
    window.open(cfg.reviewLink, "_blank", "noopener");
  });

  render();
})();