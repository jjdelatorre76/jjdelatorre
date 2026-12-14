/**
 * Comportamiento global ligero: nav, revelados simples, menú móvil
 * y cookies. El motion scroll-driven vive en scrolly.ts (GSAP).
 * Compatible con View Transitions: los listeners de documento se
 * registran UNA vez a nivel de módulo.
 */

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* El swap de View Transitions recrea <html>: reaplicar la marca de JS */
document.addEventListener('astro:after-swap', () => {
  document.documentElement.classList.add('js');
});

/* ------------------------------------------------------------
 * NAV — se compacta al dejar atrás el comienzo de página
 * ---------------------------------------------------------- */
function setupNav() {
  const sentinel = document.querySelector('[data-nav-sentinel]');
  const nav = document.querySelector<HTMLElement>('[data-nav]');
  if (!sentinel || !nav) return;
  new IntersectionObserver(([entry]) => {
    nav.classList.toggle('is-scrolled', !entry!.isIntersecting);
  }).observe(sentinel);
}

/* ------------------------------------------------------------
 * REVELADOS — entradas suaves para piezas sin dirección de escena
 * ---------------------------------------------------------- */
function setupReveals() {
  const items = document.querySelectorAll<HTMLElement>('.reveal:not(.is-in)');
  if (!items.length) return;

  if (prefersReducedMotion()) {
    items.forEach((el) => el.classList.add('is-in'));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          (entry.target as HTMLElement).classList.add('is-in');
          io.unobserve(entry.target);
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.05 }
  );

  document.querySelectorAll<HTMLElement>('[data-reveal-stagger]').forEach((group) => {
    const children = group.querySelectorAll<HTMLElement>(':scope .reveal');
    children.forEach((child, i) => {
      child.style.setProperty('--reveal-delay', `${Math.min(i * 70, 560)}ms`);
    });
  });

  items.forEach((el) => io.observe(el));
}

/* el foco de teclado nunca debe aterrizar en contenido sin revelar */
document.addEventListener('focusin', (e) => {
  (e.target as HTMLElement).closest?.('.reveal:not(.is-in)')?.classList.add('is-in');
});

/* ------------------------------------------------------------
 * MENÚ móvil — modal honesto: el resto queda inerte
 * ---------------------------------------------------------- */
function menuSiblings(overlay: HTMLElement): HTMLElement[] {
  return [...document.body.children].filter(
    (el): el is HTMLElement => el !== overlay && el instanceof HTMLElement && el.tagName !== 'SCRIPT'
  );
}

function closeMenu(overlay: HTMLElement) {
  overlay.dataset.open = 'false';
  document.documentElement.style.overflow = '';
  menuSiblings(overlay).forEach((el) => {
    if (el.dataset.menuInert) {
      el.inert = false;
      delete el.dataset.menuInert;
    }
  });
  const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  toggle?.setAttribute('aria-expanded', 'false');
  toggle?.focus({ preventScroll: true });
}

function openMenu(overlay: HTMLElement) {
  overlay.dataset.open = 'true';
  document.documentElement.style.overflow = 'hidden';
  menuSiblings(overlay).forEach((el) => {
    if (!el.inert) {
      el.inert = true;
      el.dataset.menuInert = '1';
    }
  });
  document.querySelector<HTMLButtonElement>('[data-menu-toggle]')?.setAttribute('aria-expanded', 'true');
  overlay.querySelector<HTMLElement>('a, button')?.focus({ preventScroll: true });
}

function setupMenu() {
  const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const overlay = document.querySelector<HTMLElement>('[data-menu-overlay]');
  if (!toggle || !overlay) return;
  if (toggle.dataset.bound) return;
  toggle.dataset.bound = '1';

  toggle.addEventListener('click', () => {
    overlay.dataset.open === 'true' ? closeMenu(overlay) : openMenu(overlay);
  });

  overlay.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    if (t.closest('a') || t.closest('[data-menu-close]')) closeMenu(overlay);
  });
}

/* Escape + bucle de Tab: un único listener de documento */
document.addEventListener('keydown', (e) => {
  const open = document.querySelector<HTMLElement>('[data-menu-overlay][data-open="true"]');
  if (!open) return;

  if (e.key === 'Escape') {
    closeMenu(open);
    return;
  }

  if (e.key === 'Tab') {
    const focusables = [...open.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')];
    if (!focusables.length) return;
    const first = focusables[0]!;
    const last = focusables[focusables.length - 1]!;
    if (e.shiftKey && document.activeElement === first) {
      last.focus();
      e.preventDefault();
    } else if (!e.shiftKey && document.activeElement === last) {
      first.focus();
      e.preventDefault();
    }
  }
});

/* ------------------------------------------------------------
 * COOKIES — solo las imprescindibles (es decir: ninguna)
 * ---------------------------------------------------------- */
function setupCookies() {
  const banner = document.querySelector<HTMLElement>('[data-cookies]');
  if (!banner) return;
  let seen: string | null = null;
  try {
    seen = localStorage.getItem('jj-cookies');
  } catch {
    /* noop */
  }
  if (seen) {
    banner.remove();
    return;
  }
  banner.dataset.show = 'true';
  banner.querySelector('button')?.addEventListener('click', () => {
    try {
      localStorage.setItem('jj-cookies', 'ok');
    } catch {
      /* noop */
    }
    banner.dataset.show = 'false';
    setTimeout(() => banner.remove(), 400);
  });
}

/* ------------------------------------------------------------ */
function init() {
  setupNav();
  setupReveals();
  setupMenu();
  setupCookies();
}

document.addEventListener('astro:page-load', init);
