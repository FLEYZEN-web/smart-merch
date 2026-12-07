/**
 * SMART MERCH — Accessible Product Detail & Privacy Modals
 */
(function () {
  'use strict';

  const PRODUCTS_DATA = {
    comb: {
      id: 'comb',
      niche: 'barber',
      category: 'Для барбершопів і салонів',
      title: 'Металевий гребінець',
      price: '850 ₴',
      isAvailable: true,
      stockText: 'В наявності',
      imageSrc: '/images/product-comb.jpg',
      imageAlt: 'Металевий гребінець із лазерним QR-гравіюванням',
      description:
        'Компактний кишеньковий гребінець із матової нержавіючої сталі 316L. На руків’ї нанесено стійке лазерне гравіювання вашого логотипу та QR-код, який веде клієнта прямо до онлайн-запису або спеціальної пропозиції у Telegram-боті.',
      specs: [
        'Сталь 316L',
        'Лазерне QR-гравіювання',
        '110 × 30 × 2 мм',
        'Вага 45 г',
        'Фірмовий чохол'
      ]
    },
    opener: {
      id: 'opener',
      niche: 'cafe',
      category: 'Для кафе, барів і магазинів',
      title: 'Брелок-відкривачка',
      price: '620 ₴',
      isAvailable: true,
      stockText: 'В наявності',
      imageSrc: '/images/product-opener.jpg',
      imageAlt: 'Сталевий NFC-брелок відкривачка',
      description:
        'Корисна річ завжди на зв’язці ключів. Корпус зі шліфованої сталі оснащено вбудованим NFC-чіпом NTAG213 із фірмовою салатовою міткою. Один дотик до смартфона без застосунків і підзарядки відкриває пропозицію вашого бренду.',
      specs: [
        'Шліфована сталь',
        'NFC NTAG213 + QR',
        'iOS та Android',
        'Без підзарядки',
        'Посилене кільце'
      ]
    },
    freshener: {
      id: 'freshener',
      niche: 'auto',
      category: 'Для автобізнесу та сервісів',
      title: 'Автомобільний ароматизатор',
      price: '390 ₴',
      isAvailable: false,
      stockText: 'Обмежена серія',
      imageSrc: '/images/product-freshener.jpg',
      imageAlt: 'Мінімалістичний графітовий автомобільний ароматизатор із QR-кодом',
      description:
        'Підвісний дифузор із пресованої графітової повсті з ароматом кедра та бергамоту. Ваш бренд залишається перед очима водія в кожній поїздці, а QR-код на корпусі спрощує повторний запис на сервіс або мийку.',
      specs: [
        'Графітова повсть',
        'Black Cedar & Bergamot',
        'До 45 днів аромату',
        'Стійкий QR-код',
        'Індивідуальне пакування'
      ]
    }
  };

  function init() {
    const pageShell = document.getElementById('pageShell');
    const floatingTg = document.querySelector('.floating-tg');

    const modalOverlay = document.getElementById('productModal');
    const modalWindow = document.getElementById('modalWindow');
    const closeBtn = document.getElementById('modalCloseBtn');
    const actionCloseBtn = document.getElementById('modalActionCloseBtn');
    const orderBtn = document.getElementById('modalOrderBtn');

    const modalRubric = document.getElementById('modalRubric');
    const modalTitle = document.getElementById('modalTitle');
    const modalPrice = document.getElementById('modalPrice');
    const modalStock = document.getElementById('modalStock');
    const modalDescription = document.getElementById('modalDescription');
    const modalTags = document.getElementById('modalTags');
    const modalImg = document.getElementById('modalImg');
    const modalBadge = document.getElementById('modalMediaBadge');

    const privacyOverlay = document.getElementById('privacyModal');
    const privacyWindow = document.getElementById('privacyModalWindow');
    const privacyCloseBtn = document.getElementById('privacyCloseBtn');
    const privacyActionCloseBtn = document.getElementById('privacyActionCloseBtn');

    if (!modalOverlay || !modalWindow) return;

    const ac = new AbortController();
    const sig = { signal: ac.signal };

    let activeOverlay = null;
    let activeWindow = null;
    let previousActive = null;
    let currentProduct = null;
    let mouseDownOnBackdrop = false;

    function getScrollbarWidth() {
      return window.innerWidth - document.documentElement.clientWidth;
    }

    function lockBodyScroll() {
      const scrollbarWidth = getScrollbarWidth();
      if (scrollbarWidth > 0) {
        document.body.style.paddingRight = scrollbarWidth + 'px';
        if (floatingTg) {
          floatingTg.style.marginRight = scrollbarWidth + 'px';
        }
      }
      document.body.classList.add('modal-open');

      if (pageShell) {
        pageShell.inert = true;
        pageShell.setAttribute('aria-hidden', 'true');
      }
    }

    function unlockBodyScroll() {
      if (pageShell) {
        pageShell.inert = false;
        pageShell.removeAttribute('aria-hidden');
      }
      document.body.classList.remove('modal-open');
      document.body.style.paddingRight = '';
      if (floatingTg) {
        floatingTg.style.marginRight = '';
      }
    }

    function showOverlay(overlay, win, focusTarget) {
      previousActive = document.activeElement;
      activeOverlay = overlay;
      activeWindow = win;

      lockBodyScroll();

      win.scrollTop = 0;
      win.style.transform = '';
      overlay.classList.add('is-active');
      overlay.setAttribute('aria-hidden', 'false');

      requestAnimationFrame(function () {
        if (focusTarget) focusTarget.focus();
      });
    }

    function closeActiveModal(skipFocusRestore) {
      if (!activeOverlay) return;

      const closingOverlay = activeOverlay;
      const closingWindow = activeWindow;
      activeOverlay = null;
      activeWindow = null;

      unlockBodyScroll();

      if (!skipFocusRestore && previousActive && typeof previousActive.focus === 'function') {
        previousActive.focus();
      }

      closingOverlay.setAttribute('aria-hidden', 'true');
      closingOverlay.classList.remove('is-active');
      if (closingWindow) {
        closingWindow.style.transform = '';
        closingWindow.style.transition = '';
      }
    }

    function populateModal(product) {
      currentProduct = product;
      modalRubric.textContent = product.category;
      modalTitle.textContent = product.title;
      modalPrice.textContent = product.price;
      modalDescription.textContent = product.description;

      modalStock.textContent = product.stockText;
      modalStock.className =
        'modal-stock-status ' +
        (product.isAvailable ? 'modal-stock-status--available' : 'modal-stock-status--limited');

      modalBadge.textContent = product.stockText;
      modalImg.src = product.imageSrc;
      modalImg.alt = product.imageAlt;

      modalTags.innerHTML = '';
      product.specs.forEach(function (spec) {
        const span = document.createElement('span');
        span.className = 'modal-tag';
        span.textContent = spec;
        modalTags.appendChild(span);
      });
    }

    function openModal(productId) {
      const product = PRODUCTS_DATA[productId];
      if (!product) return;
      populateModal(product);
      showOverlay(modalOverlay, modalWindow, closeBtn);
    }

    function openPrivacyModal() {
      if (!privacyOverlay || !privacyWindow) return;
      showOverlay(privacyOverlay, privacyWindow, privacyCloseBtn);
    }

    function bindSwipeToClose(win) {
      if (!win) return;
      let startY = 0;
      let deltaY = 0;
      let dragging = false;

      win.addEventListener(
        'touchstart',
        function (event) {
          if (window.innerWidth > 599 || win.scrollTop > 0) return;
          if (event.touches.length !== 1) return;
          startY = event.touches[0].clientY;
          deltaY = 0;
          dragging = true;
          win.style.transition = 'none';
        },
        { passive: true, signal: ac.signal }
      );

      win.addEventListener(
        'touchmove',
        function (event) {
          if (!dragging) return;
          const currentY = event.touches[0].clientY;
          deltaY = currentY - startY;
          if (deltaY > 0) {
            win.style.transform = 'translateY(' + deltaY + 'px)';
          }
        },
        { passive: true, signal: ac.signal }
      );

      win.addEventListener(
        'touchend',
        function () {
          if (!dragging) return;
          dragging = false;
          win.style.transition = '';
          if (deltaY > 90) {
            closeActiveModal(false);
          } else {
            win.style.transform = '';
          }
          deltaY = 0;
        },
        sig
      );
    }

    bindSwipeToClose(modalWindow);
    bindSwipeToClose(privacyWindow);

    function bindBackdropClose(overlay) {
      if (!overlay) return;
      overlay.addEventListener(
        'mousedown',
        function (event) {
          mouseDownOnBackdrop = event.target === overlay;
        },
        sig
      );
      overlay.addEventListener(
        'mouseup',
        function (event) {
          if (mouseDownOnBackdrop && event.target === overlay) {
            closeActiveModal(false);
          }
          mouseDownOnBackdrop = false;
        },
        sig
      );
    }

    bindBackdropClose(modalOverlay);
    bindBackdropClose(privacyOverlay);

    document.querySelectorAll('[data-modal-open]').forEach(function (trigger) {
      trigger.addEventListener(
        'click',
        function () {
          openModal(trigger.getAttribute('data-modal-open'));
        },
        sig
      );
    });

    document.querySelectorAll('[data-privacy-open]').forEach(function (trigger) {
      trigger.addEventListener('click', openPrivacyModal, sig);
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', function () { closeActiveModal(false); }, sig);
    }

    if (actionCloseBtn) {
      actionCloseBtn.addEventListener('click', function () { closeActiveModal(false); }, sig);
    }

    if (privacyCloseBtn) {
      privacyCloseBtn.addEventListener('click', function () { closeActiveModal(false); }, sig);
    }

    if (privacyActionCloseBtn) {
      privacyActionCloseBtn.addEventListener('click', function () { closeActiveModal(false); }, sig);
    }

    if (orderBtn) {
      orderBtn.addEventListener(
        'click',
        function () {
          const selected = currentProduct;
          closeActiveModal(true);
          if (selected) {
            document.dispatchEvent(
              new CustomEvent('smartmerch:prefill-order', {
                detail: { product: selected.title, niche: selected.niche }
              })
            );
          }
          const contacts = document.getElementById('contacts');
          if (contacts) {
            contacts.scrollIntoView({ behavior: 'smooth' });
            setTimeout(function () {
              const nameInput = document.getElementById('orderName');
              if (nameInput) nameInput.focus();
            }, 450);
          }
        },
        sig
      );
    }

    document.addEventListener(
      'keydown',
      function (event) {
        if (!activeOverlay || !activeWindow) return;

        if (event.key === 'Escape') {
          closeActiveModal(false);
          return;
        }

        if (event.key === 'Tab') {
          const focusable = Array.from(
            activeWindow.querySelectorAll(
              'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
            )
          ).filter(function (el) {
            return el.offsetParent !== null;
          });

          if (focusable.length === 0) return;
          const first = focusable[0];
          const last = focusable[focusable.length - 1];

          if (event.shiftKey) {
            if (document.activeElement === first || !activeWindow.contains(document.activeElement)) {
              event.preventDefault();
              last.focus();
            }
          } else if (document.activeElement === last || !activeWindow.contains(document.activeElement)) {
            event.preventDefault();
            first.focus();
          }
        }
      },
      sig
    );

    return function cleanup() {
      closeActiveModal(true);
      ac.abort();
    };
  }

  window.__SMARTMERCH_INITS__ = window.__SMARTMERCH_INITS__ || {};
  window.__SMARTMERCH_INITS__.modals = init;
})();
