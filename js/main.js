/**
 * inya apps — Shared Vanilla JavaScript
 * - Accessible mobile navigation drawer
 * - Sticky header scroll shadow
 * - Interactive Service Tab Switcher (ARIA tablist + keyboard arrows)
 * - Progressive scroll reveal (honors prefers-reduced-motion)
 * - Contact form validation
 */

(function () {
  'use strict';

  /* 1. Sticky Header Scroll Elevation */
  const siteHeader = document.querySelector('.site-header');
  if (siteHeader) {
    const syncHeader = function () {
      siteHeader.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    syncHeader();
    window.addEventListener('scroll', syncHeader, { passive: true });
  }

  /* 2. Accessible Mobile Menu Drawer */
  const menuBtn = document.getElementById('mobile-menu-button');
  const mobileMenu = document.getElementById('mobile-menu');
  const iconOpen = document.getElementById('menu-icon-open');
  const iconClose = document.getElementById('menu-icon-close');

  function setMenuOpen(isOpen) {
    if (!menuBtn || !mobileMenu) return;
    menuBtn.setAttribute('aria-expanded', String(isOpen));
    menuBtn.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    mobileMenu.classList.toggle('hidden', !isOpen);
    if (iconOpen) iconOpen.classList.toggle('hidden', isOpen);
    if (iconClose) iconClose.classList.toggle('hidden', !isOpen);
  }

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', function () {
      const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!expanded);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuBtn.focus();
      }
    });

    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMenuOpen(false);
      });
    });
  }

  /* 3. Interactive Services Tab Switcher (Accessible ARIA Tabs) */
  const tabButtons = Array.from(document.querySelectorAll('[data-service-tab]'));
  const tabPanels = Array.from(document.querySelectorAll('[data-service-panel]'));

  if (tabButtons.length > 0 && tabPanels.length > 0) {
    function activateTab(targetId) {
      tabButtons.forEach(function (btn) {
        const isActive = btn.getAttribute('data-service-tab') === targetId;
        btn.setAttribute('aria-selected', String(isActive));
        btn.setAttribute('tabindex', isActive ? '0' : '-1');
      });

      tabPanels.forEach(function (panel) {
        const isActive = panel.getAttribute('data-service-panel') === targetId;
        panel.classList.toggle('hidden', !isActive);
      });
    }

    tabButtons.forEach(function (btn, idx) {
      btn.addEventListener('click', function () {
        activateTab(btn.getAttribute('data-service-tab'));
      });

      btn.addEventListener('keydown', function (event) {
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault();
          const dir = event.key === 'ArrowRight' ? 1 : -1;
          const nextIdx = (idx + dir + tabButtons.length) % tabButtons.length;
          tabButtons[nextIdx].focus();
          activateTab(tabButtons[nextIdx].getAttribute('data-service-tab'));
        }
      });
    });
  }

  /* 4. Progressive Scroll Reveal */
  const revealItems = document.querySelectorAll('.reveal');
  const prefersReducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (revealItems.length > 0) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealItems.forEach(function (el) {
        el.classList.add('is-visible');
      });
    } else {
      const observer = new IntersectionObserver(
        function (entries, obs) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
      );

      revealItems.forEach(function (el) {
        observer.observe(el);
      });
    }
  }

  /* 5. Contact Form Validation & Mailto / Formspree Handling */
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    const feedback = document.getElementById('contact-feedback');
    const nameInput = document.getElementById('contact-name');
    const emailInput = document.getElementById('contact-email');
    const topicInput = document.getElementById('contact-topic');
    const messageInput = document.getElementById('contact-message');

    function showFeedback(text, isError) {
      if (!feedback) return;
      feedback.textContent = text;
      feedback.classList.remove(
        'hidden',
        'bg-red-50', 'text-red-800', 'border-red-200',
        'bg-emerald-50', 'text-emerald-900', 'border-emerald-200'
      );
      if (isError) {
        feedback.classList.add('bg-red-50', 'text-red-800', 'border-red-200');
      } else {
        feedback.classList.add('bg-emerald-50', 'text-emerald-900', 'border-emerald-200');
      }
    }

    contactForm.addEventListener('submit', function (event) {
      const name = nameInput ? nameInput.value.trim() : '';
      const email = emailInput ? emailInput.value.trim() : '';
      const topic = topicInput ? topicInput.value.trim() : 'General Enquiry';
      const message = messageInput ? messageInput.value.trim() : '';
      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!name) {
        event.preventDefault();
        showFeedback('Please enter your name before submitting.', true);
        if (nameInput) nameInput.focus();
        return;
      }

      if (!emailValid) {
        event.preventDefault();
        showFeedback('Please enter a valid email address.', true);
        if (emailInput) emailInput.focus();
        return;
      }

      if (message.length < 10) {
        event.preventDefault();
        showFeedback('Please include a brief message (at least 10 characters).', true);
        if (messageInput) messageInput.focus();
        return;
      }

      const action = (contactForm.getAttribute('action') || '').trim();
      if (action && action.indexOf('https://formspree.io/f/') === 0 && action.indexOf('REPLACE') === -1) {
        return;
      }

      event.preventDefault();
      const recipient = (contactForm.getAttribute('data-mailto') || '').trim();
      if (recipient) {
        const subject = encodeURIComponent('[inya apps] ' + topic + ' — ' + name);
        const body = encodeURIComponent(
          'Name: ' + name + '\nEmail: ' + email + '\nTopic: ' + topic + '\n\n' + message
        );
        window.location.href = 'mailto:' + recipient + '?subject=' + subject + '&body=' + body;
        showFeedback('Opening your email client to send your message to inya apps.', false);
      } else {
        showFeedback(
          'Message validated. Connect your Formspree endpoint or email in contact/index.html to receive live enquiries.',
          false
        );
      }
    });
  }
  /* 6. inya apps -> INYA -> Innovation. Never. Yields. Anything. Reveal */
  const taglineEl = document.getElementById('inya-tagline-reveal');
  if (taglineEl) {
    if (prefersReducedMotion) {
      taglineEl.setAttribute('data-phase', 'expanded');
    } else {
      let timers = [];

      function clearSequence() {
        timers.forEach(function (id) { window.clearTimeout(id); });
        timers = [];
      }

      function runTaglineSequence() {
        clearSequence();
        taglineEl.setAttribute('data-phase', 'brand');

        // Step 1: Isolate "INYA" by folding away "Apps"
        timers.push(window.setTimeout(function () {
          taglineEl.setAttribute('data-phase', 'acronym');
        }, 1100));

        // Step 2: Reveal I -> Innovation., N -> Never., Y -> Yields., A -> Anything.
        timers.push(window.setTimeout(function () {
          taglineEl.setAttribute('data-phase', 'expanded');
        }, 1700));

        // Step 3: Hold cleanly, then gently fold back and replay
        timers.push(window.setTimeout(function () {
          runTaglineSequence();
        }, 8200));
      }

      runTaglineSequence();
      taglineEl.addEventListener('click', runTaglineSequence);
    }
  }
})();
