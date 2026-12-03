/*
 * log1k – Consent-gated Google Tag Manager loader (opt-in).
 * GTM is loaded ONLY after the visitor explicitly accepts. The choice is
 * stored locally in the browser and can be changed any time via the
 * "Cookie-Einstellungen" link in the footer (window.openCookieSettings()).
 */
(function () {
  var KEY = 'log1k-consent';           // 'granted' | 'denied'
  var GTM_ID = 'GTM-PRQ29STN';

  function getConsent() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function setConsent(v) {
    try { localStorage.setItem(KEY, v); } catch (e) {}
  }

  function loadGTM() {
    if (window.__gtmLoaded) return;
    window.__gtmLoaded = true;
    (function (w, d, s, l, i) {
      w[l] = w[l] || [];
      w[l].push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
      var f = d.getElementsByTagName(s)[0],
          j = d.createElement(s),
          dl = l != 'dataLayer' ? '&l=' + l : '';
      j.async = true;
      j.src = 'https://www.googletagmanager.com/gtm.js?id=' + i + dl;
      f.parentNode.insertBefore(j, f);
    })(window, document, 'script', 'dataLayer', GTM_ID);
  }

  function injectStyles() {
    if (document.getElementById('cc-style')) return;
    var css =
      '#cc-banner{position:fixed;left:16px;right:16px;bottom:16px;z-index:60;display:none}' +
      '#cc-banner.cc-show{display:block}' +
      '.cc-card{max-width:560px;margin:0 auto;background:rgba(16,16,20,0.97);' +
      '-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);' +
      'border:1px solid rgba(196,196,214,0.14);border-radius:14px;padding:18px 20px;' +
      'box-shadow:0 24px 60px -24px rgba(0,0,0,0.85);' +
      "font-family:'Inter',system-ui,sans-serif}" +
      '.cc-text{color:#c6c6d0;font-size:13.5px;line-height:1.55;margin:0 0 14px}' +
      '.cc-text a{color:#9b8ce0;text-decoration:underline}' +
      '.cc-actions{display:flex;gap:10px;justify-content:flex-end}' +
      '.cc-btn{font-size:13.5px;font-weight:600;padding:9px 18px;border-radius:9px;' +
      'cursor:pointer;border:1px solid transparent;font-family:inherit;transition:background-color .2s ease}' +
      '.cc-accept{background:#9b8ce0;color:#14101f}' +
      '.cc-accept:hover{background:#b0a4ee}' +
      '.cc-decline{background:transparent;color:#e7e7ee;border-color:rgba(196,196,214,0.22)}' +
      '.cc-decline:hover{background:rgba(255,255,255,0.05)}' +
      '@media(max-width:480px){.cc-actions{flex-direction:column-reverse}.cc-btn{width:100%}}';
    var st = document.createElement('style');
    st.id = 'cc-style';
    st.textContent = css;
    document.head.appendChild(st);
  }

  function buildBanner() {
    injectStyles();
    var wrap = document.createElement('div');
    wrap.id = 'cc-banner';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-label', 'Hinweis zu Cookies und Analyse');
    wrap.innerHTML =
      '<div class="cc-card">' +
        '<p class="cc-text">Wir nutzen den Google Tag Manager, um die Nutzung dieser Website zu ' +
        'analysieren. Dabei werden Cookies gesetzt und Daten an Google (ggf. in die USA) &uuml;bertragen ' +
        '&ndash; nur mit deiner Einwilligung. Mehr dazu in der <a href="/datenschutz">Datenschutzerkl&auml;rung</a>.</p>' +
        '<div class="cc-actions">' +
          '<button type="button" class="cc-btn cc-decline" id="cc-decline">Ablehnen</button>' +
          '<button type="button" class="cc-btn cc-accept" id="cc-accept">Akzeptieren</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(wrap);
    document.getElementById('cc-accept').addEventListener('click', function () {
      setConsent('granted'); hideBanner(); loadGTM();
    });
    document.getElementById('cc-decline').addEventListener('click', function () {
      setConsent('denied'); hideBanner();
    });
  }

  function showBanner() {
    var b = document.getElementById('cc-banner');
    if (!b) { buildBanner(); b = document.getElementById('cc-banner'); }
    requestAnimationFrame(function () { b.classList.add('cc-show'); });
  }
  function hideBanner() {
    var b = document.getElementById('cc-banner');
    if (b) b.classList.remove('cc-show');
  }

  // Footer "Cookie-Einstellungen" link reopens the choice.
  window.openCookieSettings = function () { showBanner(); };

  function init() {
    var c = getConsent();
    if (c === 'granted') loadGTM();
    else if (c === 'denied') { /* respect opt-out: load nothing */ }
    else showBanner();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
