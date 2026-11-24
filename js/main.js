/*
 * Page behaviour: contact rendering from CONFIG, header and mobile menu,
 * reveal on scroll, lazy map, and the measurement request form.
 * No network calls are made. The form opens a prefilled WhatsApp link.
 */
(function () {
  'use strict';

  var CONFIG = window.JALUZI_CONFIG || {};
  var I18N = window.JaluziI18n;
  var doc = document;

  function $(sel, root) { return (root || doc).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || doc).querySelectorAll(sel)); }
  function lang() { return I18N ? I18N.getLang() : 'ru'; }
  function t(key) { return I18N ? I18N.t(key) : key; }
  function digits(s) { return String(s || '').replace(/\D+/g, ''); }

  /* ---------- Contact data from CONFIG ---------- */

  function firstPhone() {
    return (CONFIG.phones && CONFIG.phones[0]) || { display: '', tel: '' };
  }

  function waLink(text) {
    var url = 'https://wa.me/' + digits(CONFIG.whatsapp);
    return text ? url + '?text=' + encodeURIComponent(text) : url;
  }

  function renderConfig() {
    var phone = firstPhone();
    var values = {
      brand: CONFIG.brand,
      phoneDisplay: phone.display,
      whatsappDisplay: CONFIG.whatsappDisplay || CONFIG.whatsapp,
      email: CONFIG.email
    };

    $all('[data-cfg]').forEach(function (el) {
      var v = values[el.getAttribute('data-cfg')];
      if (v != null) el.textContent = v;
    });
    $all('[data-text]').forEach(function (el) {
      var v = values[el.getAttribute('data-text')];
      if (v != null) el.textContent = v;
    });
    $all('[data-text-i18n]').forEach(function (el) {
      var block = CONFIG[el.getAttribute('data-text-i18n')];
      if (block) el.textContent = block[lang()] || block.ru || '';
    });

    $all('[data-link]').forEach(function (el) {
      var kind = el.getAttribute('data-link');
      if (kind === 'phone') el.setAttribute('href', 'tel:' + phone.tel);
      else if (kind === 'whatsapp') el.setAttribute('href', waLink());
      else if (kind === 'email') el.setAttribute('href', 'mailto:' + CONFIG.email);
    });

    var mapOpen = $('#mapOpen');
    if (mapOpen && CONFIG.map) mapOpen.setAttribute('href', CONFIG.map.openHref);

    var any = false;
    $all('[data-social]').forEach(function (el) {
      var url = CONFIG.socials && CONFIG.socials[el.getAttribute('data-social')];
      if (url) { el.setAttribute('href', url); el.hidden = false; any = true; } else { el.hidden = true; }
    });
    var socials = $('#socials');
    if (socials) socials.hidden = !any;
  }

  /* ---------- Header and mobile menu ---------- */

  var header = $('#siteHeader');
  var toggle = $('#menuToggle');

  function setMenu(openState) {
    if (!header || !toggle) return;
    header.classList.toggle('menu-open', openState);
    toggle.setAttribute('aria-expanded', openState ? 'true' : 'false');
  }

  function onScroll() {
    if (header) header.classList.toggle('is-solid', window.scrollY > 24);
  }

  if (toggle) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    $all('#mainNav a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 960) setMenu(false);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Reveal on scroll ---------- */

  var reveals = $all('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Lazy map ---------- */

  var mapFrame = $('#mapFrame');
  var mapWrap = $('#mapWrap');
  function loadMap() {
    if (mapFrame && !mapFrame.getAttribute('src') && CONFIG.map) {
      mapFrame.setAttribute('src', CONFIG.map.embedSrc);
    }
  }
  if (mapWrap && 'IntersectionObserver' in window) {
    var mapIo = new IntersectionObserver(function (entries) {
      if (entries.some(function (e) { return e.isIntersecting; })) {
        loadMap();
        mapIo.disconnect();
      }
    }, { rootMargin: '400px 0px' });
    mapIo.observe(mapWrap);
  } else {
    loadMap();
  }

  /* ---------- Product cards preselect the form ---------- */

  $all('[data-product]').forEach(function (a) {
    a.addEventListener('click', function () {
      var select = $('#fProduct');
      if (select) select.value = a.getAttribute('data-product');
    });
  });

  /* ---------- Measurement request form ---------- */

  var form = $('#measureForm');
  var result = $('#formResult');

  function setError(input, key) {
    var holder = $('[data-error="' + input.name + '"]', form);
    if (!holder) return;
    if (key) {
      holder.textContent = t(key);
      holder.hidden = false;
      input.setAttribute('aria-invalid', 'true');
    } else {
      holder.hidden = true;
      holder.textContent = '';
      input.removeAttribute('aria-invalid');
    }
  }

  function validPhone(value) {
    if (!/^[+\d\s().-]+$/.test(value)) return false;
    var n = digits(value).length;
    return n >= 7 && n <= 15;
  }

  function selectedText(select) {
    var opt = select.options[select.selectedIndex];
    return opt && select.value ? opt.textContent : '';
  }

  function buildMessage(f) {
    var rows = [
      t('msg.title'),
      '',
      t('msg.name') + ': ' + f.name,
      t('msg.phone') + ': ' + f.phone
    ];
    if (f.address) rows.push(t('msg.address') + ': ' + f.address);
    if (f.product) rows.push(t('msg.product') + ': ' + f.product);
    if (f.time) rows.push(t('msg.time') + ': ' + f.time);
    if (f.note) rows.push(t('msg.note') + ': ' + f.note);
    return rows.join('\n');
  }

  function collect() {
    var els = form.elements;
    return {
      name: els.name.value.trim(),
      phone: els.phone.value.trim(),
      address: els.address.value.trim(),
      product: selectedText(els.product),
      time: els.time.value === 'any' ? '' : selectedText(els.time),
      note: els.note.value.trim()
    };
  }

  if (form) {
    ['name', 'phone'].forEach(function (field) {
      form.elements[field].addEventListener('input', function () { setError(form.elements[field], null); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = collect();
      var okName = f.name.length >= 2;
      var okPhone = validPhone(f.phone);
      setError(form.elements.name, okName ? null : 'err.name');
      setError(form.elements.phone, okPhone ? null : 'err.phone');
      if (!okName || !okPhone) {
        (okName ? form.elements.phone : form.elements.name).focus();
        return;
      }

      var text = buildMessage(f);
      var wa = waLink(text);
      var mail = 'mailto:' + CONFIG.email +
        '?subject=' + encodeURIComponent(t('msg.subject')) +
        '&body=' + encodeURIComponent(text);

      $('#resultWa').setAttribute('href', wa);
      $('#resultCall').setAttribute('href', 'tel:' + firstPhone().tel);
      $('#resultMail').setAttribute('href', mail);
      result.hidden = false;
      result.scrollIntoView({ block: 'nearest', behavior: 'smooth' });

      window.open(wa, '_blank', 'noopener');
    });
  }

  /* ---------- Init ---------- */

  var year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());

  renderConfig();
  doc.addEventListener('langchange', function () {
    renderConfig();
    if (form) {
      ['name', 'phone'].forEach(function (field) { setError(form.elements[field], null); });
    }
  });
})();
