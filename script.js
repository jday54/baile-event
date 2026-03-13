(function () {
  'use strict';

  // i18n: translations loaded from translations.js (window.BAILE_TRANSLATIONS)
  const STORAGE_KEY = 'baile-lang';
  const DEFAULT_LANG = 'en';
  const SUPPORTED_LANGS = ['en', 'ja', 'pt'];

  function getLang() {
    var stored = localStorage.getItem(STORAGE_KEY);
    return stored && SUPPORTED_LANGS.indexOf(stored) >= 0 ? stored : DEFAULT_LANG;
  }

  function setLang(lang) {
    if (SUPPORTED_LANGS.indexOf(lang) < 0) return;
    localStorage.setItem(STORAGE_KEY, lang);
    document.documentElement.lang = lang === 'ja' ? 'ja' : lang === 'pt' ? 'pt' : 'en';
  }

  function t(key) {
    var tr = window.BAILE_TRANSLATIONS;
    if (!tr) return key;
    var lang = getLang();
    var obj = tr[lang] || tr[DEFAULT_LANG];
    var parts = key.split('.');
    for (var i = 0; i < parts.length && obj; i++) obj = obj[parts[i]];
    return typeof obj === 'string' ? obj : key;
  }

  function applyTranslations() {
    var lang = getLang();
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      if (!key) return;
      var text = t(key);
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        el.placeholder = text;
      } else {
        el.textContent = text;
      }
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      el.placeholder = t(el.getAttribute('data-i18n-placeholder'));
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-aria');
      if (!key) return;
      if (el.id === 'audio-play' && el.classList.contains('playing')) {
        el.setAttribute('aria-label', t('aria.pause'));
      } else {
        el.setAttribute('aria-label', t(key));
      }
    });
    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-lang') === lang ? 'true' : 'false');
    });
  }

  function initLangSwitcher() {
    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var lang = btn.getAttribute('data-lang');
        setLang(lang);
        applyTranslations();
        renderMerch();
        renderPastEvents();
      });
    });
  }

  setLang(getLang());
  applyTranslations();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLangSwitcher);
  } else {
    initLangSwitcher();
  }

  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      navLinks.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', navLinks.classList.contains('is-open'));
    });

    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        if (window.innerWidth <= 600) {
          navLinks.classList.remove('is-open');
          navToggle.setAttribute('aria-expanded', 'false');
        }
      });
    });
  }

  // Calendar dropdown (links updated when next event loads)
  var nextEventData = null;
  const calendarTrigger = document.getElementById('calendar-trigger');
  const calendarDropdown = document.querySelector('.event-calendar-dropdown');
  const calendarMenu = document.getElementById('calendar-menu');

  function formatIcsDate(iso) {
    if (!iso) return '';
    var m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
    return m ? m[1] + m[2] + m[3] + 'T' + m[4] + m[5] + '00' : '';
  }

  function updateCalendarLinks(data) {
    if (!data || !calendarMenu) return;
    var title = encodeURIComponent(data.venue || 'BAILE');
    var loc = encodeURIComponent(data.calendarLocation || '');
    var genres = (data.genres || '').replace(/ /g, '+');
    var ticketText = 'Tickets: ' + (data.ticketAdv || '') + ' JPY adv / ' + (data.ticketDoor || '') + ' JPY door';
    var ticketLink = data.ticketLink || '';
    var details = genres + '. ' + ticketText + '. ' + ticketLink;
    var startStr = formatIcsDate(data.calendarStart);
    var endStr = formatIcsDate(data.calendarEnd);
    if (!startStr || !endStr) return;
    var st = data.calendarStart ? data.calendarStart.slice(0, 19).replace(/[-:]/g, '').replace('T', 'T') : '';
    var et = data.calendarEnd ? data.calendarEnd.slice(0, 19).replace(/[-:]/g, '').replace('T', 'T') : '';
    var google = document.getElementById('calendar-google');
    var outlook = document.getElementById('calendar-outlook');
    var yahoo = document.getElementById('calendar-yahoo');
    if (google) google.href = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + title + '&dates=' + startStr + '/' + endStr + '&location=' + loc + '&details=' + encodeURIComponent(details);
    if (outlook) outlook.href = 'https://outlook.live.com/calendar/0/action/compose?subject=' + title + '&startdt=' + (data.calendarStart || '').slice(0, 19) + '&enddt=' + (data.calendarEnd || '').slice(0, 19) + '&location=' + loc + '&body=' + encodeURIComponent(details);
    if (yahoo) yahoo.href = 'https://calendar.yahoo.com/?v=60&title=' + title + '&st=' + startStr + '&et=' + endStr + '&in_loc=' + loc + '&desc=' + encodeURIComponent(details);
  }

  if (calendarTrigger && calendarDropdown && calendarMenu) {
    calendarTrigger.addEventListener('click', function (e) {
      e.stopPropagation();
      const isOpen = calendarDropdown.classList.toggle('is-open');
      calendarTrigger.setAttribute('aria-expanded', isOpen);
    });

    document.addEventListener('click', function () {
      calendarDropdown.classList.remove('is-open');
      calendarTrigger.setAttribute('aria-expanded', 'false');
    });

    calendarMenu.addEventListener('click', function (e) {
      e.stopPropagation();
      if (e.target.closest('a')) {
        calendarDropdown.classList.remove('is-open');
        calendarTrigger.setAttribute('aria-expanded', 'false');
      }
    });

    var appleBtn = calendarMenu.querySelector('.event-calendar-ics');
    if (appleBtn) {
      appleBtn.addEventListener('click', function () {
        var d = nextEventData;
        if (!d || !d.calendarStart || !d.calendarEnd) return;
        var startStr = formatIcsDate(d.calendarStart);
        var endStr = formatIcsDate(d.calendarEnd);
        var summary = (d.venue || 'BAILE').replace(/<[^>]*>/g, '');
        var loc = d.calendarLocation || '';
        var genres = d.genres || '';
        var ticketText = 'Tickets: ' + (d.ticketAdv || '') + ' JPY adv / ' + (d.ticketDoor || '') + ' JPY door. ' + (d.ticketLink || '');
        var desc = genres + '. ' + ticketText;
        var ics = [
          'BEGIN:VCALENDAR',
          'VERSION:2.0',
          'PRODID:-//Baile//Event//EN',
          'BEGIN:VEVENT',
          'DTSTART:' + startStr,
          'DTEND:' + endStr,
          'SUMMARY:' + summary,
          'LOCATION:' + loc,
          'DESCRIPTION:' + desc,
          'END:VEVENT',
          'END:VCALENDAR'
        ].join('\r\n');
        var blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'baile-event.ics';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        calendarDropdown.classList.remove('is-open');
        calendarTrigger.setAttribute('aria-expanded', 'false');
      });
    }
  }

  // Next Event (loaded from content/next_event.json)
  function renderNextEvent(data) {
    if (!data) return;
    nextEventData = data;
    var poster = document.getElementById('event-poster');
    var genres = document.getElementById('event-genres');
    var venue = document.getElementById('event-venue');
    var dateEl = document.getElementById('event-date');
    var lineup = document.getElementById('event-lineup');
    var artDir = document.getElementById('event-art-direction');
    var tickets = document.getElementById('event-tickets');
    var ctas = document.getElementById('event-ctas');
    if (poster && data.poster) {
      poster.src = data.poster.indexOf('/') === 0 ? data.poster : data.poster;
      poster.alt = 'Baile event poster - ' + (data.venue || '');
    }
    if (genres) genres.textContent = data.genres || '';
    if (venue) venue.textContent = data.venue || '';
    if (dateEl) dateEl.textContent = data.dateDisplay || '';
    if (lineup && Array.isArray(data.lineup)) {
      lineup.innerHTML = data.lineup.map(function (artist) {
        var instas = Array.isArray(artist.insta) ? artist.insta : (artist.insta ? [{ url: artist.insta }] : []);
        var links = instas.map(function (i) {
          var url = (i && i.url) ? i.url : (typeof i === 'string' ? i : '');
          if (!url) return '';
          var handle = url.split('/').filter(Boolean).pop() || '';
          return '<a href="' + url + '" target="_blank" rel="noopener noreferrer">@' + handle + '</a>';
        }).filter(Boolean).join(' ');
        return '<li>' + (artist.name || '') + (links ? ' ' + links : '') + '</li>';
      }).join('');
    }
    if (artDir && data.artDirection) {
      var ad = data.artDirection;
      var adLink = ad.insta ? '<a href="' + ad.insta + '" target="_blank" rel="noopener noreferrer">' + (ad.name || '') + '</a>' : (ad.name || '');
      artDir.innerHTML = 'Art direction: ' + adLink;
    }
    if (tickets) {
      var adv = data.ticketAdv || '';
      var door = data.ticketDoor || '';
      var note = (data.ticketNote || '').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/@baile\.tyo/g, '<a href="https://www.instagram.com/baile.tyo/" target="_blank" rel="noopener noreferrer">@baile.tyo</a>');
      tickets.innerHTML = '<p><strong>TICKET ' + adv + ' JPY / ' + door + ' JPY door</strong></p><p>前売 ' + adv + '円 / 当日 ' + door + '円</p>' + (note ? '<p>' + note + '</p>' : '');
    }
    if (ctas) {
      var html = '';
      if (data.ticketLink) html += '<a href="' + data.ticketLink + '" class="btn btn-primary" target="_blank" rel="noopener noreferrer">Get Tickets (RA)</a>';
      if (data.instaLink) html += '<a href="' + data.instaLink + '" class="btn btn-secondary" target="_blank" rel="noopener noreferrer">Instagram</a>';
      if (data.mapLink) html += '<a href="' + data.mapLink + '" class="btn btn-secondary" target="_blank" rel="noopener noreferrer">Map</a>';
      ctas.innerHTML = html;
    }
    updateCalendarLinks(data);
  }

  fetch('content/next_event.json')
    .then(function (res) { return res.ok ? res.json() : null; })
    .then(renderNextEvent)
    .catch(function () {});

  // What is Baile (loaded from content/what_is_baile.json)
  var whatIsBaileEl = document.getElementById('what-is-baile-content');
  if (whatIsBaileEl) {
    fetch('content/what_is_baile.json')
      .then(function (res) { return res.ok ? res.json() : {}; })
      .then(function (data) {
        var content = data.content || '';
        if (window.marked && typeof window.marked.parse === 'function') {
          whatIsBaileEl.innerHTML = window.marked.parse(content);
        } else {
          whatIsBaileEl.innerHTML = '<p>' + content.replace(/\n/g, '<br>').replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</p>';
        }
      })
      .catch(function () {});
  }

  // Audio player bar
  const audioPlayBtn = document.getElementById('audio-play');
  const audioShuffleBtn = document.getElementById('audio-shuffle');
  let playlist = [];
  let audio = null;

  function loadPlaylist() {
    return fetch('mp3s/playlist.json')
      .then(function (res) { return res.ok ? res.json() : []; })
      .then(function (tracks) {
        playlist = Array.isArray(tracks) ? tracks.filter(function (t) { return t && t.endsWith('.mp3'); }) : [];
        return playlist;
      })
      .catch(function () { return []; });
  }

  function pickRandomTrack() {
    if (playlist.length === 0) return null;
    return playlist[Math.floor(Math.random() * playlist.length)];
  }

  function playTrack(filename) {
    if (!audio) {
      audio = new Audio();
      audio.addEventListener('ended', function () {
        if (audioPlayBtn) {
          audioPlayBtn.classList.remove('playing');
          audioPlayBtn.setAttribute('aria-label', t('aria.play'));
        }
      });
    }
    audio.src = 'mp3s/' + filename;
    audio.play();
    if (audioPlayBtn) audioPlayBtn.classList.add('playing');
    audioPlayBtn.setAttribute('aria-label', t('aria.pause'));
  }

  function pauseAudio() {
    if (audio) audio.pause();
    if (audioPlayBtn) audioPlayBtn.classList.remove('playing');
    audioPlayBtn.setAttribute('aria-label', t('aria.play'));
  }

  function togglePlayPause() {
    if (playlist.length === 0) return;
    if (audio && !audio.paused) {
      pauseAudio();
    } else {
      var track = pickRandomTrack();
      if (track) playTrack(track);
    }
  }

  function shuffleAndPlay() {
    if (playlist.length === 0) return;
    var track = pickRandomTrack();
    if (track) playTrack(track);
  }

  if (audioPlayBtn && audioShuffleBtn) {
    loadPlaylist().then(function () {
      audioPlayBtn.addEventListener('click', togglePlayPause);
      audioShuffleBtn.addEventListener('click', shuffleAndPlay);
    });
  }

  // Merch catalog (translatable)
  var merchProductsCache = [];
  function renderMerch() {
    var merchGrid = document.getElementById('merch-grid');
    if (!merchGrid || merchProductsCache.length === 0) return;
    merchGrid.innerHTML = merchProductsCache.map(function (p) {
      var name = t('merch.products.' + (p.id || '') + '.name') || p.name || '?';
      var desc = t('merch.products.' + (p.id || '') + '.description') || p.description || '';
      var initial = name.charAt(0);
      var imgEl = p.image
        ? '<div class="merch-card-image" style="background-image:url(\'' + p.image + '\')" role="img" aria-label="' + (name || '') + '"></div>'
        : '<div class="merch-card-image merch-card-placeholder">' + initial + '</div>';
      var link = p.link || 'https://www.instagram.com/baile.tyo/';
      var linkText = p.link ? t('merch.buy') : t('merch.dmToOrder');
      return (
        '<article class="merch-card">' +
          imgEl +
          '<div class="merch-card-body">' +
            '<h3 class="merch-card-name">' + name + '</h3>' +
            (desc ? '<p class="merch-card-description">' + desc + '</p>' : '') +
            (p.price ? '<p class="merch-card-price">' + p.price + ' ' + (p.currency || 'JPY') + '</p>' : '') +
            '<a href="' + link + '" class="merch-card-link" target="_blank" rel="noopener noreferrer">' + linkText + '</a>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  const merchGrid = document.getElementById('merch-grid');
  if (merchGrid) {
    fetch('merch.json')
      .then(function (res) { return res.ok ? res.json() : {}; })
      .then(function (data) {
        var products = Array.isArray(data.products) ? data.products : (Array.isArray(data) ? data : []);
        if (products.length === 0) return;
        merchProductsCache = products;
        renderMerch();
      })
      .catch(function () {});
  }

  // Past events carousel (index.json built by scripts/build-past-events.js)
  var pastEventsCache = [];
  function renderPastEvents() {
    var pastEventsGrid = document.getElementById('past-events-grid');
    if (!pastEventsGrid || pastEventsCache.length === 0) return;
    var prevLabel = t('aria.previous');
    var nextLabel = t('aria.next');
    pastEventsGrid.innerHTML = pastEventsCache.map(function (ev, idx) {
      var slug = ev.slug;
      var d = ev;
      var images = Array.isArray(d.images) ? d.images : [];
      var basePath = 'past_events/' + slug + '/';
      var slidesHtml = images.map(function (img, i) {
        var active = i === 0 ? ' is-active' : '';
        return '<div class="past-event-slide' + active + '" style="background-image:url(\'' + basePath + img + '\')" data-index="' + i + '"></div>';
      }).join('');
      var showBtns = images.length > 1;
      var btnPrevClass = showBtns ? '' : ' is-hidden';
      var btnNextClass = showBtns ? '' : ' is-hidden';
      var labelContent = d.label || (d.date + ' @ ' + d.location);
      var instaIcon = '<svg class="past-event-instagram-icon" viewBox="0 0 24 24" fill="currentColor" width="14" height="14" aria-hidden="true"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>';
      var labelHtml = d.insta
        ? '<a href="' + d.insta + '" target="_blank" rel="noopener noreferrer" class="past-event-label-link">' + labelContent + ' ' + instaIcon + '</a>'
        : labelContent;
      return (
        '<div class="past-event-card" data-carousel-index="' + idx + '">' +
          '<div class="past-event-carousel">' +
            '<div class="past-event-slides">' + slidesHtml + '</div>' +
            '<div class="past-event-carousel-btns">' +
              '<button type="button" class="past-event-carousel-btn' + btnPrevClass + '" aria-label="' + prevLabel + '" data-dir="-1">&#9664;</button>' +
              '<button type="button" class="past-event-carousel-btn' + btnNextClass + '" aria-label="' + nextLabel + '" data-dir="1">&#9654;</button>' +
            '</div>' +
            '<span class="past-event-label">' + labelHtml + '</span>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    pastEventsGrid.querySelectorAll('.past-event-card').forEach(function (card) {
      var carousel = card.querySelector('.past-event-carousel');
      var slides = carousel.querySelectorAll('.past-event-slide');
      var btnPrev = carousel.querySelector('[data-dir="-1"]');
      var btnNext = carousel.querySelector('[data-dir="1"]');
      var count = slides.length;
      var current = 0;

      function go(dir) {
        if (count <= 1) return;
        current = (current + dir + count) % count;
        slides.forEach(function (s, i) {
          s.classList.toggle('is-active', i === current);
        });
      }

      if (btnPrev && !btnPrev.classList.contains('is-hidden')) {
        btnPrev.addEventListener('click', function () { go(-1); });
      }
      if (btnNext && !btnNext.classList.contains('is-hidden')) {
        btnNext.addEventListener('click', function () { go(1); });
      }
    });
  }

  const pastEventsGrid = document.getElementById('past-events-grid');
  if (pastEventsGrid) {
    fetch('past_events/index.json')
      .then(function (res) { return res.ok ? res.json() : []; })
      .then(function (events) {
        if (!Array.isArray(events) || events.length === 0) return;
        pastEventsCache = events;
        renderPastEvents();
      })
      .catch(function () {});
  }
})();
