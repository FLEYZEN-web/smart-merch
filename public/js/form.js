/**
 * SMART MERCH — Order Concept Form Validation & State Management
 */
(function () {
  'use strict';

  const form = document.getElementById('orderForm');
  const nameInput = document.getElementById('orderName');
  const nicheSelect = document.getElementById('orderNiche');
  const contactInput = document.getElementById('orderContact');
  const submitBtn = document.getElementById('orderSubmitBtn');
  const successBox = document.getElementById('orderSuccess');
  const resetBtn = document.getElementById('orderResetBtn');
  const contextPill = document.getElementById('orderContextPill');
  const contextText = document.getElementById('orderContextText');
  const contextClear = document.getElementById('orderContextClear');

  if (!form || !nameInput || !nicheSelect || !contactInput) return;

  function setFieldState(input, isValid, errorMessage) {
    const wrapper = input.closest('.form-field');
    if (!wrapper) return;
    const errorEl = wrapper.querySelector('.form-error');

    if (isValid) {
      wrapper.classList.remove('has-error');
      input.classList.remove('is-error');
      input.classList.add('is-valid');
      input.setAttribute('aria-invalid', 'false');
    } else {
      wrapper.classList.add('has-error');
      input.classList.add('is-error');
      input.classList.remove('is-valid');
      input.setAttribute('aria-invalid', 'true');
      if (errorEl && errorMessage) {
        errorEl.textContent = errorMessage;
      }
    }
  }

  function clearFieldState(input) {
    const wrapper = input.closest('.form-field');
    if (wrapper) wrapper.classList.remove('has-error');
    input.classList.remove('is-error', 'is-valid');
    input.setAttribute('aria-invalid', 'false');
  }

  function formatUkrainianPhone(raw, isDeleting) {
    let digits = raw.replace(/\D/g, '');
    if (!digits) {
      return raw.trim() === '+' ? '+' : '';
    }

    let addedPrefixDigits = 0;

    if (!isDeleting) {
      if (digits.startsWith('0')) {
        digits = '38' + digits;
        addedPrefixDigits = 2;
      } else if (digits.startsWith('80')) {
        digits = '3' + digits;
        addedPrefixDigits = 1;
      } else if (digits.length === 1 && digits !== '3' && digits !== '8') {
        digits = '380' + digits;
        addedPrefixDigits = 3;
      } else if (digits.length === 2 && digits !== '38') {
        digits = '380' + digits;
        addedPrefixDigits = 3;
      } else if (digits.length >= 3 && !digits.startsWith('380')) {
        digits = '380' + digits;
        addedPrefixDigits = 3;
      }
    }

    digits = digits.substring(0, 12);

    let out = '+' + digits.substring(0, 3);
    if (digits.length > 3) out += ' (' + digits.substring(3, 5);
    if (digits.length > 5) out += ') ' + digits.substring(5, 8);
    if (digits.length > 8) out += '-' + digits.substring(8, 10);
    if (digits.length > 10) out += '-' + digits.substring(10, 12);

    return { formatted: out, addedPrefixDigits: addedPrefixDigits };
  }

  function caretPosForDigitIndex(formatted, digitCount) {
    if (digitCount <= 0) return formatted.startsWith('+') ? 1 : 0;
    let seen = 0;
    for (let i = 0; i < formatted.length; i += 1) {
      if (/\d/.test(formatted[i])) {
        seen += 1;
        if (seen === digitCount) {
          return i + 1;
        }
      }
    }
    return formatted.length;
  }

  // Allow smooth Backspace across formatting punctuation
  contactInput.addEventListener('keydown', function (event) {
    if (event.key !== 'Backspace') return;
    const val = contactInput.value;
    if (val.trim().startsWith('@')) return;

    const start = contactInput.selectionStart;
    const end = contactInput.selectionEnd;
    if (start !== end || start <= 0) return;

    const prevChar = val[start - 1];
    if (prevChar === ')' || prevChar === '(' || prevChar === '-' || prevChar === ' ') {
      let digitIdx = start - 1;
      while (digitIdx >= 0 && !/\d/.test(val[digitIdx])) {
        digitIdx -= 1;
      }
      if (digitIdx >= 0) {
        event.preventDefault();
        const nextRaw = val.slice(0, digitIdx) + val.slice(start);
        const digitsBefore = val.slice(0, digitIdx).replace(/\D/g, '').length;
        const result = formatUkrainianPhone(nextRaw, true);
        const formatted = typeof result === 'string' ? result : result.formatted;
        contactInput.value = formatted;
        const nextPos = caretPosForDigitIndex(formatted, digitsBefore);
        contactInput.setSelectionRange(nextPos, nextPos);
        clearFieldState(contactInput);
      }
    }
  });

  // Format as UA phone only when user types digits or "+" (leave @username intact)
  contactInput.addEventListener('input', function (event) {
    const val = contactInput.value;
    if (!val.trim()) {
      clearFieldState(contactInput);
      return;
    }
    if (!val.trim().startsWith('@') && /^[+\d(\s)-]+$/.test(val)) {
      const isDeleting =
        event.inputType === 'deleteContentBackward' || event.inputType === 'deleteContentForward';
      const caret = contactInput.selectionStart || val.length;
      const digitsBeforeCaret = val.slice(0, caret).replace(/\D/g, '').length;

      const result = formatUkrainianPhone(val, isDeleting);
      if (typeof result === 'string') {
        contactInput.value = result;
      } else {
        contactInput.value = result.formatted;
        const targetDigits = digitsBeforeCaret + result.addedPrefixDigits;
        const nextPos = caretPosForDigitIndex(result.formatted, targetDigits);
        contactInput.setSelectionRange(nextPos, nextPos);
      }
    }
    clearFieldState(contactInput);
  });

  function validateName() {
    const val = nameInput.value.trim();
    if (val.length < 2) {
      setFieldState(nameInput, false, "Вкажіть ваше ім'я (мінімум 2 символи)");
      return false;
    }
    setFieldState(nameInput, true);
    return true;
  }

  function validateNiche() {
    if (!nicheSelect.value) {
      setFieldState(nicheSelect, false, 'Оберіть нішу вашого бізнесу');
      return false;
    }
    setFieldState(nicheSelect, true);
    return true;
  }

  function validateContact() {
    const val = contactInput.value.trim();
    if (!val) {
      setFieldState(contactInput, false, "Обов'язкове поле. Введіть телефон або @telegram");
      return false;
    }
    if (val.startsWith('@')) {
      const ok = /^@[a-zA-Z0-9_]{4,32}$/.test(val);
      if (!ok) {
        setFieldState(contactInput, false, 'Введіть коректний @username (від 4 символів)');
        return false;
      }
      setFieldState(contactInput, true);
      return true;
    }
    const digits = val.replace(/\D/g, '');
    if (digits.length !== 12 || !digits.startsWith('380')) {
      setFieldState(contactInput, false, 'Введіть повний номер у форматі +380 (XX) XXX-XX-XX або @username');
      return false;
    }
    setFieldState(contactInput, true);
    return true;
  }

  nameInput.addEventListener('input', function () {
    clearFieldState(nameInput);
  });
  nicheSelect.addEventListener('change', function () {
    clearFieldState(nicheSelect);
  });

  let submitTimer = null;

  function cancelPendingSubmit() {
    if (submitTimer !== null) {
      clearTimeout(submitTimer);
      submitTimer = null;
      submitBtn.disabled = false;
      submitBtn.textContent = 'Надіслати →';
    }
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    const okName = validateName();
    const okNiche = validateNiche();
    const okContact = validateContact();

    if (!okName || !okNiche || !okContact) {
      const firstInvalid = form.querySelector('.is-error');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    // Loading state -> Success banner
    cancelPendingSubmit();
    submitBtn.disabled = true;
    submitBtn.textContent = 'Надсилаємо...';

    const params = new URLSearchParams(window.location.search);
    const payload = {
      name: nameInput.value.trim(),
      niche: nicheSelect.value,
      contact: contactInput.value.trim(),
      engraving: !!(form.elements.engraving && form.elements.engraving.checked),
      product: contextPill && !contextPill.hidden && contextText
        ? contextText.textContent.replace(/^Обрано:\s*/, '')
        : null,
      utm_source: params.get('utm_source'),
      utm_medium: params.get('utm_medium'),
      utm_campaign: params.get('utm_campaign'),
      referrer: document.referrer || null,
      website: form.elements.website ? form.elements.website.value : ''
    };

    fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(function (res) {
        if (res.status === 429) throw new Error('rate');
        if (!res.ok) throw new Error('fail');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Надіслати →';
        form.hidden = true;
        if (successBox) successBox.hidden = false;
      })
      .catch(function (err) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Надіслати →';
        setFieldState(
          contactInput,
          false,
          err.message === 'rate'
            ? 'Забагато спроб. Спробуйте за кілька хвилин.'
            : 'Не вдалося надіслати. Спробуйте ще раз або напишіть у Telegram.'
        );
      });
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      cancelPendingSubmit();
      form.reset();
      clearFieldState(nameInput);
      clearFieldState(nicheSelect);
      clearFieldState(contactInput);
      if (contextPill) contextPill.hidden = true;
      if (successBox) successBox.hidden = true;
      form.hidden = false;
      nameInput.focus();
    });
  }

  // Listen for pre-fill events from Catalog cards, Product Modals, Calculator, or Quiz
  document.addEventListener('smartmerch:prefill-order', function (event) {
    const detail = event.detail || {};
    cancelPendingSubmit();
    if (form.hidden) {
      form.hidden = false;
      if (successBox) successBox.hidden = true;
    }
    if (detail.niche && nicheSelect.querySelector('option[value="' + detail.niche + '"]')) {
      nicheSelect.value = detail.niche;
      clearFieldState(nicheSelect);
    }
    if (detail.product && contextPill && contextText) {
      contextText.textContent = 'Обрано: ' + detail.product;
      contextPill.hidden = false;
    }
  });

  if (contextClear && contextPill) {
    contextClear.addEventListener('click', function () {
      contextPill.hidden = true;
    });
  }
})();
