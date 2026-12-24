/* ==========================================================================
   YMS SOLUTIONS — MAIN INTERACTIONS, NAVIGATION, IST CLOCK, FILTERS & FORMS
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Fixed Navbar Scroll State & Scroll Progress Hairline
     ------------------------------------------------------------------------ */
  const navbar = document.querySelector('.navbar');
  let progressBar = document.querySelector('.navbar__progress');
  if (navbar && !progressBar) {
    progressBar = document.createElement('span');
    progressBar.className = 'navbar__progress';
    progressBar.setAttribute('aria-hidden', 'true');
    navbar.appendChild(progressBar);
  }

  function updateNavbarScroll() {
    if (!navbar) return;
    if (window.scrollY > 18) {
      navbar.classList.add('is-scrolled');
    } else {
      navbar.classList.remove('is-scrolled');
    }
    if (progressBar) {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
      progressBar.style.width = pct.toFixed(2) + '%';
    }
  }
  window.addEventListener('scroll', updateNavbarScroll, { passive: true });
  window.addEventListener('resize', updateNavbarScroll, { passive: true });
  updateNavbarScroll();

  /* ------------------------------------------------------------------------
     2. Desktop Services Dropdown Accessibility
     ------------------------------------------------------------------------ */
  const dropdown = document.querySelector('.nav-dropdown');
  const dropdownTrigger = document.querySelector('.nav-dropdown-trigger');

  if (dropdown && dropdownTrigger) {
    dropdownTrigger.addEventListener('click', function (ev) {
      ev.preventDefault();
      const willOpen = !dropdown.classList.contains('is-open');
      dropdown.classList.toggle('is-open', willOpen);
      dropdownTrigger.setAttribute('aria-expanded', String(willOpen));
    });

    document.addEventListener('click', function (ev) {
      if (!dropdown.contains(ev.target)) {
        dropdown.classList.remove('is-open');
        dropdownTrigger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Full-Screen Mobile Drawer & Services Accordion
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('mobile-menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const accordionBtn = document.getElementById('mobile-services-toggle');
  const accordionWrap = document.getElementById('mobile-services-accordion');

  function setDrawerOpen(open) {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', function () {
      const isOpen = mobileDrawer.classList.contains('is-open');
      setDrawerOpen(!isOpen);
    });

    mobileDrawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setDrawerOpen(false);
      });
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 1024 && mobileDrawer.classList.contains('is-open')) {
        setDrawerOpen(false);
      }
    });
  }

  if (accordionBtn && accordionWrap) {
    accordionBtn.addEventListener('click', function () {
      const next = !accordionWrap.classList.contains('is-open');
      accordionWrap.classList.toggle('is-open', next);
      accordionBtn.setAttribute('aria-expanded', String(next));
    });
  }

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') {
      if (dropdown) {
        dropdown.classList.remove('is-open');
        if (dropdownTrigger) dropdownTrigger.setAttribute('aria-expanded', 'false');
      }
      if (mobileDrawer && mobileDrawer.classList.contains('is-open')) {
        setDrawerOpen(false);
        if (menuToggle) menuToggle.focus();
      }
    }
  });

  /* ------------------------------------------------------------------------
     4. Smooth Anchor Scrolling
     ------------------------------------------------------------------------ */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (ev) {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        ev.preventDefault();
        const navOffset = navbar ? navbar.offsetHeight + 16 : 90;
        const top = targetEl.getBoundingClientRect().top + window.scrollY - navOffset;
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      }
    });
  });

  /* ------------------------------------------------------------------------
     5. Smooth Scroll Reveal Animations (.reveal via IntersectionObserver)
     ------------------------------------------------------------------------ */
  const revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (revealEls.length > 0) {
    const reduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced || !('IntersectionObserver' in window)) {
      revealEls.forEach(function (el) {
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
        { rootMargin: '0px 0px -36px 0px', threshold: 0.06 }
      );

      revealEls.forEach(function (el, idx) {
        if (!el.style.getPropertyValue('--reveal-delay')) {
          el.style.setProperty('--reveal-delay', (idx % 4) * 55 + 'ms');
        }
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.96) {
          el.classList.add('is-visible');
        } else {
          observer.observe(el);
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     5b. Interactive Cursor Spotlight, 3D Card Tilt & Hover Shape Morph
     ------------------------------------------------------------------------ */
  var canTilt =
    window.matchMedia &&
    window.matchMedia('(pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var interactiveCards = document.querySelectorAll('.glass-card--interactive');
  interactiveCards.forEach(function (card) {
    card.addEventListener(
      'pointermove',
      function (ev) {
        var rect = card.getBoundingClientRect();
        var x = ev.clientX - rect.left;
        var y = ev.clientY - rect.top;
        card.style.setProperty('--mx', x + 'px');
        card.style.setProperty('--my', y + 'px');

        if (canTilt && ev.pointerType === 'mouse' && rect.width > 0 && rect.height > 0) {
          var nx = (x / rect.width) * 2 - 1;
          var ny = (y / rect.height) * 2 - 1;
          card.style.setProperty('--rx', (-ny * 4.2).toFixed(2) + 'deg');
          card.style.setProperty('--ry', (nx * 4.2).toFixed(2) + 'deg');
        }
      },
      { passive: true }
    );

    card.addEventListener('pointerenter', function () {
      var hoverShape = card.getAttribute('data-hover-shape');
      if (hoverShape && typeof window.setSparkleShape === 'function') {
        window.setSparkleShape(hoverShape);
      }
    });

    card.addEventListener('pointerleave', function () {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    });
  });

  /* ------------------------------------------------------------------------
     5c. Hero Live Motion Reel (Ken Burns + Auto-Sync to 3D Sparkle Shapes)
     ------------------------------------------------------------------------ */
  const heroReel = document.getElementById('hero-reel');
  if (heroReel) {
    const slides = Array.prototype.slice.call(heroReel.querySelectorAll('.hero-reel__slide'));
    const captionEl = document.getElementById('reel-caption');
    const tagEl = document.getElementById('reel-tag');
    const counterEl = document.getElementById('reel-counter');
    const reelBar = document.getElementById('reel-progress-bar');
    const toggleBtn = document.getElementById('reel-toggle');
    const jumpBtns = Array.prototype.slice.call(document.querySelectorAll('[data-reel-jump]'));
    const DURATION = 4800;
    const reducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let currentIdx = 0;
    let paused = reducedMotion;
    let elapsed = 0;
    let lastTick = performance.now();

    function showSlide(index, syncSparkle, userTriggered) {
      if (slides.length === 0) return;
      currentIdx = ((index % slides.length) + slides.length) % slides.length;
      slides.forEach(function (sl, i) {
        if (i === currentIdx) {
          sl.classList.remove('is-active');
          void sl.offsetWidth;
          sl.classList.add('is-active');
        } else {
          sl.classList.remove('is-active');
        }
      });

      const active = slides[currentIdx];
      if (captionEl) captionEl.textContent = active.getAttribute('data-reel-caption') || '';
      if (tagEl) tagEl.textContent = active.getAttribute('data-reel-tag') || '';
      if (counterEl) {
        counterEl.textContent =
          String(currentIdx + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
      }

      const statGroup = active.getAttribute('data-reel-stat');
      jumpBtns.forEach(function (btn, bi) {
        btn.classList.toggle('is-active', String(bi) === statGroup);
      });

      if (syncSparkle && window.scrollY < 260 && typeof window.setSparkleShape === 'function') {
        const nextShape = active.getAttribute('data-reel-shape');
        if (nextShape) window.setSparkleShape(nextShape, Boolean(userTriggered));
      }
      elapsed = 0;
    }

    jumpBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const idx = parseInt(btn.getAttribute('data-reel-jump') || '0', 10);
        showSlide(idx, true, true);
      });
    });

    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        paused = !paused;
        heroReel.classList.toggle('is-paused', paused);
        toggleBtn.setAttribute('aria-pressed', String(paused));
        toggleBtn.setAttribute('aria-label', paused ? 'Play showcase animation' : 'Pause showcase animation');
        toggleBtn.textContent = paused ? '▶' : '❚❚';
        lastTick = performance.now();
      });
    }

    function reelLoop(now) {
      const dt = Math.min(200, now - lastTick);
      lastTick = now;
      if (!paused && !document.hidden) {
        elapsed += dt;
        if (reelBar) {
          reelBar.style.width = Math.min(100, (elapsed / DURATION) * 100).toFixed(1) + '%';
        }
        if (elapsed >= DURATION) {
          showSlide(currentIdx + 1, true, false);
        }
      }
      requestAnimationFrame(reelLoop);
    }

    heroReel.classList.toggle('is-paused', paused);
    requestAnimationFrame(reelLoop);
  }

  /* ------------------------------------------------------------------------
     6. Live IST Studio Clock in Footer (#ist-time)
     ------------------------------------------------------------------------ */
  const istTimeEl = document.getElementById('ist-time');
  function updateISTClock() {
    if (!istTimeEl) return;
    try {
      const now = new Date();
      const formatted = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      }).format(now);
      istTimeEl.textContent = formatted.toUpperCase() + ' IST';
    } catch (e) {
      const now = new Date();
      istTimeEl.textContent = now.toTimeString().slice(0, 8) + ' IST';
    }
  }
  if (istTimeEl) {
    updateISTClock();
    window.setInterval(updateISTClock, 1000);
  }

  /* ------------------------------------------------------------------------
     7. Product Catalog Filter Tabs (products.html)
     ------------------------------------------------------------------------ */
  const filterBtns = document.querySelectorAll('[data-filter-btn]');
  const productCards = document.querySelectorAll('[data-product-category]');
  const filterCountEl = document.getElementById('catalog-count');

  if (filterBtns.length > 0 && productCards.length > 0) {
    function applyFilter(category) {
      let visibleCount = 0;
      productCards.forEach(function (card) {
        const cat = card.getAttribute('data-product-category');
        const matches = category === 'all' || cat === category;
        card.classList.toggle('is-hidden', !matches);
        if (matches) {
          card.classList.add('is-visible');
          card.classList.remove('is-filter-enter');
          void card.offsetWidth;
          card.classList.add('is-filter-enter');
          visibleCount += 1;
        }
      });

      filterBtns.forEach(function (btn) {
        const active = btn.getAttribute('data-filter-btn') === category;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      if (filterCountEl) {
        filterCountEl.textContent =
          'Showing ' + visibleCount + ' of ' + productCards.length + ' Genuine Product Categories';
      }
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyFilter(btn.getAttribute('data-filter-btn') || 'all');
      });
    });

    // Support URL ?category= filter pre-selection
    const params = new URLSearchParams(window.location.search);
    const initialCat = params.get('category');
    if (initialCat) {
      applyFilter(initialCat);
    } else {
      applyFilter('all');
    }
  }

  /* ------------------------------------------------------------------------
     8. Contact Page Enquiry Form (Prefill + WhatsApp / Mailto Routing)
     ------------------------------------------------------------------------ */
  const enquiryForm = document.getElementById('yms-enquiry-form');
  const formStatus = document.getElementById('form-status');
  const emailRouteBtn = document.getElementById('send-email-btn');

  if (enquiryForm) {
    const params = new URLSearchParams(window.location.search);
    const requestedItem = params.get('product') || params.get('service');
    const topicSelect = document.getElementById('enquiry-topic');
    const messageArea = document.getElementById('enquiry-message');

    if (requestedItem) {
      if (topicSelect) {
        const matchOption = Array.prototype.find.call(topicSelect.options, function (opt) {
          return opt.value.toLowerCase().includes(requestedItem.toLowerCase());
        });
        if (matchOption) {
          topicSelect.value = matchOption.value;
        }
      }
      if (messageArea && !messageArea.value.trim()) {
        messageArea.value =
          'Hello YMS Solutions team, I would like a quote and availability details for: ' +
          requestedItem +
          '.';
      }
    }

    function collectFormData() {
      const name = (document.getElementById('enquiry-name') || {}).value || '';
      const company = (document.getElementById('enquiry-company') || {}).value || '';
      const phone = (document.getElementById('enquiry-phone') || {}).value || '';
      const email = (document.getElementById('enquiry-email') || {}).value || '';
      const topic = (topicSelect || {}).value || 'General IT Enquiry';
      const message = (messageArea || {}).value || '';
      return {
        name: name.trim(),
        company: company.trim(),
        phone: phone.trim(),
        email: email.trim(),
        topic: topic.trim(),
        message: message.trim()
      };
    }

    function showStatus(htmlMsg) {
      if (!formStatus) return;
      formStatus.innerHTML = htmlMsg;
      formStatus.classList.add('is-visible');
    }

    function buildFormattedText(data) {
      return [
        'Hello YMS Solutions,',
        'Name: ' + data.name,
        data.company ? 'Company: ' + data.company : null,
        'Phone: ' + data.phone,
        data.email ? 'Email: ' + data.email : null,
        'Requirement: ' + data.topic,
        'Details: ' + data.message
      ]
        .filter(Boolean)
        .join('\n');
    }

    enquiryForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!enquiryForm.checkValidity()) {
        enquiryForm.reportValidity();
        return;
      }
      const data = collectFormData();
      const text = encodeURIComponent(buildFormattedText(data));
      const waUrl = 'https://wa.me/919629939968?text=' + text;

      window.open(waUrl, '_blank', 'noopener,noreferrer');
      showStatus(
        '<strong>WhatsApp enquiry prepared!</strong> If WhatsApp did not open automatically, <a href="' +
          waUrl +
          '" target="_blank" rel="noopener noreferrer" style="color: var(--electric-cyan); text-decoration: underline;">click here to send on WhatsApp (+91 96299 39968)</a>.'
      );
    });

    if (emailRouteBtn) {
      emailRouteBtn.addEventListener('click', function () {
        if (!enquiryForm.checkValidity()) {
          enquiryForm.reportValidity();
          return;
        }
        const data = collectFormData();
        const subject = encodeURIComponent('[YMS Enquiry] ' + data.topic + ' — ' + data.name);
        const body = encodeURIComponent(buildFormattedText(data));
        const mailUrl =
          'mailto:Sales@ymssolutions.in?cc=sivakumar@ymssolutions.in&subject=' +
          subject +
          '&body=' +
          body;

        window.location.href = mailUrl;
        showStatus(
          '<strong>Email client opened!</strong> Addressed to <code>Sales@ymssolutions.in</code> (CC: <code>sivakumar@ymssolutions.in</code>).'
        );
      });
    }
  }
})();
