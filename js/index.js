(function () {
  'use strict';

  var header = document.querySelector('.site-header');
  var navToggle = document.querySelector('.nav-toggle');
  var navLinks = document.getElementById('nav-links');

  function setMenu(open) {
    if (!navToggle || !navLinks) return;
    navToggle.setAttribute('aria-expanded', String(open));
    navLinks.classList.toggle('is-open', open);
  }

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      setMenu(navToggle.getAttribute('aria-expanded') !== 'true');
    });

    navLinks.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false);
    });

    document.addEventListener('click', function (event) {
      if (navToggle.getAttribute('aria-expanded') !== 'true') return;
      if (!event.target.closest('.nav')) setMenu(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape') return;
      if (navToggle.getAttribute('aria-expanded') !== 'true') return;
      setMenu(false);
      navToggle.focus();
    });
  }

  var scrollProgress = document.querySelector('.scroll-progress');
  var toTop = document.querySelector('.to-top');
  var sectionLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-links a[href^="#"]'));
  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));
  var scrollTicking = false;

  function updateScrollUi() {
    var scrollY = window.scrollY;

    if (header) header.classList.toggle('is-scrolled', scrollY > 8);

    if (scrollProgress) {
      var scrollable = document.documentElement.scrollHeight - window.innerHeight;
      var progress = scrollable > 0 ? Math.min(scrollY / scrollable, 1) : 0;
      scrollProgress.style.transform = 'scaleX(' + progress + ')';
    }

    if (toTop) toTop.classList.toggle('is-visible', scrollY > 600);

    if (sections.length && sectionLinks.length) {
      var current = sections[0].id;
      sections.forEach(function (section) {
        if (section.getBoundingClientRect().top <= 220) current = section.id;
      });

      if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 120) {
        current = sections[sections.length - 1].id;
      }

      sectionLinks.forEach(function (link) {
        var isActive = link.getAttribute('href') === '#' + current;
        link.classList.toggle('is-active', isActive);
        if (isActive) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }
  }

  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(function () {
      updateScrollUi();
      scrollTicking = false;
    });
  }

  updateScrollUi();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', updateScrollUi);

  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!reduceMotion && 'IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    reveals.forEach(function (el) {
      observer.observe(el);
    });

    // Safety net: never leave content hidden if the observer misses something.
    window.setTimeout(function () {
      reveals.forEach(function (el) {
        el.classList.add('is-visible');
      });
    }, 2500);
  } else {
    reveals.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
