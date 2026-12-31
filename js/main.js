/**
 * MUHAMMAD RIDHA IRSYAD — PORTFOLIO JAVASCRIPT
 * Senior Graphic Designer & Visual Specialist Portfolio
 */

// ── Toast Notification Utility ──
let toastTimer;
let notificationAudioContext;
const notificationAudioBuffers = new Map();

function prepareNotificationSound() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    const context = notificationAudioContext ??= new AudioContext();
    const ready = context.resume().catch(() => {});
    return async (outcome) => {
      try {
        await ready;
        if (context.state !== 'running') return;

        if (!notificationAudioBuffers.has(outcome)) {
          const buffer = fetch(`assets/notification-${outcome}.wav`)
            .then(response => {
              if (!response.ok) throw new Error('Notification sound could not be loaded.');
              return response.arrayBuffer();
            })
            .then(data => context.decodeAudioData(data))
            .catch(() => {
              notificationAudioBuffers.delete(outcome);
            });
          notificationAudioBuffers.set(outcome, buffer);
        }

        const buffer = await notificationAudioBuffers.get(outcome);
        if (!buffer) return;
        const source = context.createBufferSource();
        const volume = context.createGain();
        volume.gain.value = 1.25;
        source.buffer = buffer;
        source.connect(volume);
        volume.connect(context.destination);
        source.start();
      } catch {
        // Notifications still work when audio is unavailable.
      }
    };
  } catch {
    // Notifications still work when audio is unavailable.
  }
}

function showToast(message) {
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toast-msg');
  if (!toast || !toastMsg) return;

  toastMsg.textContent = message;
  toast.classList.remove('translate-y-20', 'opacity-0');
  toast.classList.add('translate-y-0', 'opacity-100');

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('translate-y-0', 'opacity-100');
    toast.classList.add('translate-y-20', 'opacity-0');
  }, 3500);
}

// ── 1. Sticky Navbar & Scroll Spy ──
function initNavbarAndScrollSpy() {
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  if (!navbar) return;

  function handleScroll() {
    if (window.scrollY > 40) {
      navbar.classList.add('shadow-lg', 'border-dark-border/80');
      navbar.classList.remove('border-dark-border/40');
    } else {
      navbar.classList.remove('shadow-lg', 'border-dark-border/80');
      navbar.classList.add('border-dark-border/40');
    }

    // Scroll spy
    let current = '';
    const scrollPosition = window.pageYOffset + 200;

    sections.forEach((section) => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach((link) => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', handleScroll);
  handleScroll(); // Initial check on load
}

function initThemeToggle() {
  const toggle = document.getElementById('theme-toggle');
  if (!toggle) return;

  const root = document.documentElement;
  toggle.setAttribute('aria-pressed', String(root.dataset.theme === 'light'));
  let activeTransition;

  toggle.addEventListener('click', () => {
    function changeTheme() {
      const lightMode = root.dataset.theme === 'dark';
      root.dataset.theme = lightMode ? 'light' : 'dark';
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', lightMode ? '#F3F9F9' : '#080B11');
      document.dispatchEvent(new Event('portfolio-theme-change'));
      toggle.setAttribute('aria-pressed', String(lightMode));
    }

    if (!document.startViewTransition ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      changeTheme();
      return;
    }
    if (activeTransition) {
      activeTransition.skipTransition();
      activeTransition.updateCallbackDone.then(changeTheme);
      return;
    }

    const bounds = toggle.getBoundingClientRect();
    const x = bounds.left + bounds.width / 2;
    const y = bounds.top + bounds.height / 2;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const transition = document.startViewTransition(changeTheme);
    activeTransition = transition;
    transition.ready.then(() => {
      root.animate(
        {
          clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`]
        },
        { duration: 500, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(() => {
      // A skipped transition still applies the theme change.
    });
    transition.finished.finally(() => {
      activeTransition = undefined;
    });
  });
}

function initExperienceTimeline() {
  const track = document.querySelector('#experience .timeline-track');
  if (!track) return;

  const timeline = track.parentElement;
  const nodes = Array.from(timeline.querySelectorAll('.timeline-node-l, .timeline-node-r'));
  if (nodes.length < 2) return;

  function updateTrack() {
    const timelineTop = timeline.getBoundingClientRect().top;
    const firstNode = nodes[0].getBoundingClientRect();
    if (!firstNode.height) return;
    timeline.style.setProperty('--timeline-right-offset', `${firstNode.bottom - timelineTop}px`);

    const centers = nodes.map(node => {
      const bounds = node.getBoundingClientRect();
      return bounds.top + bounds.height / 2;
    });
    const first = Math.min(...centers);
    const last = Math.max(...centers);
    track.style.setProperty('--timeline-start', `${first - timelineTop}px`);
    track.style.setProperty('--timeline-length', `${last - first}px`);
  }

  const observer = new ResizeObserver(updateTrack);
  observer.observe(timeline);
  nodes.forEach(node => observer.observe(node.parentElement));
  updateTrack();
}

// ── 2. Mobile Menu Toggle ──
function initMobileMenu() {
  const mobileToggle = document.getElementById('mobile-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

  if (mobileToggle && mobileMenu) {
    function setMenuOpen(open) {
      mobileMenu.classList.toggle('hidden', !open);
      mobileToggle.setAttribute('aria-expanded', String(open));
      mobileToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }

    mobileToggle.addEventListener('click', () => {
      setMenuOpen(mobileMenu.classList.contains('hidden'));
    });

    mobileNavLinks.forEach((link) => {
      link.addEventListener('click', () => {
        setMenuOpen(false);
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && mobileToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        mobileToggle.focus();
      }
    });
  }
}

// ── 3. Portfolio filtering and horizontal navigation ──
function initPortfolio() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const portfolioItems = document.querySelectorAll('.portfolio-item');
  const track = document.getElementById('portfolio-grid');
  const previous = document.getElementById('portfolio-prev');
  const next = document.getElementById('portfolio-next');
  if (!track || !previous || !next) return;

  function updateArrows() {
    previous.disabled = track.scrollLeft <= 1;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
  }

  function scrollProject(direction) {
    const card = track.querySelector('.show-item');
    if (!card) return;
    const step = card.offsetWidth + parseFloat(getComputedStyle(track).columnGap);
    track.scrollBy({
      left: direction * step,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    });
  }

  function selectCategory(filter) {
    filterBtns.forEach((btn) => {
      const active = btn.dataset.filter === filter;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    portfolioItems.forEach((item) => {
      const visible = filter === 'all' || item.dataset.category === filter;
      item.classList.toggle('hidden-item', !visible);
      item.classList.toggle('show-item', visible);
    });
    track.scrollLeft = 0;
    updateArrows();
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => selectCategory(btn.dataset.filter));
  });
  previous.addEventListener('click', () => scrollProject(-1));
  next.addEventListener('click', () => scrollProject(1));
  track.addEventListener('scroll', updateArrows, { passive: true });
  new ResizeObserver(updateArrows).observe(track);

  // Load custom thumbnail images if data-thumbnail attribute is present
  portfolioItems.forEach((item) => {
    const thumbUrl = item.getAttribute('data-thumbnail');
    if (thumbUrl) {
      const thumbBox = item.querySelector('.aspect-\\[3\\/2\\]');
      if (thumbBox) {
        const img = document.createElement('img');
        img.loading = 'lazy';
        img.decoding = 'async';
        const updateThumbnail = () => {
          img.src = document.documentElement.dataset.theme === 'light'
            ? item.dataset.thumbnailLight || thumbUrl
            : thumbUrl;
        };
        document.addEventListener('portfolio-theme-change', updateThumbnail);
        updateThumbnail();
        img.alt = item.getAttribute('data-title') || 'Project Thumbnail';
        img.className = 'w-full h-full object-cover absolute inset-0 z-0 transition-transform duration-500 ease-out group-hover:scale-[1.03]';
        img.onerror = () => img.remove();
        thumbBox.prepend(img);
      }
    }
  });

  selectCategory('all');
}

// ── 4. Shared Modal Behavior & Interactive Modals ──
function bindModalBehavior(modal, closeBtn) {
  if (!modal) return null;

  function open() {
    if (!document.querySelector('[aria-modal="true"]:not(.hidden)')) {
      const root = document.documentElement;
      const scrollbarWidth = window.innerWidth - root.clientWidth;
      root.style.setProperty('--modal-scrollbar-width', `${scrollbarWidth}px`);
    }

    modal.classList.remove('hidden');
    setTimeout(() => {
      modal.classList.remove('opacity-0');
      const dialog = modal.querySelector('[class*="max-w-"]');
      if (dialog) {
        dialog.classList.remove('scale-95');
        dialog.classList.add('scale-100');
      }
    }, 10);

    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  function close() {
    modal.classList.add('opacity-0');
    const dialog = modal.querySelector('[class*="max-w-"]');
    if (dialog) {
      dialog.classList.remove('scale-100');
      dialog.classList.add('scale-95');
    }
    setTimeout(() => {
      if (modal.classList.contains('hidden')) return;
      modal.classList.add('hidden');

      if (!document.querySelector('[aria-modal="true"]:not(.hidden)') &&
          window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
        document.documentElement.animate(
          { '--page-scrollbar-reveal': ['0%', '100%'] },
          { duration: 240, easing: 'ease-out' },
        );
      }
    }, 300);
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', close);
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      close();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
      close();
    }
  });

  return { open };
}

function initModal() {
  const modal = document.getElementById('project-modal');
  const closeModalBtn = document.getElementById('close-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalYear = document.getElementById('modal-year');
  const modalClient = document.getElementById('modal-client');
  const modalDesc = document.getElementById('modal-desc');
  const modalImage = document.getElementById('modal-image');
  const modalImagePlaceholder = document.getElementById('modal-image-placeholder');
  const projectCards = document.querySelectorAll('.portfolio-item');

  const controls = bindModalBehavior(modal, closeModalBtn);
  if (!controls) return;

  function openModal(card) {
    const title = card.getAttribute('data-title') || 'Project Title';
    const year = card.getAttribute('data-year') || '2023';
    const client = card.getAttribute('data-client') || 'Client';
    const desc = card.getAttribute('data-desc') || '';
    const detailImage = card.getAttribute('data-detail-image');

    // ── Fill text fields ──
    if (modalTitle) modalTitle.textContent = title;
    if (modalYear) modalYear.textContent = year;
    if (modalClient) modalClient.textContent = client;
    if (modalDesc) modalDesc.textContent = desc;

    // ── Handle project detail image (900x650) ──
    if (detailImage && modalImage) {
      modalImage.src = detailImage;
      modalImage.alt = title;
      modalImage.style.display = 'block';
      if (modalImagePlaceholder) modalImagePlaceholder.style.display = 'none';

      // On image load error: hide image, show placeholder
      modalImage.onerror = () => {
        modalImage.style.display = 'none';
        if (modalImagePlaceholder) modalImagePlaceholder.style.display = 'flex';
      };
    } else {
      if (modalImage) modalImage.style.display = 'none';
      if (modalImagePlaceholder) modalImagePlaceholder.style.display = 'flex';
    }

    // ── Scroll content area to top ──
    const scrollable = modal.querySelector('.overflow-y-auto');
    if (scrollable) scrollable.scrollTop = 0;

    controls.open();
  }

  projectCards.forEach((card) => {
    card.addEventListener('click', () => {
      openModal(card);
    });
  });
}

function initResumeModal() {
  const openBtn = document.getElementById('open-resume-modal');
  const modal = document.getElementById('resume-modal');
  const closeBtn = document.getElementById('close-resume-modal');
  const pdfFrame = document.getElementById('resume-pdf-frame');
  const pdfUrl = 'assets/CV%20Muhammad%20Ridha%20Irsyad.pdf#view=FitH';

  const controls = bindModalBehavior(modal, closeBtn);
  if (!openBtn || !controls) return;

  openBtn.addEventListener('click', () => {
    if (pdfFrame && !pdfFrame.getAttribute('src')) {
      pdfFrame.setAttribute('src', pdfUrl);
    }
    controls.open();
  });
}

// ── 5. Copy to Clipboard Handlers ──
function initClipboard() {
  const copyButtons = document.querySelectorAll('.copy-btn');
  copyButtons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const textToCopy = btn.getAttribute('data-copy');
      if (navigator.clipboard && textToCopy) {
        const playSound = prepareNotificationSound();
        navigator.clipboard.writeText(textToCopy).then(() => {
          showToast(`Copied to clipboard: ${textToCopy}`);
          playSound?.('success');
        }).catch(() => {
          showToast(`Copy: ${textToCopy}`);
        });
      }
    });
  });
}

// ── 6. Contact Form Submission ──
function initContactValidation(form) {
  const notice = document.getElementById('contact-validation');
  // Detached controls provide native validation messages without hover tooltips.
  const validators = new Map();
  for (const field of form.querySelectorAll('[aria-required="true"]')) {
    const validator = field.cloneNode();
    validator.required = true;
    if (field.name === 'email') validator.type = 'email';
    validators.set(field, validator);
  }
  let invalidField;

  function getValidationMessage(field, validator) {
    validator.value = field.value;
    return validator.validationMessage;
  }

  function clearNotice() {
    if (!invalidField) return;
    invalidField.removeAttribute('aria-invalid');
    invalidField.removeAttribute('aria-describedby');
    invalidField = undefined;
    notice.hidden = true;
  }

  form.addEventListener('input', (event) => {
    if (event.target === invalidField && !getValidationMessage(invalidField, validators.get(invalidField))) {
      clearNotice();
    }
  });
  form.addEventListener('focusout', (event) => {
    if (event.target === invalidField) clearNotice();
  });
  form.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') clearNotice();
  });
  return () => {
    clearNotice();
    for (const [field, validator] of validators) {
      const message = getValidationMessage(field, validator);
      if (!message) continue;

      invalidField = field;
      field.after(notice);
      notice.querySelector('span').textContent = message;
      notice.hidden = false;
      field.setAttribute('aria-invalid', 'true');
      field.setAttribute('aria-describedby', notice.id);
      field.focus();
      return false;
    }
    return true;
  };
}

function initContactForm() {
  const contactForm = document.getElementById('contact-form');
  const submitBtn = document.getElementById('submit-btn');
  const status = document.getElementById('contact-form-status');
  const statusMessage = document.getElementById('contact-form-status-message');

  if (contactForm && submitBtn && status && statusMessage) {
    const validateContactForm = initContactValidation(contactForm);
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (submitBtn.disabled || !validateContactForm()) return;

      const formData = new FormData(contactForm);
      const accessKey = String(formData.get('access_key') || '').trim();
      status.hidden = true;

      if (!accessKey || accessKey === 'YOUR_WEB3FORMS_ACCESS_KEY') {
        statusMessage.textContent = 'The contact form is not set up yet. Please use the Send Email link.';
        status.hidden = false;
        return;
      }
      formData.set('access_key', accessKey);
      formData.set('email', String(formData.get('email')).trim());

      const playSound = prepareNotificationSound();

      const originalHtml = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <svg class="animate-spin h-5 w-5 text-slate-950" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
        </svg>
        <span>Sending Message...</span>
      `;

      try {
        const response = await fetch(contactForm.action, {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: formData,
        });
        const result = await response.json();
        if (!response.ok || result.success !== true) {
          throw new Error('Web3Forms did not accept the message.');
        }

        contactForm.reset();
        showToast('Thank you! Your message has been successfully sent.');
        playSound?.('success');
      } catch {
        statusMessage.textContent = 'Message not send! Please try again or contact me via email.';
        status.hidden = false;
        playSound?.('failure');
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalHtml;
        if (window.lucide) window.lucide.createIcons();
      }
    });
  }
}

// ── Page Initialization ──
function initApp() {
  // Initialize icons in the static homepage markup.
  if (window.lucide) {
    window.lucide.createIcons();
  }

  initNavbarAndScrollSpy();
  initThemeToggle();
  initExperienceTimeline();
  initMobileMenu();
  initPortfolio();
  initModal();
  initResumeModal();
  initClipboard();
  initContactForm();

  // Handle deep link anchor if present in URL.
  if (window.location.hash) {
    const target = document.querySelector(window.location.hash);
    if (target) {
      setTimeout(() => {
        target.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  }
}

// Run initApp when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}

