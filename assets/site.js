// =========================================================================
// FOLKPATHS — shared site script
//   - Language toggle (TH / EN) reads/writes data-th & data-en attributes
//   - Tweaks panel (color theme, hero variant, language)
//   - Bokun fake widget interactions
// =========================================================================

(function () {
  // ---- LANGUAGE ----
  const LANG_KEY = "fp.lang";
  function applyLang(lang) {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-th][data-en]").forEach(el => {
      el.textContent = el.getAttribute("data-" + lang) || el.textContent;
    });
    // toggle .lang buttons aria-pressed
    document.querySelectorAll(".lang button").forEach(btn => {
      btn.setAttribute("aria-pressed", btn.dataset.lang === lang);
    });
    localStorage.setItem(LANG_KEY, lang);
  }
  window.setLang = function (lang) { applyLang(lang); };

  // initial
  const startLang = localStorage.getItem(LANG_KEY) || "en";
  document.addEventListener("DOMContentLoaded", () => applyLang(startLang));

  // ---- BOKUN fake widget ----
  document.addEventListener("DOMContentLoaded", () => {
    const guests = document.querySelector(".bokun__guests");
    if (guests) {
      const span = guests.querySelector("span[data-count]");
      const pricePer = parseFloat(document.querySelector(".bokun")?.dataset.price || "0");
      const totalEl = document.querySelector(".bokun__total strong");
      const update = () => {
        const n = parseInt(span.dataset.count, 10);
        const total = pricePer * n;
        if (totalEl) totalEl.textContent = "฿" + total.toLocaleString();
      };
      guests.querySelectorAll("button").forEach(btn => {
        btn.addEventListener("click", e => {
          e.preventDefault();
          let n = parseInt(span.dataset.count, 10);
          if (btn.dataset.op === "-") n = Math.max(1, n - 1);
          else n = Math.min(12, n + 1);
          span.dataset.count = n;
          span.querySelector("[data-n]").textContent = n;
          update();
        });
      });
      update();
    }
  });

  // ---- image fallback: if Unsplash 404s, swap to picsum with alt as seed ----
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("img").forEach(img => {
      img.addEventListener("error", () => {
        if (img.dataset.fallbackApplied) return;
        img.dataset.fallbackApplied = "1";
        const seed = encodeURIComponent((img.alt || "folkpaths") + "-" + Math.floor(Math.random() * 99));
        img.src = `https://picsum.photos/seed/${seed}/800/1000`;
      });
    });
  });

  // ---- inject illustrations ----
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-icon]").forEach(el => {
      const n = el.dataset.icon;
      if (window.FP_ICONS && window.FP_ICONS[n]) el.innerHTML = window.FP_ICONS[n];
    });
    document.querySelectorAll("[data-decor]").forEach(el => {
      const n = el.dataset.decor;
      if (window.FP_DECOR && window.FP_DECOR[n]) el.innerHTML = window.FP_DECOR[n];
    });
  });

  // ---- Tweaks panel ----
  const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
    "theme": "cream",
    "language": "en",
    "heroVariant": "split"
  }/*EDITMODE-END*/;

  let tweaks = { ...TWEAK_DEFAULTS };
  try {
    const saved = localStorage.getItem("fp.tweaks");
    if (saved) tweaks = { ...tweaks, ...JSON.parse(saved) };
  } catch (e) {}

  function applyTweaks(t) {
    document.body.setAttribute("data-theme", t.theme);
    document.body.setAttribute("data-hero", t.heroVariant);
    applyLang(t.language);
  }
  applyTweaks(tweaks);

  function setTweak(key, value) {
    tweaks[key] = value;
    applyTweaks(tweaks);
    localStorage.setItem("fp.tweaks", JSON.stringify(tweaks));
    try {
      window.parent.postMessage({ type: "__edit_mode_set_keys", edits: { [key]: value } }, "*");
    } catch (e) {}
    renderTweaks();
  }

  function renderTweaks() {
    const panel = document.getElementById("fp-tweaks");
    if (!panel) return;
    panel.querySelectorAll("[data-tweak]").forEach(btn => {
      const [k, v] = btn.dataset.tweak.split("=");
      btn.setAttribute("aria-pressed", String(tweaks[k]) === v);
    });
  }

  function buildTweaksPanel() {
    const panel = document.createElement("aside");
    panel.id = "fp-tweaks";
    panel.style.cssText = `
      position: fixed; right: 24px; bottom: 24px; width: 280px;
      background: #1F2330; color: #FFF6E5;
      border-radius: 18px; padding: 18px 18px 20px;
      box-shadow: 0 24px 48px -16px rgba(0,0,0,0.4);
      font-family: 'IBM Plex Sans', sans-serif; font-size: 13px;
      z-index: 999;
      display: none;
    `;
    panel.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <strong style="font-family:'Bowlby One', sans-serif;font-size:18px;letter-spacing:0.04em;">TWEAKS</strong>
        <button id="fp-tweaks-close" style="background:none;border:none;color:#FFF6E5;font-size:22px;cursor:pointer;line-height:1;padding:0;">×</button>
      </div>
      <div class="t-section">
        <div class="t-label">Language</div>
        <div class="t-row">
          <button data-tweak="language=en">EN</button>
          <button data-tweak="language=th">TH</button>
        </div>
      </div>
      <div class="t-section">
        <div class="t-label">Color theme</div>
        <div class="t-row">
          <button data-tweak="theme=cream">Cream</button>
          <button data-tweak="theme=green">Sage</button>
          <button data-tweak="theme=dark">Night</button>
        </div>
      </div>
      <div class="t-section">
        <div class="t-label">Hero layout</div>
        <div class="t-row">
          <button data-tweak="heroVariant=split">Split</button>
          <button data-tweak="heroVariant=type">Type</button>
          <button data-tweak="heroVariant=collage">Collage</button>
        </div>
      </div>
      <style>
        #fp-tweaks .t-section { margin-bottom: 12px; }
        #fp-tweaks .t-label { font-size: 10px; letter-spacing: 0.18em; text-transform: uppercase; opacity: 0.6; margin-bottom: 6px; font-weight: 600; }
        #fp-tweaks .t-row { display: flex; gap: 6px; }
        #fp-tweaks .t-row button {
          flex: 1; padding: 7px 6px; border-radius: 8px;
          border: 1px solid rgba(255,246,229,0.2);
          background: rgba(255,246,229,0.05); color: #FFF6E5;
          cursor: pointer; font: inherit; font-size: 12px;
        }
        #fp-tweaks .t-row button[aria-pressed="true"] {
          background: #F2B824; color: #1F2330; border-color: #F2B824; font-weight: 700;
        }
      </style>
    `;
    document.body.appendChild(panel);
    panel.querySelectorAll("[data-tweak]").forEach(btn => {
      btn.addEventListener("click", () => {
        const [k, v] = btn.dataset.tweak.split("=");
        setTweak(k, v);
      });
    });
    document.getElementById("fp-tweaks-close").addEventListener("click", () => {
      panel.style.display = "none";
      try { window.parent.postMessage({ type: "__edit_mode_dismissed" }, "*"); } catch(e){}
    });
    renderTweaks();
    return panel;
  }

  document.addEventListener("DOMContentLoaded", () => {
    const panel = buildTweaksPanel();
    window.addEventListener("message", e => {
      if (!e.data || !e.data.type) return;
      if (e.data.type === "__activate_edit_mode") panel.style.display = "block";
      if (e.data.type === "__deactivate_edit_mode") panel.style.display = "none";
    });
    try { window.parent.postMessage({ type: "__edit_mode_available" }, "*"); } catch(e){}
  });
})();
