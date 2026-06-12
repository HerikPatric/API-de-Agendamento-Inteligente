/* AgendaJá Documentation Hub — Shared JS
   Handles: active nav, theme toggle, back-to-top, scroll-spy, sidebar */
(function () {
  'use strict';

  /* ── Active nav pill (auto-detect by filename) ──────────────── */
  var navMap = {
    'agendaja.html':              'nav-home',
    'diagrama-1-eap.html':        'nav-eap',
    'diagrama-2-gantt.html':      'nav-gantt',
    'diagrama-3-riscos.html':     'nav-riscos',
    'diagrama-4-arquitetura.html':'nav-arq',
    'diagrama-5-er.html':         'nav-er',
    'diagrama-6-fluxo.html':      'nav-fluxo'
  };

  var filename = window.location.pathname.split('/').pop() || 'agendaja.html';
  if (!filename || filename === '') filename = 'agendaja.html';
  var activeId = navMap[filename];
  if (activeId) {
    var activePill = document.getElementById(activeId);
    if (activePill) activePill.classList.add('active');
  }

  /* ── Theme Toggle ──────────────────────────────────────────── */
  var themeBtn = document.getElementById('themeToggle');
  var isDark = true; // dark is always the initial state

  function applyTheme(dark) {
    isDark = dark;
    document.documentElement.setAttribute('data-theme', dark ? '' : 'light');
    if (themeBtn) themeBtn.textContent = dark ? '🌗' : '🌕';
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', function () { applyTheme(!isDark); });
  }

  /* ── Back to Top ───────────────────────────────────────────── */
  var btt = document.getElementById('backToTop');
  if (btt) {
    window.addEventListener('scroll', function () {
      btt.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });
    btt.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ── Sidebar: mobile open/close ────────────────────────────── */
  var sidebar       = document.getElementById('sidebar');
  var sidebarToggle = document.getElementById('sidebarToggle');
  var sidebarClose  = document.getElementById('sidebarClose');
  var sidebarOverlay= document.getElementById('sidebarOverlay');

  function openSidebar() {
    if (sidebar)        sidebar.classList.add('open');
    if (sidebarOverlay) sidebarOverlay.classList.add('visible');
    document.body.style.overflow = 'hidden';
  }
  function closeSidebar() {
    if (sidebar)        sidebar.classList.remove('open');
    if (sidebarOverlay) sidebarOverlay.classList.remove('visible');
    document.body.style.overflow = '';
  }

  if (sidebarToggle)  sidebarToggle.addEventListener('click', openSidebar);
  if (sidebarClose)   sidebarClose.addEventListener('click', closeSidebar);
  if (sidebarOverlay) sidebarOverlay.addEventListener('click', closeSidebar);

  /* ── Section 4 collapsible group ───────────────────────────── */
  var groupToggle = document.querySelector('.sb-group-toggle');
  var sbChildren  = document.querySelector('.sb-children');

  if (groupToggle && sbChildren) {
    groupToggle.addEventListener('click', function (e) {
      var open = sbChildren.classList.contains('open');
      sbChildren.classList.toggle('open', !open);
      groupToggle.classList.toggle('open', !open);
      groupToggle.setAttribute('aria-expanded', String(!open));
    });
  }

  /* ── Scroll-spy (home page only) ───────────────────────────── */
  var sbItems = document.querySelectorAll('[data-section]');
  if (sbItems.length === 0) return;

  /* Collect unique section elements */
  var sectionIds = [];
  var seenIds    = {};
  sbItems.forEach(function (item) {
    var id = item.getAttribute('data-section');
    if (id && !seenIds[id] && document.getElementById(id)) {
      seenIds[id] = true;
      sectionIds.push(id);
    }
  });

  function setActive(id) {
    sbItems.forEach(function (item) {
      item.classList.toggle('active', item.getAttribute('data-section') === id);
    });
    /* Keep group toggle highlighted when any sec-4-x is active */
    if (groupToggle) {
      var inGroup = id && id.indexOf('sec-4') === 0;
      groupToggle.classList.toggle('active', !!inGroup);
      /* Auto-open section 4 sub-list on first activation */
      if (inGroup && sbChildren && !sbChildren.classList.contains('open')) {
        sbChildren.classList.add('open');
        groupToggle.classList.add('open');
        groupToggle.setAttribute('aria-expanded', 'true');
      }
    }
  }

  /* Smooth scroll on sidebar item click */
  sbItems.forEach(function (item) {
    item.addEventListener('click', function (e) {
      var id = item.getAttribute('data-section');
      if (!id) return;
      var target = document.getElementById(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        closeSidebar();
      }
    });
  });

  /* IntersectionObserver scroll-spy */
  if ('IntersectionObserver' in window) {
    var headerH = parseInt(
      getComputedStyle(document.documentElement).getPropertyValue('--header-h') || '56', 10
    );

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, {
      rootMargin: '-' + (headerH + 20) + 'px 0px -55% 0px',
      threshold: 0
    });

    sectionIds.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) observer.observe(el);
    });
  } else {
    /* Fallback for very old browsers */
    window.addEventListener('scroll', function () {
      var current = sectionIds[0] || '';
      sectionIds.forEach(function (id) {
        var el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 100) current = id;
      });
      setActive(current);
    }, { passive: true });
  }

})();
