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

  /* 1. Sticky Header Scroll Elevation + Subtle Reading Progress Bar */
  const siteHeader = document.querySelector('.site-header');
  const progressBar = document.createElement('div');
  progressBar.className = 'scroll-progress';
  progressBar.setAttribute('aria-hidden', 'true');
  document.body.prepend(progressBar);

  function syncScrollUI() {
    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', window.scrollY > 12);
    }
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)) : 0;
    progressBar.style.width = pct + '%';
  }
  syncScrollUI();
  window.addEventListener('scroll', syncScrollUI, { passive: true });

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

    // Smart UX: clicking a hero quick-card jumps to #services and opens its matching tab
    document.querySelectorAll('[data-jump-tab]').forEach(function (link) {
      link.addEventListener('click', function () {
        const targetTab = link.getAttribute('data-jump-tab');
        if (targetTab) activateTab(targetTab);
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

  /* 5. Contact Form Validation & Google Sheets / Formspree / Mailto Submission */
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    const feedback = document.getElementById('contact-feedback');
    const nameInput = document.getElementById('contact-name');
    const emailInput = document.getElementById('contact-email');
    const topicInput = document.getElementById('contact-topic');
    const messageInput = document.getElementById('contact-message');
    const honeypotInput = contactForm.querySelector('input[name="_gotcha"]');
    const submitBtn = document.getElementById('contact-submit-btn') || contactForm.querySelector('button[type="submit"]');
    const submitLabel = document.getElementById('contact-submit-label');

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

    function setSubmitting(isSending) {
      if (submitBtn) submitBtn.disabled = isSending;
      if (submitLabel) submitLabel.textContent = isSending ? 'Sending...' : 'Send Message';
    }

    contactForm.addEventListener('submit', function (event) {
      // Silently ignore spam bot submissions that fill the hidden honeypot
      if (honeypotInput && honeypotInput.value.trim() !== '') {
        event.preventDefault();
        return;
      }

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

      // 1) Google Sheets via Google Apps Script Web App URL (data-sheet-url)
      const sheetUrl = (contactForm.getAttribute('data-sheet-url') || '').trim();
      if (sheetUrl && sheetUrl.indexOf('https://script.google.com/macros/s/') === 0) {
        event.preventDefault();
        setSubmitting(true);

        const payload = new URLSearchParams();
        payload.append('timestamp', new Date().toISOString());
        payload.append('name', name);
        payload.append('email', email);
        payload.append('topic', topic);
        payload.append('message', message);
        payload.append('source', window.location.href);

        fetch(sheetUrl, {
          method: 'POST',
          mode: 'no-cors',
          body: payload
        })
          .then(function () {
            contactForm.reset();
            showFeedback('Thank you! Your message has been sent and saved. We will reply shortly.', false);
          })
          .catch(function () {
            showFeedback('Could not send right now. Please check your internet connection and try again.', true);
          })
          .finally(function () {
            setSubmitting(false);
          });
        return;
      }

      // 2) Optional Formspree fallback
      const action = (contactForm.getAttribute('action') || '').trim();
      if (action && action.indexOf('https://formspree.io/f/') === 0 && action.indexOf('REPLACE') === -1) {
        return;
      }

      // 3) Optional Mailto fallback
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
          'Message validated. Paste your Google Apps Script Web App URL into data-sheet-url in contact/index.html to save enquiries directly to Google Sheets.',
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

  /* 7. Blog Category Filter (Progressive Enhancement — All Articles Stay in HTML for SEO) */
  const blogFilterButtons = Array.from(document.querySelectorAll('[data-blog-filter]'));
  const blogCards = Array.from(document.querySelectorAll('[data-blog-category]'));

  if (blogFilterButtons.length > 0 && blogCards.length > 0) {
    blogFilterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const selected = btn.getAttribute('data-blog-filter') || 'all';
        blogFilterButtons.forEach(function (b) {
          const active = b === btn;
          b.setAttribute('aria-pressed', String(active));
          b.classList.toggle('bg-brand-navy', active);
          b.classList.toggle('text-white', active);
          b.classList.toggle('border-brand-navy', active);
          b.classList.toggle('bg-white', !active);
          b.classList.toggle('text-brand-slate', !active);
          b.classList.toggle('border-slate-200', !active);
        });

        blogCards.forEach(function (card) {
          const cat = card.getAttribute('data-blog-category') || '';
          const match = selected === 'all' || cat === selected;
          card.classList.toggle('hidden', !match);
        });
      });
    });
  }

  /* 8. Smart Kuberly App Install Banner & Android Deep Links (Open App -> Play Store Fallback + Play Referrer UTM) */
  const KUBERLY_PKG = 'com.inyaapps.kuberly';
  const KUBERLY_DEEP_PATH = 'inyaapps.github.io/kuberly/';
  const PLAY_HTTPS_BASE = 'https://play.google.com/store/apps/details?id=' + KUBERLY_PKG + '&hl=en_IN';
  const isAndroid = /Android/i.test(navigator.userAgent || '');

  function buildPlayUrlWithUtm(baseUrl, medium, campaign) {
    const cleanBase = baseUrl || PLAY_HTTPS_BASE;
    if (cleanBase.indexOf('referrer=') !== -1) {
      return cleanBase;
    }
    const utmParams =
      'utm_source=inyaapps_web&utm_medium=' +
      encodeURIComponent(medium || 'web_cta') +
      '&utm_campaign=' +
      encodeURIComponent(campaign || 'kuberly_download');
    return cleanBase + (cleanBase.indexOf('?') !== -1 ? '&' : '?') + 'referrer=' + encodeURIComponent(utmParams);
  }

  const PLAY_BANNER_HTTPS = buildPlayUrlWithUtm(PLAY_HTTPS_BASE, 'install_banner', 'kuberly_install_banner');

  /**
   * Builds an Android Chrome Intent URI that:
   * 1. Opens the installed Kuberly app directly (when com.inyaapps.kuberly is installed & handles the deep link)
   * 2. Automatically falls back to the Google Play Store listing (preserving Play Install Referrer UTMs) if not installed.
   */
  function buildAndroidDeepLink(fallbackUrl, medium, campaign) {
    const fallbackWithUtm = buildPlayUrlWithUtm(fallbackUrl, medium, campaign);
    const encodedFallback = encodeURIComponent(fallbackWithUtm);
    return (
      'intent://' + KUBERLY_DEEP_PATH +
      '#Intent;scheme=https;action=android.intent.action.VIEW;' +
      'category=android.intent.category.BROWSABLE;' +
      'package=' + KUBERLY_PKG + ';' +
      'S.browser_fallback_url=' + encodedFallback + ';end'
    );
  }

  // Upgrade all Play Store links with Play Referrer UTMs (and open-app-first Android deep link)
  function bindDeepLink(anchor, medium, campaign) {
    if (!anchor) return;
    const httpsHref = buildPlayUrlWithUtm(anchor.getAttribute('href') || PLAY_BANNER_HTTPS, medium, campaign);
    const intentUrl = buildAndroidDeepLink(httpsHref, medium, campaign);
    anchor.setAttribute('data-deep-link', intentUrl);
    if (isAndroid) {
      anchor.setAttribute('href', intentUrl);
      anchor.removeAttribute('target');
    } else {
      anchor.setAttribute('href', httpsHref);
    }
  }

  document.querySelectorAll('a[href*="play.google.com/store/apps/details?id=' + KUBERLY_PKG + '"]').forEach(function (link) {
    bindDeepLink(link, 'page_cta', 'kuberly_website');
  });

  // Render dismissible Smart App Install Banner (skip on /kuberly/ showcase page itself)
  const isKuberlyPage = !!document.getElementById('main-deck') || /\/kuberly(\/|$)/i.test(window.location.pathname || '');
  const bannerDismissedKey = 'inya_kuberly_banner_dismissed';
  let isDismissed = false;
  try {
    isDismissed = window.sessionStorage.getItem(bannerDismissedKey) === '1';
  } catch (e) {
    isDismissed = false;
  }

  if (!isKuberlyPage && !isDismissed && siteHeader) {
    const mainScript = document.querySelector('script[src*="js/main.js"]');
    const scriptSrc = mainScript ? mainScript.getAttribute('src') : './js/main.js';
    const rootPrefix = scriptSrc.replace(/js\/main\.js.*$/, '');

    const banner = document.createElement('aside');
    banner.id = 'kuberly-install-banner';
    banner.className = 'kuberly-app-banner';
    banner.setAttribute('aria-label', 'Install Kuberly Android App');
    banner.innerHTML =
      '<div class="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-2 sm:gap-3">' +
      '<div class="flex items-center gap-2.5 sm:gap-3 min-w-0">' +
      '<img src="' + rootPrefix + 'assets/kuberly/icon.webp" alt="Kuberly App Icon" width="36" height="36" ' +
      'class="kuberly-banner-icon w-9 h-9 rounded-xl bg-white p-0.5 shrink-0 shadow-sm" />' +
      '<div class="min-w-0">' +
      '<div class="flex items-center gap-2">' +
      '<span class="text-sm font-bold text-white tracking-tight whitespace-nowrap">Kuberly</span>' +
      '<span class="hidden sm:inline-flex px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/30 text-[10px] font-bold uppercase tracking-wider text-emerald-300 shrink-0">Free App</span>' +
      '</div>' +
      '<p class="text-[11px] sm:text-xs text-slate-300 truncate">' +
      '<span class="sm:hidden">Free on Google Play</span>' +
      '<span class="hidden sm:inline">AI Smart Expense Tracker, Monthly Budgets, SIPs &amp; PDF Reports on Android</span>' +
      '</p>' +
      '</div>' +
      '</div>' +
      '<div class="flex items-center gap-1.5 sm:gap-2 shrink-0">' +
      '<a href="' + rootPrefix + 'kuberly/" ' +
      'class="focus-on-dark hidden md:inline-flex items-center justify-center px-3.5 min-h-[36px] rounded-full border border-white/20 text-white hover:bg-white/10 text-xs font-semibold transition-colors whitespace-nowrap">' +
      'Explore' +
      '</a>' +
      '<a id="kuberly-banner-install-btn" href="' + PLAY_BANNER_HTTPS + '" target="_blank" rel="noopener noreferrer" ' +
      'class="kuberly-install-cta focus-on-dark inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 min-h-[36px] rounded-full bg-white hover:bg-slate-100 text-[#06172B] text-xs sm:text-sm font-bold shadow-sm whitespace-nowrap">' +
      '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
      '<path d="M3.609 1.814L13.792 12 3.61 22.186a1.97 1.97 0 0 1-.61-1.436V3.25c0-.558.234-1.061.609-1.436zm11.24 11.24l2.755 2.755-11.24 6.422 8.485-9.177zm3.896-2.226c.77.44.77 1.904 0 2.344l-1.93 1.103-3.025-3.025 3.025-3.025 1.93 1.103zM6.364 1.769l11.24 6.422-2.755 2.755-8.485-9.177z"/>' +
      '</svg>' +
      '<span>Install Now</span>' +
      '</a>' +
      '<button id="kuberly-banner-close" type="button" aria-label="Dismiss Kuberly install banner" ' +
      'class="focus-on-dark inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full text-slate-300 hover:text-white hover:bg-white/10 transition-colors shrink-0">' +
      '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<line x1="18" y1="6" x2="6" y2="18"></line>' +
      '<line x1="6" y1="6" x2="18" y2="18"></line>' +
      '</svg>' +
      '</button>' +
      '</div>' +
      '</div>';

    siteHeader.parentNode.insertBefore(banner, siteHeader);
    document.body.classList.add('has-bottom-app-banner');

    const installBtn = document.getElementById('kuberly-banner-install-btn');
    bindDeepLink(installBtn, 'install_banner', 'kuberly_install_banner');

    const closeBtn = document.getElementById('kuberly-banner-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        try {
          window.sessionStorage.setItem(bannerDismissedKey, '1');
        } catch (e) { }
        document.body.classList.remove('has-bottom-app-banner');
        if (prefersReducedMotion) {
          banner.hidden = true;
          return;
        }
        banner.classList.add('is-dismissing');
        window.setTimeout(function () {
          banner.hidden = true;
        }, 280);
      });
    }
  }
})();
