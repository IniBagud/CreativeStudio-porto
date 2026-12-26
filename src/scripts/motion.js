import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

let activeLenis = null;
let activeRafTick = null;
let activeAnchorCleanup = null;

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Ensures any .reveal element already inside or above the viewport is visible immediately.
 */
function ensureVisibleImmediately(elements) {
  const threshold = window.innerHeight * 0.96;
  elements.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < threshold) {
      el.dataset.revealed = "true";
      gsap.set(el, { opacity: 1, y: 0, clearProps: "transform,opacity" });
    }
  });
}

/**
 * Attaches smooth fade + subtle translateY reveals for elements matching `.reveal`.
 * Never permanently hides elements on fast scrolls or reduced motion.
 * @param {ParentNode} [root=document]
 */
export function setupReveals(root = document) {
  const targets = Array.from(root.querySelectorAll(".reveal")).filter(
    (el) => el.dataset.revealed !== "true"
  );

  if (!targets.length) return;

  if (prefersReducedMotion()) {
    targets.forEach((el) => {
      el.dataset.revealed = "true";
      gsap.set(el, { opacity: 1, y: 0, clearProps: "transform,opacity" });
    });
    return;
  }

  // Immediately reveal anything already visible or scrolled past
  const pending = [];
  const threshold = window.innerHeight * 0.95;

  targets.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < threshold) {
      el.dataset.revealed = "true";
      gsap.set(el, { opacity: 1, y: 0, clearProps: "transform,opacity" });
    } else {
      pending.push(el);
    }
  });

  if (!pending.length) return;

  gsap.set(pending, { opacity: 0, y: 20 });

  ScrollTrigger.batch(pending, {
    start: "top 92%",
    once: true,
    onEnter: (batch) => {
      batch.forEach((el) => {
        el.dataset.revealed = "true";
      });
      gsap.to(batch, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: "power2.out",
        stagger: 0.06,
        overwrite: "auto",
        onComplete: () => {
          gsap.set(batch, { clearProps: "transform,opacity" });
        },
      });
    },
    onEnterBack: (batch) => {
      batch.forEach((el) => {
        el.dataset.revealed = "true";
      });
      gsap.to(batch, {
        opacity: 1,
        y: 0,
        duration: 0.65,
        ease: "power2.out",
        overwrite: "auto",
        onComplete: () => {
          gsap.set(batch, { clearProps: "transform,opacity" });
        },
      });
    },
  });

  // Safety pass in case a fast jump bypassed triggers
  const handleSafetyCheck = () => {
    const stillHidden = pending.filter((el) => el.dataset.revealed !== "true");
    if (!stillHidden.length) {
      window.removeEventListener("scroll", handleSafetyCheck);
      return;
    }
    ensureVisibleImmediately(stillHidden);
  };

  window.addEventListener("scroll", handleSafetyCheck, { passive: true });
}

function bindAnchorSmoothScroll(lenis) {
  const handleClick = (event) => {
    const link = event.target.closest?.('a[href^="#"]');
    if (!link) return;

    const hash = link.getAttribute("href");
    if (!hash || hash === "#") return;

    const target = document.querySelector(hash);
    if (!target) return;

    event.preventDefault();
    lenis.scrollTo(target, { offset: hash === "#contact" ? -32 : -64 });
  };

  document.addEventListener("click", handleClick);
  return () => document.removeEventListener("click", handleClick);
}

/**
 * Initializes Lenis smooth scroll synced with GSAP ScrollTrigger, plus `.reveal` animations.
 */
export function initMotion() {
  if (prefersReducedMotion()) {
    setupReveals(document);
    return {
      lenis: null,
      refresh: () => setupReveals(document),
      destroy: () => {},
    };
  }

  if (!activeLenis) {
    activeLenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.2,
    });

    activeLenis.on("scroll", ScrollTrigger.update);

    activeRafTick = (time) => {
      activeLenis?.raf(time * 1000);
    };
    gsap.ticker.add(activeRafTick);
    gsap.ticker.lagSmoothing(0);

    activeAnchorCleanup = bindAnchorSmoothScroll(activeLenis);
  }

  setupReveals(document);
  requestAnimationFrame(() => ScrollTrigger.refresh());

  return {
    lenis: activeLenis,
    refresh: (root = document) => {
      setupReveals(root);
      requestAnimationFrame(() => ScrollTrigger.refresh());
    },
    destroy: () => {
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
      if (activeRafTick) {
        gsap.ticker.remove(activeRafTick);
        activeRafTick = null;
      }
      if (activeAnchorCleanup) {
        activeAnchorCleanup();
        activeAnchorCleanup = null;
      }
      if (activeLenis) {
        activeLenis.destroy();
        activeLenis = null;
      }
    },
  };
}
