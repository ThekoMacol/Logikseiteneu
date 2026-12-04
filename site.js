/* ============================================================
   LOG1K — shared site behaviour (site.js)
   Mobile navigation, products dropdown, ROI calculator and the
   contact form. Every block is guarded so the file is safe to
   load on any page. No external dependencies.
   ============================================================ */
(function () {
  'use strict';

  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  /* ---------- Mobile navigation ---------- */
  function initMobileNav() {
    var toggle = document.querySelector('.nav-toggle');
    var menu = document.getElementById('mobmenu');
    if (!toggle || !menu) return;

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
      menu.setAttribute('data-open', open ? 'true' : 'false');
      document.body.classList.toggle('nav-open', open);
    }
    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    menu.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setOpen(false); toggle.focus(); }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 980) setOpen(false);
    });
  }

  /* ---------- Products dropdown (desktop) ---------- */
  function initDropdown() {
    var dd = document.querySelector('.nav-dd');
    if (!dd) return;
    var btn = dd.querySelector('.nav-dd__btn');
    function setOpen(open) {
      dd.setAttribute('data-open', open ? 'true' : 'false');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      setOpen(dd.getAttribute('data-open') !== 'true');
    });
    dd.addEventListener('mouseenter', function () { if (window.innerWidth >= 980) setOpen(true); });
    dd.addEventListener('mouseleave', function () { if (window.innerWidth >= 980) setOpen(false); });
    document.addEventListener('click', function (e) { if (!dd.contains(e.target)) setOpen(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  }

  /* ---------- ROI calculator ---------- */
  function initCalc() {
    var root = document.getElementById('roi');
    if (!root) return;

    var eurNoDec = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
    var num0 = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 });
    var num1 = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 });

    function val(id) { var el = document.getElementById(id); return el ? parseFloat(el.value) || 0 : 0; }
    function setText(id, t) { var el = document.getElementById(id); if (el) el.textContent = t; }

    function compute() {
      var emp = val('roi-emp');
      var hrs = val('roi-hrs');       // hours/week/employee (manual)
      var cost = val('roi-cost');     // €/hour
      var share = val('roi-share');   // % automatable
      var weeks = val('roi-weeks');   // effective work weeks/year
      var project = val('roi-project'); // optional one-time €
      var monthly = val('roi-monthly'); // optional €/month operating

      // live slider labels
      setText('roi-emp-v', num0.format(emp));
      setText('roi-hrs-v', num0.format(hrs) + ' h');
      setText('roi-cost-v', eurNoDec.format(cost));
      setText('roi-share-v', num0.format(share) + ' %');
      setText('roi-weeks-v', num0.format(weeks));

      var freedHours = emp * hrs * (share / 100) * weeks;   // hours/year
      var valueYear = freedHours * cost;                    // € gross value of freed time
      var workDays = freedHours / 8;                        // 8h days
      var hoursMonth = freedHours / 12;

      setText('roi-hours', num0.format(freedHours));
      setText('roi-value', eurNoDec.format(valueYear));
      setText('roi-days', num0.format(workDays));
      setText('roi-month', num0.format(hoursMonth));

      // optional amortisation (model)
      var amortEl = document.getElementById('roi-amort-wrap');
      if (amortEl) {
        var monthlyValue = valueYear / 12;
        var net = monthlyValue - monthly;
        if (project > 0 && net > 0) {
          amortEl.style.display = '';
          setText('roi-amort', num1.format(project / net));
        } else if (project > 0 && net <= 0) {
          amortEl.style.display = '';
          setText('roi-amort', '—');
        } else {
          amortEl.style.display = 'none';
        }
      }
    }

    root.addEventListener('input', compute);
    compute();
  }

  /* ---------- Contact: preselect interest from ?interest= ---------- */
  function initContactInterest() {
    var sel = document.getElementById('cf-interest');
    if (!sel) return;
    var interest = '';
    try { interest = (new URLSearchParams(location.search).get('interest') || '').toLowerCase(); } catch (e) { return; }
    if (['opendialogue', 'midas', 'solutions'].indexOf(interest) === -1) return; // only supported values
    for (var i = 0; i < sel.options.length; i++) {
      if (sel.options[i].getAttribute('data-key') === interest) { sel.selectedIndex = i; break; }
    }
  }

  /* ---------- Contact form ---------- */
  function initContactForm() {
    var form = document.getElementById('contactForm');
    if (!form) return;
    var btn = form.querySelector('[type="submit"]');
    var msg = form.querySelector('.form-msg');
    var btnText = btn ? btn.textContent : '';

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      var data = new FormData(form);
      if (data.get('website')) return; // honeypot
      if (btn) { btn.disabled = true; btn.textContent = 'Wird gesendet …'; }
      if (msg) { msg.textContent = ''; msg.className = 'form-msg'; }

      var interest = data.get('interest') || '';
      var firma = (data.get('firma') || '').toString().trim();
      var userMsg = (data.get('message') || '').toString().trim();
      var composed = (interest ? 'Interesse: ' + interest + '\n' : '') + userMsg;

      try {
        var res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: data.get('name'),
            email: data.get('email'),
            firma: firma,
            message: composed,
            website: ''
          })
        });
        if (res.ok) {
          if (msg) { msg.textContent = 'Danke – deine Nachricht ist angekommen. Wir melden uns innerhalb von 24 Stunden.'; msg.className = 'form-msg ok'; }
          form.reset();
        } else {
          var detail = '';
          try { detail = (await res.json()).error || ''; } catch (_) {}
          if (msg) { msg.textContent = detail || 'Senden fehlgeschlagen. Bitte versuch es erneut.'; msg.className = 'form-msg err'; }
        }
      } catch (_) {
        if (msg) { msg.textContent = 'Netzwerkfehler. Bitte versuch es später erneut.'; msg.className = 'form-msg err'; }
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = btnText; }
      }
    });
  }

  ready(function () {
    initMobileNav();
    initDropdown();
    initCalc();
    initContactInterest();
    initContactForm();
  });
})();
