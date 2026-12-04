/**
 * SMART MERCH — connects the EXISTING order form (js/form.js) to the backend.
 * Does not modify any frontend file. It listens in the capture phase: if the form is
 * valid, it sends the lead to /api/leads and replaces the demo timer in form.js;
 * if invalid, it does nothing and form.js shows its own validation errors.
 */
(function () {
  'use strict';
  var form = document.getElementById('orderForm');
  if (!form) return;

  var PHONE = /^\+380 \(\d{2}\) \d{3}-\d{2}-\d{2}$/;
  var TG = /^@[A-Za-z][A-Za-z0-9_]{3,31}$/;
  var $ = function (id) { return document.getElementById(id); };

  function isValid() {
    var contact = $('orderContact').value.trim();
    return $('orderName').value.trim().length >= 2 &&
      !!$('orderNiche').value &&
      (PHONE.test(contact) || TG.test(contact));
  }

  document.addEventListener('submit', function (event) {
    if (event.target !== form || !isValid()) return;
    event.preventDefault();
    event.stopImmediatePropagation(); // skip the demo setTimeout in form.js

    var btn = $('orderSubmitBtn');
    var pill = $('orderContextPill');
    var pillText = $('orderContextText');
    var params = new URLSearchParams(window.location.search);
    var original = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Надсилаємо...';

    fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: $('orderName').value.trim(),
        niche: $('orderNiche').value,
        contact: $('orderContact').value.trim(),
        engraving: !!(form.elements.engraving && form.elements.engraving.checked),
        product: pill && !pill.hidden && pillText ? pillText.textContent.replace(/^Обрано:\s*/, '') : null,
        utm_source: params.get('utm_source'),
        utm_medium: params.get('utm_medium'),
        utm_campaign: params.get('utm_campaign'),
        referrer: document.referrer || null,
        website: form.elements.website ? form.elements.website.value : ''
      })
    })
      .then(function (res) {
        if (!res.ok) throw new Error(res.status === 429 ? 'rate' : 'fail');
        form.hidden = true;
        var ok = $('orderSuccess');
        if (ok) ok.hidden = false;
      })
      .catch(function (err) {
        var field = $('orderContact').closest('.form-field');
        var msg = field && field.querySelector('.form-error');
        if (field) field.classList.add('has-error');
        if (msg) msg.textContent = err.message === 'rate'
          ? 'Забагато спроб. Спробуйте за кілька хвилин.'
          : 'Не вдалося надіслати. Спробуйте ще раз або напишіть у Telegram.';
      })
      .then(function () { btn.disabled = false; btn.textContent = original; });
  }, true);
})();
