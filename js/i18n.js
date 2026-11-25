/*
 * Minimal i18n. Languages: ru (default) and az.
 * Markup hooks:
 *   data-i18n="key"                         sets textContent
 *   data-i18n-attr="attr:key;attr2:key2"    sets attributes
 * Language is chosen from ?lang=, then localStorage, then the default.
 * Exposes window.JaluziI18n and fires a "langchange" event on document.
 */
(function () {
  'use strict';

  var CONFIG = window.JALUZI_CONFIG || {};
  var DICT = window.JALUZI_I18N || {};
  var LANGS = ['ru', 'az'];
  var DEFAULT = 'ru';
  var STORAGE_KEY = 'jaluzi-lang';
  var current = DEFAULT;

  function fill(str) {
    return String(str).replace(/\{brand\}/g, CONFIG.brand || '');
  }

  function t(key) {
    var d = DICT[current] || {};
    if (d[key] != null) return fill(d[key]);
    var fallback = DICT[DEFAULT] || {};
    return fallback[key] != null ? fill(fallback[key]) : key;
  }

  function readStored() {
    try { return window.localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }

  function writeStored(lang) {
    try { window.localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* storage may be blocked */ }
  }

  function initialLang() {
    var param = null;
    try { param = new URLSearchParams(window.location.search).get('lang'); } catch (e) { /* old browser */ }
    if (param && LANGS.indexOf(param) !== -1) return param;
    var stored = readStored();
    if (stored && LANGS.indexOf(stored) !== -1) return stored;
    return DEFAULT;
  }

  function apply() {
    var i, el, nodes;

    nodes = document.querySelectorAll('[data-i18n]');
    for (i = 0; i < nodes.length; i++) {
      el = nodes[i];
      el.textContent = t(el.getAttribute('data-i18n'));
    }

    nodes = document.querySelectorAll('[data-i18n-attr]');
    for (i = 0; i < nodes.length; i++) {
      el = nodes[i];
      var pairs = el.getAttribute('data-i18n-attr').split(';');
      for (var j = 0; j < pairs.length; j++) {
        var idx = pairs[j].indexOf(':');
        if (idx > 0) {
          el.setAttribute(pairs[j].slice(0, idx).trim(), t(pairs[j].slice(idx + 1).trim()));
        }
      }
    }

    document.documentElement.setAttribute('lang', current);
    document.title = t('meta.title');
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', t('meta.desc'));
    var ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', t('meta.desc'));
    var ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', t('meta.title'));

    var btns = document.querySelectorAll('[data-lang-btn]');
    for (i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-lang-btn') === current ? 'true' : 'false');
    }
  }

  function setLang(lang, persist) {
    if (LANGS.indexOf(lang) === -1) return;
    current = lang;
    if (persist !== false) writeStored(lang);
    apply();
    document.dispatchEvent(new CustomEvent('langchange', { detail: { lang: lang } }));
  }

  function init() {
    var btns = document.querySelectorAll('[data-lang-btn]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', function (e) {
        setLang(e.currentTarget.getAttribute('data-lang-btn'));
      });
    }
    current = initialLang();
    apply();
  }

  window.JaluziI18n = {
    t: t,
    getLang: function () { return current; },
    setLang: setLang
  };

  init();
})();
