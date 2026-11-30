// Hub language: ?lang= wins, then the language saved by the Save Editor, then the browser.
// The key is the one the Save Editor already uses, so a choice made here carries into it.
(function () {
  var STORAGE_KEY = 'pmd-save-editor-language';
  var SUPPORTED = ['en', 'it'];

  var STRINGS = {
    en: {
      lede: 'Two free tools for Rescue Team and Explorers players. They run in your browser, so your save file stays on your device.',
      saveEditorValue: 'Open your save file, change team, bag, storage and Pokémon, then download it with valid checksums.',
      reverseQuizValue: 'Choose the starter you want and see which answers to give in the personality quiz.',
      games: 'Games',
      saveEditorGames: 'Red/Blue Rescue Team, Explorers of Time, Darkness and Sky',
      reverseQuizGames: 'Red/Blue Rescue Team, Explorers of Time, Darkness and Sky',
      open: 'Open',
      openSaveEditor: 'Open Save Editor',
      openReverseQuiz: 'Open Reverse Quiz',
      source: 'Source code on GitHub',
      disclaimer: 'Unofficial fan-made tools. Pokémon and related names belong to their respective owners.',
      langGroup: 'Language',
      toolsLabel: 'Tools'
    },
    it: {
      lede: 'Due strumenti gratuiti per chi gioca a Rescue Team ed Explorers. Funzionano nel browser: il salvataggio resta sul tuo dispositivo.',
      saveEditorValue: 'Apri il salvataggio, modifica squadra, borsa, deposito e Pokémon e scaricalo con i checksum corretti.',
      reverseQuizValue: 'Scegli lo starter che vuoi e scopri quali risposte dare al quiz della personalità.',
      games: 'Giochi',
      saveEditorGames: 'Red/Blue Rescue Team, Explorers of Time, Darkness e Sky',
      reverseQuizGames: 'Red/Blue Rescue Team, Explorers of Time, Darkness e Sky',
      open: 'Apri',
      openSaveEditor: 'Apri Save Editor',
      openReverseQuiz: 'Apri Reverse Quiz',
      source: 'Codice su GitHub',
      disclaimer: 'Strumenti non ufficiali, fatti da un fan. Pokémon e i nomi collegati appartengono ai rispettivi proprietari.',
      langGroup: 'Lingua',
      toolsLabel: 'Strumenti'
    }
  };

  function readStored() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return null;
    }
  }

  function store(lang) {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      // Storage blocked (private mode, disabled cookies): the page still works.
    }
  }

  function supported(lang) {
    return SUPPORTED.indexOf(lang) > -1 ? lang : null;
  }

  function fromBrowser() {
    var lang = (navigator.language || '').slice(0, 2).toLowerCase();
    return lang === 'it' ? 'it' : null;
  }

  function apply(lang) {
    var strings = STRINGS[lang];
    document.documentElement.lang = lang;

    var texts = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < texts.length; i++) {
      texts[i].textContent = strings[texts[i].getAttribute('data-i18n')];
    }
    var labels = document.querySelectorAll('[data-i18n-aria]');
    for (var j = 0; j < labels.length; j++) {
      labels[j].setAttribute('aria-label', strings[labels[j].getAttribute('data-i18n-aria')]);
    }
    var buttons = document.querySelectorAll('[data-lang]');
    for (var k = 0; k < buttons.length; k++) {
      buttons[k].setAttribute('aria-pressed', String(buttons[k].getAttribute('data-lang') === lang));
    }
  }

  function setUrlLang(lang) {
    if (!window.history || !history.replaceState) return;
    var url = new URL(location.href);
    url.searchParams.set('lang', lang);
    history.replaceState(null, '', url);
  }

  var fromUrl = supported(new URLSearchParams(location.search).get('lang'));
  var lang = fromUrl || supported(readStored()) || fromBrowser() || 'en';
  if (fromUrl) store(fromUrl);
  apply(lang);

  document.querySelector('.lang').addEventListener('click', function (event) {
    var button = event.target.closest('[data-lang]');
    if (!button) return;
    var next = button.getAttribute('data-lang');
    store(next);
    setUrlLang(next);
    apply(next);
  });
})();
