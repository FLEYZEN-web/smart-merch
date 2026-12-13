/**
 * SMART MERCH — Potential Revenue Calculator (100 units basis)
 */
(function () {
  'use strict';

  const UNITS = 100;

  function init() {
    const checkInput = document.getElementById('calcCheck');
    const convInput = document.getElementById('calcConversion');
    const checkValueEl = document.getElementById('calcCheckValue');
    const convValueEl = document.getElementById('calcConversionValue');
    const revenueEl = document.getElementById('calcRevenue');
    const formulaEl = document.getElementById('calcFormula');
    const clientsEl = document.getElementById('calcClients');
    const orderBtn = document.getElementById('calcOrderBtn');

    if (!checkInput || !convInput) return;

    const ac = new AbortController();
    const sig = { signal: ac.signal };

    let currentAvgCheck = Number(checkInput.value);
    let currentConversion = Number(convInput.value);
    let currentRevenue = 0;

    function formatNumber(num) {
      return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    }

    function paintRange(input) {
      const min = Number(input.min);
      const max = Number(input.max);
      const val = Number(input.value);
      const pct = ((val - min) / (max - min)) * 100;
      input.style.setProperty('--range-pct', pct + '%');
    }

    function updateCalculator() {
      currentAvgCheck = Number(checkInput.value);
      currentConversion = Number(convInput.value);
      const clients = Math.round((UNITS * currentConversion) / 100);
      currentRevenue = clients * currentAvgCheck;

      checkValueEl.textContent = formatNumber(currentAvgCheck) + ' грн';
      convValueEl.textContent = currentConversion + '%';
      revenueEl.textContent = formatNumber(currentRevenue) + ' грн';
      formulaEl.textContent =
        UNITS +
        ' × ' +
        currentConversion +
        '% × ' +
        formatNumber(currentAvgCheck) +
        ' грн = ' +
        formatNumber(currentRevenue) +
        ' грн';

      const clientWord = clients === 1 ? 'клієнт' : clients >= 2 && clients <= 4 ? 'клієнти' : 'клієнтів';
      clientsEl.innerHTML =
        'Орієнтовно <strong>' + clients + ' ' + clientWord + '</strong> зі ' + UNITS + ' розданих брелоків';

      paintRange(checkInput);
      paintRange(convInput);
    }

    checkInput.addEventListener('input', updateCalculator, sig);
    convInput.addEventListener('input', updateCalculator, sig);

    if (orderBtn) {
      orderBtn.addEventListener(
        'click',
        function () {
          document.dispatchEvent(
            new CustomEvent('smartmerch:prefill-order', {
              detail: {
                product:
                  'Розрахунок тиражу (чек ' +
                  formatNumber(currentAvgCheck) +
                  ' грн, конверсія ' +
                  currentConversion +
                  '% ≈ ' +
                  formatNumber(currentRevenue) +
                  ' грн)'
              }
            })
          );
        },
        sig
      );
    }

    updateCalculator();

    return function cleanup() {
      ac.abort();
    };
  }

  window.__SMARTMERCH_INITS__ = window.__SMARTMERCH_INITS__ || {};
  window.__SMARTMERCH_INITS__.calculator = init;
})();
