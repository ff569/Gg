(function () {
  'use strict';

  var preloader = document.getElementById('preloader');
  var header = document.getElementById('header');
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');
  var toTop = document.getElementById('toTop');
  var toast = document.getElementById('toast');
  var form = document.getElementById('lead-form');

  /* ---------- Preloader (once per session) ---------- */
  var seen = localStorage.getItem('chernila_preloader');
  function hidePreloader() {
    preloader.classList.add('is-done');
    localStorage.setItem('chernila_preloader', '1');
  }
  if (seen) {
    preloader.classList.add('is-done');
  } else if (document.readyState === 'complete') {
    setTimeout(hidePreloader, 600);
  } else {
    window.addEventListener('load', function () {
      setTimeout(hidePreloader, 600);
    });
    setTimeout(hidePreloader, 3000);
  }

  /* ---------- Sticky header ---------- */
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 40);
    toTop.hidden = y < 600;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Burger ---------- */
  burger.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    burger.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
  });
  nav.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      nav.classList.remove('is-open');
      burger.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });

  /* ---------- Smooth scroll ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var id = link.getAttribute('href');
      if (id === '#') return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  /* ---------- To top ---------- */
  toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- Toast ---------- */
  var toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 2600);
  }

  /* ---------- Copy contacts ---------- */
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          showToast('Скопировано: ' + text);
        }).catch(function () {
          showToast(text);
        });
      } else {
        showToast(text);
      }
    });
  });

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0, rootMargin: '0px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
    setTimeout(function () {
      revealEls.forEach(function (el) { el.classList.add('is-visible'); });
    }, 2500);
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Counter animation ---------- */
  var counters = document.querySelectorAll('[data-count]');
  function animateCounter(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var duration = 1600;
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var val = target * eased;
      el.textContent = decimals > 0 ? val.toFixed(decimals) : Math.round(val).toString();
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          co.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { co.observe(el); });
  } else {
    counters.forEach(function (el) {
      el.textContent = el.getAttribute('data-count');
    });
  }

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll('.faq__q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var expanded = btn.getAttribute('aria-expanded') === 'true';
      var answer = btn.nextElementSibling;

      document.querySelectorAll('.faq__q').forEach(function (other) {
        if (other !== btn) {
          other.setAttribute('aria-expanded', 'false');
          other.nextElementSibling.style.maxHeight = null;
        }
      });

      btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      answer.style.maxHeight = expanded ? null : answer.scrollHeight + 'px';
    });
  });

  /* ---------- Form validation ---------- */
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameInput = document.getElementById('name');
      var phoneInput = document.getElementById('phone');
      var nameError = document.getElementById('name-error');
      var phoneError = document.getElementById('phone-error');
      var valid = true;

      [nameInput, phoneInput].forEach(function (input) {
        input.closest('.form__field').classList.remove('has-error');
      });
      nameError.textContent = '';
      phoneError.textContent = '';

      if (!nameInput.value.trim()) {
        nameError.textContent = 'Напиши, как к тебе обращаться';
        nameInput.closest('.form__field').classList.add('has-error');
        valid = false;
      }
      var phoneVal = phoneInput.value.trim();
      if (!phoneVal) {
        phoneError.textContent = 'Оставь телефон или почту';
        phoneInput.closest('.form__field').classList.add('has-error');
        valid = false;
      } else if (!/^[+\d][\d\s()\-]{6,}$/.test(phoneVal) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(phoneVal)) {
        phoneError.textContent = 'Похоже, в контакте опечатка';
        phoneInput.closest('.form__field').classList.add('has-error');
        valid = false;
      }

      if (valid) {
        showToast('Заявка отправлена. Свяжемся в течение дня.');
        form.reset();
      }
    });
  }

})();
