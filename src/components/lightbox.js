import { createIcons, X } from "lucide";
import { getAspectClass } from "./projectCard.js";

/**
 * Mounts a full-screen Dark Gallery lightbox modal to document.body.
 * @returns {{ open: (item: object, triggerEl?: HTMLElement | null) => void, close: () => void, destroy: () => void }}
 */
export function createLightbox() {
  const existing = document.querySelector("[data-lightbox-root]");
  if (existing) existing.remove();

  const overlay = document.createElement("div");
  overlay.setAttribute("data-lightbox-root", "");
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-hidden", "true");
  overlay.setAttribute("aria-labelledby", "lightbox-title");
  overlay.className =
    "lightbox-overlay fixed inset-0 z-[100] flex flex-col justify-between bg-overlay/95 p-4 backdrop-blur-sm sm:p-6 lg:p-8";

  overlay.innerHTML = `
    <div class="flex items-center justify-between">
      <span data-lightbox-meta class="meta-label text-muted"></span>
      <button
        type="button"
        data-lightbox-close
        aria-label="Close lightbox"
        class="inline-flex h-10 w-10 cursor-pointer items-center justify-center text-ink transition-opacity duration-300 hover:opacity-70"
      >
        <i data-lucide="x" class="h-5 w-5" stroke-width="1.5" aria-hidden="true"></i>
      </button>
    </div>

    <div
      data-lightbox-stage
      class="my-auto flex min-h-0 flex-1 items-center justify-center py-4 sm:py-6"
    ></div>

    <div
      data-lightbox-caption
      class="mx-auto flex w-full max-w-5xl flex-col gap-1.5 border-t border-line pt-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8"
    >
      <div class="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h2
          id="lightbox-title"
          data-lightbox-title
          class="font-display text-lg font-semibold tracking-tight text-ink sm:text-xl"
        ></h2>
        <span data-lightbox-submeta class="meta-label text-muted"></span>
      </div>
      <p
        data-lightbox-description
        class="max-w-xl text-sm leading-relaxed text-ink/75 sm:text-right"
      ></p>
    </div>
  `;

  document.body.appendChild(overlay);
  createIcons({
    icons: { X },
    root: overlay,
  });

  const closeBtn = overlay.querySelector("[data-lightbox-close]");
  const stage = overlay.querySelector("[data-lightbox-stage]");
  const metaTop = overlay.querySelector("[data-lightbox-meta]");
  const titleEl = overlay.querySelector("[data-lightbox-title]");
  const submetaEl = overlay.querySelector("[data-lightbox-submeta]");
  const descEl = overlay.querySelector("[data-lightbox-description]");

  let isOpen = false;
  let lastTrigger = null;
  let previousOverflow = "";

  const stopActiveVideo = () => {
    const activeVideo = stage?.querySelector("video");
    if (activeVideo) {
      activeVideo.pause();
      activeVideo.currentTime = 0;
    }
  };

  const close = () => {
    if (!isOpen) return;
    isOpen = false;

    stopActiveVideo();
    overlay.classList.remove("is-open");
    overlay.setAttribute("aria-hidden", "true");
    document.body.style.overflow = previousOverflow;

    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
    }
    lastTrigger = null;
  };

  const open = (item, triggerEl = null) => {
    if (!item || !stage) return;

    lastTrigger = triggerEl || document.activeElement;
    const aspectClass = getAspectClass(item.aspect);
    const hasVideo = Boolean(item.videoPreview);

    if (hasVideo) {
      stage.innerHTML = `
        <video
          controls
          autoplay
          muted
          loop
          playsinline
          poster="${item.image}"
          class="${aspectClass} max-h-[72vh] max-w-full w-auto bg-surface object-cover"
        >
          <source src="${item.videoPreview}" type="video/mp4" />
        </video>
      `;
    } else {
      stage.innerHTML = `
        <img
          src="${item.image}"
          alt="${item.title}"
          class="${aspectClass} max-h-[72vh] max-w-full w-auto bg-surface object-cover"
        />
      `;
    }

    if (metaTop) metaTop.textContent = `${item.category} / ${item.year}`;
    if (titleEl) titleEl.textContent = item.title;
    if (submetaEl) submetaEl.textContent = `${item.category} · ${item.year}`;
    if (descEl) descEl.textContent = item.description || "";

    if (!isOpen) {
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }

    isOpen = true;
    overlay.classList.add("is-open");
    overlay.setAttribute("aria-hidden", "false");
    closeBtn?.focus();
  };

  const handleBackdropClick = (event) => {
    if (event.target === overlay || event.target === stage) {
      close();
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Escape" && isOpen) {
      close();
    }
  };

  closeBtn?.addEventListener("click", close);
  overlay.addEventListener("click", handleBackdropClick);
  window.addEventListener("keydown", handleKeyDown);

  return {
    open,
    close,
    destroy: () => {
      close();
      closeBtn?.removeEventListener("click", close);
      overlay.removeEventListener("click", handleBackdropClick);
      window.removeEventListener("keydown", handleKeyDown);
      overlay.remove();
    },
  };
}
