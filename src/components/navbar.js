import { createIcons, Menu, X } from "lucide";
import {
  NAV_ITEMS,
  STUDIO_INFO,
  isNavItemActive,
  normalizePath,
} from "../data/navigation.js";

const SCROLL_THRESHOLD = 40;
const DESKTOP_BREAKPOINT = 768;

function resolveContainer(target) {
  if (typeof target === "string") {
    return document.querySelector(target);
  }
  return target instanceof HTMLElement ? target : null;
}

/**
 * Renders the fixed Dark Gallery navbar and attaches scroll + mobile menu handlers.
 * @param {string | HTMLElement} target
 * @returns {() => void} Cleanup function to detach global listeners
 */
export function renderNavbar(target = "#site-navbar") {
  const container = resolveContainer(target);
  if (!container) return () => {};

  const currentPath = window.location.pathname;
  const normalizedPath = normalizePath(currentPath);

  const isHomePage = normalizedPath === "/";
  const defaultActiveLabel =
    normalizedPath === "/project.html"
      ? "Work"
      : NAV_ITEMS.find((item) => isNavItemActive(item, currentPath))?.label ||
        null;

  const desktopLinks = NAV_ITEMS.map((item) => {
    const active = item.label === defaultActiveLabel;
    return `
      <a
        href="${item.href}"
        data-nav-link="${item.label}"
        ${active ? 'aria-current="page"' : ""}
        class="meta-label relative py-1 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)] transition-colors duration-300 ${
          active ? "text-[#ECEAE4]" : "text-[#ECEAE4]/80 hover:text-[#ECEAE4]"
        }"
      >
        ${item.label}
      </a>
    `;
  }).join("");

  const mobileLinks = NAV_ITEMS.map((item, index) => {
    const active = item.label === defaultActiveLabel;
    const num = String(index + 1).padStart(2, "0");
    return `
      <a
        href="${item.href}"
        data-mobile-nav-link
        data-mobile-label="${item.label}"
        ${active ? 'aria-current="page"' : ""}
        class="group flex items-baseline justify-between border-b border-line py-5 transition-colors duration-300 ${
          active ? "text-ink" : "text-muted hover:text-ink"
        }"
      >
        <span class="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          ${item.label}
        </span>
        <span class="meta-label flex items-center gap-2 ${
          active ? "text-ink" : "text-muted"
        }">
          <span
            data-mobile-dot
            aria-hidden="true"
            class="inline-block h-1.5 w-1.5 rounded-full bg-ink transition-opacity duration-300 ${
              active ? "opacity-100" : "opacity-0"
            }"
          ></span>
          ${num}
        </span>
      </a>
    `;
  }).join("");

  container.innerHTML = `
    <header
      class="fixed inset-x-0 top-0 z-50 h-16 border-b border-transparent transition-all duration-300"
      data-navbar
    >
      <div
        aria-hidden="true"
        data-navbar-gradient
        class="pointer-events-none absolute inset-x-0 top-0 -z-10 h-32 bg-gradient-to-b from-[#111111]/80 via-[#111111]/40 to-transparent transition-opacity duration-300"
      ></div>
      <nav
        aria-label="Primary navigation"
        class="mx-auto flex h-full w-full items-center justify-between px-4 sm:px-6 lg:px-8"
      >
        <a
          href="/"
          class="font-display text-sm font-bold tracking-tight text-[#ECEAE4] drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)] transition-opacity duration-300 hover:opacity-80 sm:text-base"
        >
          ${STUDIO_INFO.name}
        </a>

        <div class="relative hidden items-center gap-8 md:flex" data-nav-links-container>
          ${desktopLinks}
          <span
            id="nav-indicator"
            aria-hidden="true"
            class="pointer-events-none absolute bottom-0 left-0 h-[1px] bg-[#ECEAE4] opacity-0 transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)]"
          ></span>
        </div>

        <button
          type="button"
          class="inline-flex h-9 w-9 items-center justify-center text-[#ECEAE4] drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)] transition-opacity duration-300 hover:opacity-75 md:hidden"
          aria-label="Open menu"
          aria-expanded="false"
          aria-controls="mobile-nav-overlay"
          data-menu-toggle
        >
          <span data-icon-open class="inline-flex items-center justify-center">
            <i data-lucide="menu" class="h-5 w-5" stroke-width="1.5" aria-hidden="true"></i>
          </span>
          <span data-icon-close class="hidden items-center justify-center">
            <i data-lucide="x" class="h-5 w-5" stroke-width="1.5" aria-hidden="true"></i>
          </span>
        </button>
      </nav>
    </header>

    <div
      id="mobile-nav-overlay"
      class="mobile-menu-overlay fixed inset-0 z-40 flex flex-col justify-between bg-canvas px-4 pt-24 pb-8 sm:px-6 md:hidden"
      aria-hidden="true"
      data-mobile-overlay
    >
      <div class="flex flex-col border-t border-line">
        ${mobileLinks}
      </div>

      <div class="flex flex-col gap-2 border-t border-line pt-5">
        <span class="meta-label text-muted">${STUDIO_INFO.location}</span>
        <a
          href="${STUDIO_INFO.emailHref}"
          class="text-sm text-ink transition-opacity duration-300 hover:opacity-75"
        >
          ${STUDIO_INFO.email}
        </a>
      </div>
    </div>
  `;

  createIcons({
    icons: { Menu, X },
    root: container,
  });

  const header = container.querySelector("[data-navbar]");
  const gradient = container.querySelector("[data-navbar-gradient]");
  const toggleBtn = container.querySelector("[data-menu-toggle]");
  const overlay = container.querySelector("[data-mobile-overlay]");
  const iconOpen = container.querySelector("[data-icon-open]");
  const iconClose = container.querySelector("[data-icon-close]");
  const overlayLinks = container.querySelectorAll("[data-mobile-nav-link]");
  const desktopNavLinks = Array.from(
    container.querySelectorAll("[data-nav-link]")
  );
  const indicator = container.querySelector("#nav-indicator");

  let currentActiveLabel = defaultActiveLabel;
  let isMenuOpen = false;

  const getDesktopLinkByLabel = (label) =>
    desktopNavLinks.find((link) => link.getAttribute("data-nav-link") === label) ||
    null;

  const moveIndicator = (activeEl, { instant = false } = {}) => {
    if (!indicator) return;

    if (!activeEl || window.innerWidth < DESKTOP_BREAKPOINT) {
      indicator.style.opacity = "0";
      return;
    }

    const x = activeEl.offsetLeft;
    const w = activeEl.offsetWidth;

    if (instant) {
      const prevTransition = indicator.style.transition;
      indicator.style.transition = "none";
      indicator.style.transform = `translateX(${x}px)`;
      indicator.style.width = `${w}px`;
      indicator.style.opacity = "1";
      // Force reflow so subsequent moves animate smoothly
      void indicator.offsetWidth;
      indicator.style.transition = prevTransition;
      return;
    }

    indicator.style.transform = `translateX(${x}px)`;
    indicator.style.width = `${w}px`;
    indicator.style.opacity = "1";
  };

  const applyActiveNav = (label, { instant = false } = {}) => {
    const labelChanged = label !== currentActiveLabel;
    currentActiveLabel = label;

    if (labelChanged) {
      desktopNavLinks.forEach((link) => {
        const isMatch = link.getAttribute("data-nav-link") === label;
        link.classList.toggle("text-[#ECEAE4]", isMatch);
        link.classList.toggle("text-[#ECEAE4]/80", !isMatch);
        if (isMatch) {
          link.setAttribute("aria-current", "page");
        } else {
          link.removeAttribute("aria-current");
        }
      });

      overlayLinks.forEach((link) => {
        const isMatch = link.getAttribute("data-mobile-label") === label;
        link.classList.toggle("text-ink", isMatch);
        link.classList.toggle("text-muted", !isMatch);
        if (isMatch) {
          link.setAttribute("aria-current", "page");
        } else {
          link.removeAttribute("aria-current");
        }

        const dot = link.querySelector("[data-mobile-dot]");
        if (dot) {
          dot.classList.toggle("opacity-100", isMatch);
          dot.classList.toggle("opacity-0", !isMatch);
        }
      });
    }

    moveIndicator(getDesktopLinkByLabel(label), { instant });
  };

  const updateScrollSpy = () => {
    // Always prioritize URL-based active state while at top of page
    if (window.scrollY <= 40) {
      applyActiveNav(defaultActiveLabel);
      return;
    }

    const contactEl = document.querySelector("#contact");
    const nearBottom =
      window.scrollY + window.innerHeight >=
      document.documentElement.scrollHeight - 48;

    let nextLabel = defaultActiveLabel;

    if (window.scrollY > 80) {
      if (contactEl) {
        const contactRect = contactEl.getBoundingClientRect();
        if (contactRect.top <= window.innerHeight * 0.7 || nearBottom) {
          applyActiveNav("Contact");
          return;
        }
      } else if (nearBottom) {
        applyActiveNav("Contact");
        return;
      }
    }

    if (isHomePage) {
      const workEl = document.querySelector("#selected-work");
      if (workEl) {
        const workRect = workEl.getBoundingClientRect();
        nextLabel = workRect.top <= window.innerHeight * 0.45 ? "Work" : "Home";
      } else {
        nextLabel = "Home";
      }
    }

    applyActiveNav(nextLabel);
  };

  const updateScrollState = () => {
    if (!header) return;
    const scrolled = window.scrollY >= SCROLL_THRESHOLD || isMenuOpen;

    header.classList.toggle("bg-[#111111]/85", scrolled);
    header.classList.toggle("backdrop-blur-md", scrolled);
    header.classList.toggle("border-white/10", scrolled);
    header.classList.toggle("border-transparent", !scrolled);

    if (gradient) {
      gradient.classList.toggle("opacity-0", scrolled);
      gradient.classList.toggle("opacity-100", !scrolled);
    }

    updateScrollSpy();
  };

  const setMenuOpen = (nextOpen) => {
    if (isMenuOpen === nextOpen) return;
    isMenuOpen = nextOpen;

    overlay?.classList.toggle("is-open", isMenuOpen);
    overlay?.setAttribute("aria-hidden", String(!isMenuOpen));

    toggleBtn?.setAttribute("aria-expanded", String(isMenuOpen));
    toggleBtn?.setAttribute("aria-label", isMenuOpen ? "Close menu" : "Open menu");

    iconOpen?.classList.toggle("hidden", isMenuOpen);
    iconOpen?.classList.toggle("inline-flex", !isMenuOpen);
    iconClose?.classList.toggle("hidden", !isMenuOpen);
    iconClose?.classList.toggle("inline-flex", isMenuOpen);

    document.body.style.overflow = isMenuOpen ? "hidden" : "";
    updateScrollState();
  };

  const handleToggle = () => setMenuOpen(!isMenuOpen);
  const handleKeyDown = (event) => {
    if (event.key === "Escape" && isMenuOpen) {
      setMenuOpen(false);
      toggleBtn?.focus();
    }
  };
  const handleResize = () => {
    if (window.innerWidth >= DESKTOP_BREAKPOINT && isMenuOpen) {
      setMenuOpen(false);
    }
    updateScrollSpy();
    moveIndicator(getDesktopLinkByLabel(currentActiveLabel), { instant: true });
  };
  const handleLoad = () => {
    updateScrollSpy();
    moveIndicator(getDesktopLinkByLabel(currentActiveLabel), { instant: true });
  };
  const handleOverlayLinkClick = () => {
    if (isMenuOpen) setMenuOpen(false);
  };

  toggleBtn?.addEventListener("click", handleToggle);
  overlayLinks.forEach((link) => {
    link.addEventListener("click", handleOverlayLinkClick);
  });
  window.addEventListener("scroll", updateScrollState, { passive: true });
  window.addEventListener("keydown", handleKeyDown);
  window.addEventListener("resize", handleResize);
  window.addEventListener("load", handleLoad);

  updateScrollState();
  moveIndicator(getDesktopLinkByLabel(currentActiveLabel), { instant: true });

  if (document.fonts && typeof document.fonts.ready?.then === "function") {
    document.fonts.ready.then(() => {
      moveIndicator(getDesktopLinkByLabel(currentActiveLabel), { instant: true });
    });
  }

  return () => {
    toggleBtn?.removeEventListener("click", handleToggle);
    overlayLinks.forEach((link) => {
      link.removeEventListener("click", handleOverlayLinkClick);
    });
    window.removeEventListener("scroll", updateScrollState);
    window.removeEventListener("keydown", handleKeyDown);
    window.removeEventListener("resize", handleResize);
    window.removeEventListener("load", handleLoad);
    document.body.style.overflow = "";
  };
}
