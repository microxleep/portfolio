/**
 * MUHAMMAD RIDHA IRSYAD — COMPONENT LOADER
 * Native JavaScript Fetch API component loader using Promise.all()
 */

const componentRegistry = [
  { selector: '#navbar-container', path: 'components/navbar.html' },
  { selector: '#hero-container', path: 'sections/hero.html' },
  { selector: '#about-container', path: 'sections/about.html' },
  { selector: '#skills-container', path: 'sections/skills.html' },
  { selector: '#experience-container', path: 'sections/experience.html' },
  { selector: '#portfolio-container', path: 'sections/portfolio.html' },
  { selector: '#contact-container', path: 'sections/contact.html' },
  { selector: '#footer-container', path: 'components/footer.html' },
  { selector: '#modal-container', path: 'components/modal.html' },
  { selector: '#toast-container', path: 'components/toast.html' },
];

/**
 * Loads an external HTML component into a DOM container element.
 * @param {string} selector - CSS selector of the container element.
 * @param {string} path - Path to the HTML component file.
 * @returns {Promise<void>}
 */
async function loadComponent(selector, path) {
  const element = document.querySelector(selector);

  if (!element) {
    console.warn(`Container not found: ${selector}`);
    return;
  }

  try {
    const response = await fetch(path, { cache: 'no-store' });

    if (!response.ok) {
      throw new Error(`Failed to load ${path} (status ${response.status}: ${response.statusText})`);
    }

    element.innerHTML = await response.text();
  } catch (error) {
    console.error(`Error loading component [${path}]:`, error);
  }
}

/**
 * Loads all registered components in parallel using Promise.all().
 * @param {Array<{selector: string, path: string}>} [registry] - Optional component registry list.
 * @returns {Promise<void[]>}
 */
async function loadAllComponents(registry = componentRegistry) {
  return Promise.all(
    registry.map(({ selector, path }) => loadComponent(selector, path))
  );
}

// Export for module systems or global window access
if (typeof window !== 'undefined') {
  window.loadComponent = loadComponent;
  window.loadAllComponents = loadAllComponents;
  window.componentRegistry = componentRegistry;
}

