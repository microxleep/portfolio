/**
 * MUHAMMAD RIDHA IRSYAD — PORTFOLIO JAVASCRIPT
 * Senior Graphic Designer & Visual Specialist Portfolio
 */

// ── Toast Notification Utility ──
let toastTimer;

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
      toggle.setAttribute('aria-pressed', String(lightMode));

      try {
        localStorage.setItem('portfolio-theme', root.dataset.theme);
      } catch {
        // The toggle still works for the current visit.
      }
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
    mobileToggle.addEventListener('click', () => {
      mobileMenu.classList.toggle('hidden');
    });

    mobileNavLinks.forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
      });
    });
  }
}

// ── 3. Portfolio Filtering & Show More / Show Less ──
function initPortfolio() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const portfolioItems = document.querySelectorAll('.portfolio-item');
  const btnContainer = document.getElementById('portfolio-btn-container');
  const toggleBtn = document.getElementById('toggle-portfolio-btn');
  const toggleText = document.getElementById('toggle-portfolio-text');

  let currentFilter = 'all';
  let isExpanded = false;

  function updatePortfolioDisplay() {
    const matchingItems = [];

    portfolioItems.forEach((item) => {
      const itemCategory = item.getAttribute('data-category');
      if (currentFilter === 'all' || itemCategory === currentFilter) {
        matchingItems.push(item);
      } else {
        item.classList.remove('show-item');
        item.classList.add('hidden-item');
      }
    });

    if (currentFilter === 'all') {
      // "All" category: limit to 3, show toggle button
      const limit = isExpanded ? matchingItems.length : 3;

      matchingItems.forEach((item, index) => {
        if (index < limit) {
          item.classList.remove('hidden-item');
          item.classList.add('show-item');
        } else {
          item.classList.remove('show-item');
          item.classList.add('hidden-item');
        }
      });

      if (btnContainer && toggleText) {
        const toggleIcon = document.getElementById('toggle-portfolio-icon');
        if (matchingItems.length <= 3) {
          btnContainer.style.display = 'none';
        } else {
          btnContainer.style.display = 'block';
          if (isExpanded) {
            toggleText.textContent = 'Show Less';
            if (toggleIcon) toggleIcon.classList.add('rotate-180');
          } else {
            toggleText.textContent = 'Show More';
            if (toggleIcon) toggleIcon.classList.remove('rotate-180');
          }
        }
      }
    } else {
      // Other categories: show all matching items, hide toggle button
      matchingItems.forEach((item) => {
        item.classList.remove('hidden-item');
        item.classList.add('show-item');
      });

      if (btnContainer) {
        btnContainer.style.display = 'none';
      }
    }
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      currentFilter = btn.getAttribute('data-filter') || 'all';
      isExpanded = false;
      updatePortfolioDisplay();
    });
  });

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      isExpanded = !isExpanded;
      updatePortfolioDisplay();

      // Smooth scroll back to portfolio section when collapsing
      if (!isExpanded) {
        const portfolioSection = document.getElementById('portfolio');
        if (portfolioSection) {
          portfolioSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  }

  // Load custom thumbnail images if data-thumbnail attribute is present
  portfolioItems.forEach((item) => {
    const thumbUrl = item.getAttribute('data-thumbnail');
    if (thumbUrl) {
      const thumbBox = item.querySelector('.aspect-\\[3\\/2\\]');
      if (thumbBox) {
        const img = document.createElement('img');
        img.src = thumbUrl;
        img.alt = item.getAttribute('data-title') || 'Project Thumbnail';
        img.className = 'w-full h-full object-cover absolute inset-0 z-0 transition-transform duration-500 ease-out group-hover:scale-[1.03]';
        img.onerror = () => img.remove();
        thumbBox.prepend(img);
      }
    }
  });

  // Initial display setup (only 3 items shown)
  updatePortfolioDisplay();
}

// ── 4. Shared Modal Behavior & Interactive Modals ──
function bindModalBehavior(modal, closeBtn) {
  if (!modal) return null;

  function open() {
    modal.classList.remove('hidden');
    setTimeout(() => {
      modal.classList.remove('opacity-0');
      const dialog = modal.querySelector('[class*="max-w-"]');
      if (dialog) {
        dialog.classList.remove('scale-95');
        dialog.classList.add('scale-100');
      }
    }, 10);

    document.body.style.overflow = 'hidden';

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
      modal.classList.add('hidden');
      document.body.style.overflow = '';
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

  return { open, close };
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
    const detailImage = card.getAttribute('data-detail-image') || card.getAttribute('data-images') || '';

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
        navigator.clipboard.writeText(textToCopy).then(() => {
          showToast(`Copied to clipboard: ${textToCopy}`);
        }).catch(() => {
          showToast(`Copy: ${textToCopy}`);
        });
      }
    });
  });
}

// ── 6. Contact Form Submission ──
function initContactForm() {
  const contactForm = document.getElementById('contact-form');
  const submitBtn = document.getElementById('submit-btn');

  if (contactForm && submitBtn) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const originalHtml = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <svg class="animate-spin h-5 w-5 text-slate-950" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
        </svg>
        <span>Sending Message...</span>
      `;

      // Simulate sending brief
      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalHtml;
        contactForm.reset();
        showToast('Thank you! Your message has been sent to Muhammad Ridha Irsyad.');
        if (window.lucide) window.lucide.createIcons();
      }, 1200);
    });
  }
}

// ── Page Initialization ──
async function initApp() {
  // 1. Load all components into index.html containers
  if (typeof loadAllComponents === 'function') {
    await loadAllComponents();
  }

  // 2. Initialize Lucide Icons across all dynamically loaded components
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // 3. Initialize all interactions after DOM is fully populated
  initNavbarAndScrollSpy();
  initThemeToggle();
  initExperienceTimeline();
  initMobileMenu();
  initPortfolio();
  initModal();
  initResumeModal();
  initClipboard();
  initContactForm();

  // 4. Handle deep link anchor if present in URL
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

