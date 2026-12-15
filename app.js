/**
 * ТОВ «СЕВАРИС» — Shared interactive module for all 3 design variants.
 * Handles: sticky header hide/show, dropdowns, mobile drawer, smooth scroll,
 * portfolio category filters, accessible lightbox modal, FAQ accordion,
 * interactive tabs, estimate form validation & messenger handoff, and variant switcher.
 */
(function () {
  'use strict';

  const COMPANY_PHONE = '+380501006749';
  const COMPANY_EMAIL = '0501006749@ukr.net';

  function qs(selector, root) {
    return (root || document).querySelector(selector);
  }

  function qsa(selector, root) {
    return Array.from((root || document).querySelectorAll(selector));
  }

  /* ------------------------------------------------------------------
   * 1. Sticky Header Auto-Hide on Scroll Down / Reveal on Scroll Up
   * ------------------------------------------------------------------ */
  function initStickyHeader() {
    const header = qs('[data-sticky-header]');
    if (!header) return;

    let lastY = window.scrollY || 0;
    let ticking = false;

    function update() {
      const currentY = window.scrollY || 0;
      const drawerOpen = document.body.classList.contains('nav-open');
      const dropdownOpen = Boolean(qs('[data-dropdown].is-open'));

      if (drawerOpen || dropdownOpen || currentY <= 120) {
        header.classList.remove('is-hidden');
      } else if (currentY > lastY + 8) {
        header.classList.add('is-hidden');
      } else if (currentY < lastY - 8) {
        header.classList.remove('is-hidden');
      }

      if (currentY > 12) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }

      lastY = currentY;
      ticking = false;
    }

    window.addEventListener(
      'scroll',
      function () {
        if (!ticking) {
          window.requestAnimationFrame(update);
          ticking = true;
        }
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------
   * 2. Desktop Dropdown Menus & Mobile Navigation Drawer
   * ------------------------------------------------------------------ */
  function initNavigation() {
    const dropdowns = qsa('[data-dropdown]');

    function closeAllDropdowns(except) {
      dropdowns.forEach(function (dd) {
        if (dd !== except) {
          dd.classList.remove('is-open');
          const btn = qs('[data-dropdown-trigger]', dd);
          if (btn) btn.setAttribute('aria-expanded', 'false');
        }
      });
    }

    dropdowns.forEach(function (dd) {
      const trigger = qs('[data-dropdown-trigger]', dd);
      if (!trigger) return;

      trigger.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        const willOpen = !dd.classList.contains('is-open');
        closeAllDropdowns(dd);
        dd.classList.toggle('is-open', willOpen);
        trigger.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      });

      qsa('a', dd).forEach(function (link) {
        link.addEventListener('click', function () {
          closeAllDropdowns();
        });
      });
    });

    document.addEventListener('click', function (e) {
      if (!e.target.closest('[data-dropdown]')) {
        closeAllDropdowns();
      }
    });

    // Mobile drawer
    const burger = qs('[data-mobile-toggle]');
    const drawer = qs('[data-mobile-drawer]');
    const closeBtn = qs('[data-mobile-close]');

    function setDrawer(open) {
      if (!drawer) return;
      drawer.classList.toggle('is-open', open);
      drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
      document.body.classList.toggle('nav-open', open);
      if (burger) burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    if (burger && drawer) {
      burger.addEventListener('click', function () {
        setDrawer(!drawer.classList.contains('is-open'));
      });

      if (closeBtn) {
        closeBtn.addEventListener('click', function () {
          setDrawer(false);
        });
      }

      qsa('a[href^="#"]', drawer).forEach(function (link) {
        link.addEventListener('click', function () {
          setDrawer(false);
        });
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeAllDropdowns();
        setDrawer(false);
      }
    });
  }

  /* ------------------------------------------------------------------
   * 3. Smooth Anchor Scroll with Sticky Header Offset
   * ------------------------------------------------------------------ */
  function initSmoothScroll() {
    const header = qs('[data-sticky-header]');
    qsa('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener('click', function (e) {
        const id = anchor.getAttribute('href');
        if (!id || id === '#') return;
        const target = qs(id);
        if (!target) return;

        e.preventDefault();
        const headerOffset = header ? Math.min(header.offsetHeight, 96) + 12 : 24;
        const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;
        window.scrollTo({
          top: Math.max(0, top),
          behavior: 'smooth',
        });
      });
    });
  }

  /* ------------------------------------------------------------------
   * 4. Portfolio Category Filters & Lightbox Modal
   * ------------------------------------------------------------------ */
  function initPortfolioAndLightbox() {
    const filterButtons = qsa('[data-filter]');
    const items = qsa('[data-gallery-item]');

    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const filter = btn.getAttribute('data-filter');
        filterButtons.forEach(function (b) {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });

        items.forEach(function (item) {
          const cat = item.getAttribute('data-category') || '';
          const match = filter === 'all' || cat.split(' ').includes(filter);
          item.classList.toggle('is-hidden-item', !match);
        });
      });
    });

    if (!items.length) return;

    // Build reusable Lightbox modal in DOM once
    const modal = document.createElement('div');
    modal.className = 'sev-lightbox';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-hidden', 'true');
    modal.setAttribute('aria-label', 'Перегляд фотографії проєкту');
    modal.innerHTML =
      '<div class="sev-lightbox__backdrop" data-lb-close></div>' +
      '<div class="sev-lightbox__dialog">' +
      '  <button type="button" class="sev-lightbox__close" data-lb-close aria-label="Закрити">' +
      '    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>' +
      '  </button>' +
      '  <button type="button" class="sev-lightbox__nav sev-lightbox__nav--prev" data-lb-prev aria-label="Попереднє фото">' +
      '    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 18l-6-6 6-6"/></svg>' +
      '  </button>' +
      '  <figure class="sev-lightbox__figure">' +
      '    <img class="sev-lightbox__img" src="" alt="" />' +
      '    <figcaption class="sev-lightbox__caption"></figcaption>' +
      '  </figure>' +
      '  <button type="button" class="sev-lightbox__nav sev-lightbox__nav--next" data-lb-next aria-label="Наступне фото">' +
      '    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>' +
      '  </button>' +
      '</div>';
    document.body.appendChild(modal);

    const lbImg = qs('.sev-lightbox__img', modal);
    const lbCaption = qs('.sev-lightbox__caption', modal);
    let currentIndex = 0;

    function getVisibleItems() {
      const visible = items.filter(function (el) {
        return !el.classList.contains('is-hidden-item');
      });
      return visible.length ? visible : items;
    }

    function showIndex(idx) {
      const list = getVisibleItems();
      if (!list.length) return;
      currentIndex = (idx + list.length) % list.length;
      const el = list[currentIndex];
      const img = qs('img', el);
      const src = el.getAttribute('data-full-src') || (img ? img.getAttribute('src') : '');
      const title = el.getAttribute('data-caption') || (img ? img.getAttribute('alt') : '');
      const tag = el.getAttribute('data-tag') || '';

      lbImg.src = src;
      lbImg.alt = title;
      lbCaption.innerHTML =
        (tag ? '<span class="sev-lightbox__tag">' + escapeHtml(tag) + '</span>' : '') +
        '<span>' + escapeHtml(title) + '</span>' +
        '<span class="sev-lightbox__counter">' + (currentIndex + 1) + ' / ' + list.length + '</span>';
    }

    function openLightbox(triggerEl) {
      const list = getVisibleItems();
      const idx = Math.max(0, list.indexOf(triggerEl));
      showIndex(idx);
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    items.forEach(function (item) {
      item.addEventListener('click', function () {
        openLightbox(item);
      });
      item.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(item);
        }
      });
    });

    qsa('[data-lb-close]', modal).forEach(function (el) {
      el.addEventListener('click', closeLightbox);
    });
    qs('[data-lb-prev]', modal).addEventListener('click', function () {
      showIndex(currentIndex - 1);
    });
    qs('[data-lb-next]', modal).addEventListener('click', function () {
      showIndex(currentIndex + 1);
    });

    document.addEventListener('keydown', function (e) {
      if (!modal.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showIndex(currentIndex - 1);
      if (e.key === 'ArrowRight') showIndex(currentIndex + 1);
    });
  }

  /* ------------------------------------------------------------------
   * 5. FAQ Accordion
   * ------------------------------------------------------------------ */
  function initFaqAccordion() {
    const items = qsa('[data-faq-item]');
    items.forEach(function (item) {
      const btn = qs('[data-faq-trigger]', item);
      const panel = qs('[data-faq-panel]', item);
      if (!btn || !panel) return;

      btn.addEventListener('click', function () {
        const isOpen = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
        item.classList.toggle('is-open', !isOpen);
        panel.hidden = isOpen;
      });
    });
  }

  /* ------------------------------------------------------------------
   * 6. Interactive Tabs (Hero Showcase / Equipment Preview)
   * ------------------------------------------------------------------ */
  function initTabs() {
    qsa('[data-tabs-root]').forEach(function (root) {
      const triggers = qsa('[data-tab-target]', root);
      const panels = qsa('[data-tab-panel]', root);

      triggers.forEach(function (btn) {
        btn.addEventListener('click', function () {
          const targetId = btn.getAttribute('data-tab-target');
          triggers.forEach(function (t) {
            const active = t === btn;
            t.classList.toggle('is-active', active);
            t.setAttribute('aria-selected', active ? 'true' : 'false');
          });
          panels.forEach(function (p) {
            const match = p.getAttribute('data-tab-panel') === targetId;
            p.classList.toggle('is-active', match);
            p.hidden = !match;
          });
        });
      });
    });
  }

  /* ------------------------------------------------------------------
   * 7. Quote / Estimate Form Validation & Messenger / Email Handoff
   * ------------------------------------------------------------------ */
  function initQuoteForm() {
    const form = qs('#quote-form');
    if (!form) return;

    const statusBox = qs('[data-form-status]', form);
    const fieldsWrap = qs('[data-form-fields]', form);
    const successWrap = qs('[data-form-success]', form);
    const summaryBox = qs('[data-form-summary]', form);
    const resetBtn = qs('[data-form-reset]', form);
    const pills = qsa('[data-param-pill]', form);

    pills.forEach(function (pill) {
      pill.addEventListener('click', function () {
        pill.classList.toggle('is-selected');
        const pressed = pill.classList.contains('is-selected');
        pill.setAttribute('aria-pressed', pressed ? 'true' : 'false');
      });
    });

    function clearErrors() {
      qsa('.is-invalid', form).forEach(function (el) {
        el.classList.remove('is-invalid');
      });
      if (statusBox) {
        statusBox.textContent = '';
        statusBox.hidden = true;
      }
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearErrors();

      const nameInput = qs('[name="name"]', form);
      const phoneInput = qs('[name="phone"]', form);
      const emailInput = qs('[name="email"]', form);
      const taskInput = qs('[name="task"]', form);
      const consentInput = qs('[name="consent"]', form);
      const tempSelect = qs('[name="temperature"]', form);

      const nameVal = nameInput ? nameInput.value.trim() : '';
      const phoneVal = phoneInput ? phoneInput.value.trim() : '';
      const emailVal = emailInput ? emailInput.value.trim() : '';
      const taskVal = taskInput ? taskInput.value.trim() : '';
      const tempVal = tempSelect ? tempSelect.value.trim() : '';

      const errors = [];
      if (nameVal.length < 2) {
        errors.push('Вкажіть ваше ім’я.');
        if (nameInput) nameInput.classList.add('is-invalid');
      }
      const digits = phoneVal.replace(/\D/g, '');
      if (digits.length < 9) {
        errors.push('Вкажіть коректний номер телефону.');
        if (phoneInput) phoneInput.classList.add('is-invalid');
      }
      if (taskVal.length < 5) {
        errors.push('Коротко опишіть об’єкт або задачу для кошторису.');
        if (taskInput) taskInput.classList.add('is-invalid');
      }
      if (consentInput && !consentInput.checked) {
        errors.push('Підтвердьте згоду на обробку запиту.');
        consentInput.classList.add('is-invalid');
      }

      if (errors.length) {
        if (statusBox) {
          statusBox.textContent = errors[0];
          statusBox.hidden = false;
        }
        return;
      }

      const selectedParams = pills
        .filter(function (p) {
          return p.classList.contains('is-selected');
        })
        .map(function (p) {
          return p.textContent.trim();
        });

      const lines = [
        'Запит на кошторис — ТОВ «СЕВАРИС»',
        'Ім’я: ' + nameVal,
        'Телефон: ' + phoneVal,
      ];
      if (emailVal) lines.push('E-mail: ' + emailVal);
      if (tempVal) lines.push('Температурний режим: ' + tempVal);
      if (selectedParams.length) lines.push('Напрямок: ' + selectedParams.join(', '));
      lines.push('Задача: ' + taskVal);

      const fullMessage = lines.join('\n');
      const encodedMsg = encodeURIComponent(fullMessage);
      const encodedSubj = encodeURIComponent('Запит на кошторис — ' + nameVal);

      if (summaryBox) {
        summaryBox.innerHTML =
          '<p><strong>Контакт:</strong> ' +
          escapeHtml(nameVal) +
          ' · ' +
          escapeHtml(phoneVal) +
          (emailVal ? ' · ' + escapeHtml(emailVal) : '') +
          '</p>' +
          (selectedParams.length
            ? '<p><strong>Обрано:</strong> ' + escapeHtml(selectedParams.join(', ')) + '</p>'
            : '') +
          (tempVal ? '<p><strong>Режим:</strong> ' + escapeHtml(tempVal) + '</p>' : '') +
          '<p><strong>Опис:</strong> ' +
          escapeHtml(taskVal) +
          '</p>';
      }

      const tgLink = qs('[data-send-telegram]', form);
      const waLink = qs('[data-send-whatsapp]', form);
      const mailLink = qs('[data-send-email]', form);

      if (tgLink) tgLink.href = 'https://t.me/' + COMPANY_PHONE + '?text=' + encodedMsg;
      if (waLink) waLink.href = 'https://wa.me/380501006749?text=' + encodedMsg;
      if (mailLink) mailLink.href = 'mailto:' + COMPANY_EMAIL + '?subject=' + encodedSubj + '&body=' + encodedMsg;

      if (fieldsWrap) fieldsWrap.hidden = true;
      if (successWrap) successWrap.hidden = false;
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        form.reset();
        pills.forEach(function (p) {
          p.classList.remove('is-selected');
          p.setAttribute('aria-pressed', 'false');
        });
        clearErrors();
        if (fieldsWrap) fieldsWrap.hidden = false;
        if (successWrap) successWrap.hidden = true;
      });
    }
  }

  /* ------------------------------------------------------------------
   * 8. Floating Design Variant Switcher Pill
   * ------------------------------------------------------------------ */
  function initVariantSwitcher() {
    const currentVariant = document.body.getAttribute('data-variant');
    if (!currentVariant) return;

    const switcher = document.createElement('nav');
    switcher.className = 'sev-switcher';
    switcher.setAttribute('aria-label', 'Перемикач варіантів дизайну');
    switcher.innerHTML =
      '<span class="sev-switcher__label">Дизайн:</span>' +
      '<a href="../variant-1/index.html" class="sev-switcher__btn' +
      (currentVariant === '1' ? ' is-active' : '') +
      '">1 · Класика</a>' +
      '<a href="../variant-2/index.html" class="sev-switcher__btn' +
      (currentVariant === '2' ? ' is-active' : '') +
      '">2 · Кріо</a>' +
      '<a href="../variant-3/index.html" class="sev-switcher__btn' +
      (currentVariant === '3' ? ' is-active' : '') +
      '">3 · Модерн</a>' +
      '<a href="../index.html" class="sev-switcher__hub" title="Усі 3 варіанти">Огляд</a>';
    document.body.appendChild(switcher);
  }

  /* ------------------------------------------------------------------
   * 9. Shared Lightbox + Switcher CSS Injection (Zero Extra Requests)
   * ------------------------------------------------------------------ */
  function injectSharedOverlayStyles() {
    if (qs('#sev-shared-ui-css')) return;
    const style = document.createElement('style');
    style.id = 'sev-shared-ui-css';
    style.textContent =
      '.is-hidden-item,[hidden]{display:none!important;}' +
      '.sev-lightbox{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;opacity:0;pointer-events:none;transition:opacity .2s ease;}' +
      '.sev-lightbox.is-open{opacity:1;pointer-events:auto;}' +
      '.sev-lightbox__backdrop{position:absolute;inset:0;background:rgba(7,19,29,.88);backdrop-filter:blur(6px);}' +
      '.sev-lightbox__dialog{position:relative;z-index:1;max-width:min(94vw,1040px);max-height:90vh;display:flex;align-items:center;gap:14px;padding:16px;}' +
      '.sev-lightbox__figure{margin:0;display:flex;flex-direction:column;align-items:center;gap:12px;}' +
      '.sev-lightbox__img{max-width:min(82vw,920px);max-height:74vh;border-radius:10px;object-fit:contain;background:#0b1f2a;box-shadow:0 24px 60px rgba(0,0,0,.45);}' +
      '.sev-lightbox__caption{color:#e6eef4;font-size:14px;line-height:1.5;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px;text-align:center;font-family:system-ui,-apple-system,sans-serif;}' +
      '.sev-lightbox__tag{background:rgba(255,255,255,.14);color:#fff;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:600;}' +
      '.sev-lightbox__counter{opacity:.65;font-family:ui-monospace,monospace;font-size:12px;}' +
      '.sev-lightbox__close{position:fixed;top:18px;right:20px;width:42px;height:42px;border-radius:999px;border:1px solid rgba(255,255,255,.22);background:rgba(11,31,42,.8);color:#fff;cursor:pointer;display:grid;place-items:center;transition:background .15s;}' +
      '.sev-lightbox__close:hover{background:#0a2f60;}' +
      '.sev-lightbox__nav{width:42px;height:42px;flex:0 0 42px;border-radius:999px;border:1px solid rgba(255,255,255,.22);background:rgba(11,31,42,.8);color:#fff;cursor:pointer;display:grid;place-items:center;transition:background .15s;}' +
      '.sev-lightbox__nav:hover{background:#0a2f60;}' +
      '.sev-switcher{position:fixed;right:16px;bottom:16px;z-index:950;display:flex;align-items:center;gap:4px;padding:6px 8px;border-radius:999px;background:rgba(11,31,42,.92);border:1px solid rgba(255,255,255,.16);box-shadow:0 10px 28px rgba(0,0,0,.28);backdrop-filter:blur(10px);font-family:system-ui,-apple-system,sans-serif;font-size:12px;color:#cbd5e1;}' +
      '.sev-switcher__label{padding:0 6px 0 8px;font-weight:600;color:#94a3b8;}' +
      '.sev-switcher__btn,.sev-switcher__hub{color:#e2e8f0;text-decoration:none;padding:5px 10px;border-radius:999px;font-weight:500;transition:background .15s,color .15s;white-space:nowrap;}' +
      '.sev-switcher__btn:hover,.sev-switcher__hub:hover{background:rgba(255,255,255,.12);color:#fff;}' +
      '.sev-switcher__btn.is-active{background:#0ea5e9;color:#061724;font-weight:700;}' +
      '.sev-switcher__hub{border-left:1px solid rgba(255,255,255,.16);margin-left:2px;padding-left:11px;}' +
      '@media(max-width:640px){.sev-lightbox__nav{display:none;}.sev-switcher{left:12px;right:12px;bottom:10px;justify-content:center;flex-wrap:wrap;}.sev-switcher__label{display:none;}}';
    document.head.appendChild(style);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  document.addEventListener('DOMContentLoaded', function () {
    injectSharedOverlayStyles();
    initStickyHeader();
    initNavigation();
    initSmoothScroll();
    initPortfolioAndLightbox();
    initFaqAccordion();
    initTabs();
    initQuoteForm();
    initVariantSwitcher();
  });
})();
