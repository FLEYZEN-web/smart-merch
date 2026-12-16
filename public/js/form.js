/**
 * SMART MERCH — Order Concept Form Validation & State Management
 */
(function () {
  'use strict';

  const TG_RE = /^@[A-Za-z][A-Za-z0-9_]{3,31}$/;

  function init() {
    const form = document.getElementById('orderForm');
    const nameInput = document.getElementById('orderName');
    const nicheSelect = document.getElementById('orderNiche');
    const nicheOtherField = document.getElementById('orderNicheOtherField');
    const nicheOtherInput = document.getElementById('orderNicheOther');
    const contactInput = document.getElementById('orderContact');
    const submitBtn = document.getElementById('orderSubmitBtn');
    const apiErrorBox = document.getElementById('orderApiError');
    const apiErrorText = document.getElementById('orderApiErrorText');
    const retryBtn = document.getElementById('orderRetryBtn');
    const successBox = document.getElementById('orderSuccess');
    const resetBtn = document.getElementById('orderResetBtn');
    const contextPill = document.getElementById('orderContextPill');
    const contextText = document.getElementById('orderContextText');
    const contextClear = document.getElementById('orderContextClear');

    if (!form || !nameInput || !nicheSelect || !contactInput) return;

    const ac = new AbortController();
    const sig = { signal: ac.signal };
    let isSubmitting = false;

    function hideApiError() {
      if (apiErrorBox) apiErrorBox.hidden = true;
      if (apiErrorText) apiErrorText.textContent = '';
    }

    function showApiError(message) {
      if (apiErrorBox && apiErrorText) {
        apiErrorText.textContent = message;
        apiErrorBox.hidden = false;
      } else {
        setFieldState(contactInput, false, message);
      }
    }

    function setSubmitting(loading) {
      isSubmitting = loading;
      if (!submitBtn) return;
      submitBtn.disabled = loading;
      submitBtn.classList.toggle('btn--loading', loading);
      submitBtn.setAttribute('aria-busy', loading ? 'true' : 'false');
      submitBtn.textContent = loading ? 'Надсилаємо...' : 'Надіслати →';
      if (retryBtn) retryBtn.disabled = loading;
    }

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

    contactInput.addEventListener(
      'keydown',
      function (event) {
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
            hideApiError();
          }
        }
      },
      sig
    );

    contactInput.addEventListener(
      'input',
      function (event) {
        hideApiError();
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
      },
      sig
    );

    function validateName() {
      const val = nameInput.value.trim();
      if (val.length < 2) {
        setFieldState(nameInput, false, "Вкажіть ваше ім'я (мінімум 2 символи)");
        return false;
      }
      if (val.length > 100) {
        setFieldState(nameInput, false, "Ім'я занадто довге (максимум 100 символів)");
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

    // "Інше" reveals a short free-text field; other niches hide and clear it.
    function syncNicheOther(focus) {
      if (!nicheOtherField || !nicheOtherInput) return;
      const isOther = nicheSelect.value === 'other';
      nicheOtherField.hidden = !isOther;
      if (!isOther) {
        nicheOtherInput.value = '';
        clearFieldState(nicheOtherInput);
      } else if (focus) {
        nicheOtherInput.focus();
      }
    }

    function validateNicheOther() {
      if (!nicheOtherInput || nicheSelect.value !== 'other') return true;
      const val = nicheOtherInput.value.trim();
      if (val.length < 2) {
        setFieldState(nicheOtherInput, false, 'Коротко опишіть ваш бізнес (мінімум 2 символи)');
        return false;
      }
      if (val.length > 80) {
        setFieldState(nicheOtherInput, false, 'Максимум 80 символів');
        return false;
      }
      setFieldState(nicheOtherInput, true);
      return true;
    }

    function validateContact() {
      const val = contactInput.value.trim();
      if (!val) {
        setFieldState(contactInput, false, "Обов'язкове поле. Введіть телефон або @telegram");
        return false;
      }
      if (val.startsWith('@')) {
        if (!TG_RE.test(val)) {
          setFieldState(contactInput, false, 'Введіть коректний @username (літера на початку, 4–32 символи)');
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

    nameInput.addEventListener('input', function () { clearFieldState(nameInput); hideApiError(); }, sig);
    nicheSelect.addEventListener('change', function () { clearFieldState(nicheSelect); syncNicheOther(true); hideApiError(); }, sig);
    if (nicheOtherInput) {
      nicheOtherInput.addEventListener('input', function () { clearFieldState(nicheOtherInput); hideApiError(); }, sig);
    }

    if (retryBtn) {
      retryBtn.addEventListener(
        'click',
        function () {
          if (isSubmitting) return;
          if (typeof form.requestSubmit === 'function') {
            form.requestSubmit();
          } else {
            form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
          }
        },
        sig
      );
    }

    form.addEventListener(
      'submit',
      function (event) {
        event.preventDefault();
        if (isSubmitting) return;
        hideApiError();

        const okName = validateName();
        const okNiche = validateNiche();
        const okNicheOther = okNiche ? validateNicheOther() : true;
        const okContact = validateContact();

        if (!okName || !okNiche || !okNicheOther || !okContact) {
          const firstInvalid = form.querySelector('.is-error');
          if (firstInvalid) firstInvalid.focus();
          return;
        }

        setSubmitting(true);

        const params = new URLSearchParams(window.location.search);
        const payload = {
          name: nameInput.value.trim(),
          niche: nicheSelect.value,
          niche_other: nicheSelect.value === 'other' && nicheOtherInput ? nicheOtherInput.value.trim() : null,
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
          body: JSON.stringify(payload),
          signal: ac.signal
        })
          .then(function (res) {
            return res
              .json()
              .catch(function () { return {}; })
              .then(function (body) {
                return { status: res.status, ok: res.ok, error: body && body.error };
              });
          })
          .then(function (result) {
            if (!result.ok) {
              if (result.status === 429 || result.error === 'rate_limited') {
                throw new Error('rate');
              }
              if (result.error === 'invalid_contact') {
                throw new Error('invalid_contact');
              }
              if (result.error === 'invalid_niche_other') {
                throw new Error('invalid_niche_other');
              }
              if (result.error === 'invalid_input') {
                throw new Error('invalid_input');
              }
              throw new Error('fail');
            }
            setSubmitting(false);
            form.hidden = true;
            if (successBox) successBox.hidden = false;
          })
          .catch(function (err) {
            if (err && err.name === 'AbortError') return;
            setSubmitting(false);
            if (err && err.message === 'invalid_contact') {
              setFieldState(
                contactInput,
                false,
                'Перевірте контакт: +380 (XX) XXX-XX-XX або @username (літера на початку, 4–32 символи).'
              );
              return;
            }
            if (err && err.message === 'invalid_niche_other' && nicheOtherInput) {
              setFieldState(nicheOtherInput, false, 'Коротко опишіть ваш бізнес (2–80 символів)');
              return;
            }
            let msg = 'Не вдалося надіслати заявку. Перевірте інтернет або спробуйте ще раз.';
            if (err && err.message === 'rate') {
              msg = 'Забагато спроб. Спробуйте за кілька хвилин.';
            } else if (err && err.message === 'invalid_input') {
              msg = 'Перевірте заповнені поля та спробуйте ще раз.';
            }
            showApiError(msg);
          });
      },
      sig
    );

    if (resetBtn) {
      resetBtn.addEventListener(
        'click',
        function () {
          form.reset();
          clearFieldState(nameInput);
          clearFieldState(nicheSelect);
          clearFieldState(contactInput);
          syncNicheOther(false);
          hideApiError();
          if (contextPill) contextPill.hidden = true;
          if (successBox) successBox.hidden = true;
          form.hidden = false;
          nameInput.focus();
        },
        sig
      );
    }

    document.addEventListener(
      'smartmerch:prefill-order',
      function (event) {
        const detail = event.detail || {};
        if (form.hidden) {
          form.hidden = false;
          if (successBox) successBox.hidden = true;
        }
        hideApiError();
        if (detail.niche && nicheSelect.querySelector('option[value="' + detail.niche + '"]')) {
          nicheSelect.value = detail.niche;
          clearFieldState(nicheSelect);
          syncNicheOther(false);
        }
        if (detail.product && contextPill && contextText) {
          contextText.textContent = 'Обрано: ' + detail.product;
          contextPill.hidden = false;
        }
      },
      sig
    );

    if (contextClear && contextPill) {
      contextClear.addEventListener(
        'click',
        function () {
          contextPill.hidden = true;
        },
        sig
      );
    }

    return function cleanup() {
      ac.abort();
    };
  }

  window.__SMARTMERCH_INITS__ = window.__SMARTMERCH_INITS__ || {};
  window.__SMARTMERCH_INITS__.form = init;
})();
