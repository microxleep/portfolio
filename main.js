/**
 * MUHAMMAD RIDHA IRSYAD — PORTFOLIO JAVASCRIPT
 * Senior Graphic Designer & Visual Specialist Portfolio
 */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // 1. STICKY NAVBAR & SCROLL SPY
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  window.addEventListener('scroll', () => {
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
  });

  // 2. MOBILE MENU TOGGLE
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

  // 3. PORTFOLIO FILTERING & SHOW MORE / SHOW LESS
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

  // Initial display setup (only 3 items shown)
  updatePortfolioDisplay();

  // 4. INTERACTIVE MODAL DETAIL PREVIEW
  const modal = document.getElementById('project-modal');
  const closeModalBtn = document.getElementById('close-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalCategory = document.getElementById('modal-category');
  const modalYear = document.getElementById('modal-year');
  const modalClient = document.getElementById('modal-client');
  const modalRole = document.getElementById('modal-role');
  const modalDesc = document.getElementById('modal-desc');
  const projectCards = document.querySelectorAll('.portfolio-item');

  function openModal(card) {
    const title = card.getAttribute('data-title') || 'Project Title';
    const categoryLabel = card.getAttribute('data-category-label') || 'Design';
    const year = card.getAttribute('data-year') || '2023';
    const client = card.getAttribute('data-client') || 'Client';
    const role = card.getAttribute('data-role') || 'Graphic Designer';
    const desc = card.getAttribute('data-desc') || '';
    const tagsString = card.getAttribute('data-tags') || '';
    const imagesString = card.getAttribute('data-images') || '';

    // ── Fill text fields ──
    if (modalTitle) modalTitle.textContent = title;
    if (modalCategory) modalCategory.textContent = categoryLabel;
    if (modalYear) modalYear.textContent = year;
    if (modalClient) modalClient.textContent = client;
    if (modalRole) modalRole.textContent = role;
    if (modalDesc) modalDesc.textContent = desc;

    // ── Handle project detail image ──
    const modalImageWrapper = document.getElementById('modal-image-wrapper');
    const modalImage = document.getElementById('modal-image');
    const modalImagePlaceholder = document.getElementById('modal-image-placeholder');
    const images = imagesString ? imagesString.split(',').map(s => s.trim()).filter(Boolean) : [];
    const firstImage = images[0] || '';

    if (firstImage && modalImageWrapper && modalImage) {
      modalImage.src = firstImage;
      modalImage.alt = title;
      modalImageWrapper.style.display = 'block';
      if (modalImagePlaceholder) modalImagePlaceholder.style.display = 'none';

      // On image load error: hide wrapper, show placeholder
      modalImage.onerror = () => {
        modalImageWrapper.style.display = 'none';
        if (modalImagePlaceholder) modalImagePlaceholder.style.display = 'flex';
      };
    } else {
      if (modalImageWrapper) modalImageWrapper.style.display = 'none';
      if (modalImagePlaceholder) modalImagePlaceholder.style.display = 'flex';
    }

    // ── Build tags ── (removed from modal UI, kept for potential future use)
    // Tags no longer displayed in modal

    // ── Scroll content area to top ──
    const scrollable = modal.querySelector('.overflow-y-auto');
    if (scrollable) scrollable.scrollTop = 0;

    // ── Show modal with animation ──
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
  }

  function closeModal() {
    modal.classList.add('opacity-0');
    const dialog = modal.querySelector('div');
    if (dialog) {
      dialog.classList.remove('scale-100');
      dialog.classList.add('scale-95');
    }
    setTimeout(() => {
      modal.classList.add('hidden');
      document.body.style.overflow = '';
    }, 300);
  }

  projectCards.forEach((card) => {
    card.addEventListener('click', () => {
      openModal(card);
    });
  });

  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', closeModal);
  }

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeModal();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
        closeModal();
      }
    });
  }

  // 5. TOAST NOTIFICATION UTILITY
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toast-msg');
  let toastTimer;

  function showToast(message) {
    if (!toast) return;
    toastMsg.textContent = message;
    toast.classList.remove('translate-y-20', 'opacity-0');
    toast.classList.add('translate-y-0', 'opacity-100');

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('translate-y-0', 'opacity-100');
      toast.classList.add('translate-y-20', 'opacity-0');
    }, 3500);
  }

  // 6. COPY TO CLIPBOARD HANDLERS
  const copyButtons = document.querySelectorAll('.copy-btn');
  copyButtons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const textToCopy = btn.getAttribute('data-copy');
      if (navigator.clipboard && textToCopy) {
        navigator.clipboard.writeText(textToCopy).then(() => {
          showToast(`Berhasil disalin: ${textToCopy}`);
        }).catch(() => {
          showToast(`Salin: ${textToCopy}`);
        });
      }
    });
  });

  // 7. CONTACT FORM SUBMISSION
  const contactForm = document.getElementById('contact-form');
  const submitBtn = document.getElementById('submit-btn');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const originalHtml = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <svg class="animate-spin h-5 w-5 text-slate-950" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
        </svg>
        <span>Mengirim Pesan...</span>
      `;

      // Simulate sending brief
      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalHtml;
        contactForm.reset();
        showToast('Terima kasih! Pesan Anda telah terkirim kepada Muhammad Ridha Irsyad.');
        if (window.lucide) window.lucide.createIcons();
      }, 1200);
    });
  }
});

