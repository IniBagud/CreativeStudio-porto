const ASPECT_CLASSES = {
  "4/5": "aspect-[4/5]",
  "16/9": "aspect-video",
  "3/2": "aspect-[3/2]",
  "9/16": "aspect-[9/16]",
};

export function getAspectClass(aspect) {
  return ASPECT_CLASSES[aspect] || "aspect-[4/5]";
}

/**
 * Generates HTML markup for a pure visual gallery tile (zero box border, explicit aspect ratio).
 * Clicking the visual frame opens the lightbox; clicking the detail link navigates to /project.html?slug=...
 * @param {object} item Portfolio item from src/data/portfolio.js
 * @param {{ lazy?: boolean, className?: string, style?: string, caption?: boolean, reveal?: boolean }} [options]
 * @returns {string}
 */
export function renderProjectCard(item, options = {}) {
  const {
    lazy = true,
    className = "",
    style = "",
    caption = false,
    reveal = false,
  } = options;
  const aspectClass = getAspectClass(item.aspect);
  const hasVideo = Boolean(item.videoPreview);
  const detailHref = `/project.html?slug=${encodeURIComponent(item.slug)}`;

  const mediaMarkup = hasVideo
    ? `
      <video
        data-preview-video
        muted
        loop
        playsinline
        preload="none"
        poster="${item.image}"
        aria-label="${item.title}"
        class="h-full w-full ${aspectClass} object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
      >
        <source src="${item.videoPreview}" type="video/mp4" />
      </video>
    `
    : `
      <img
        src="${item.image}"
        alt="${item.title}"
        ${lazy ? 'loading="lazy" decoding="async"' : 'decoding="async"'}
        class="h-full w-full ${aspectClass} object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
      />
    `;

  const hoverOverlayMarkup = caption
    ? `
      <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 bg-gradient-to-t from-canvas/55 via-transparent to-transparent opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100"
      ></div>
    `
    : `
      <div
        class="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-canvas/85 via-canvas/35 to-transparent p-3 pt-12 opacity-0 transition-opacity duration-500 ease-out group-focus-within:opacity-100 group-hover:opacity-100 sm:p-4 sm:pt-14"
      >
        <div class="min-w-0">
          <h3 class="truncate font-display text-sm font-semibold tracking-tight text-ink sm:text-base">
            ${item.title}
          </h3>
          <span class="meta-label block text-ink/75">
            ${item.category} &middot; ${item.year}
          </span>
        </div>
        <a
          href="${detailHref}"
          aria-label="Open project ${item.title}"
          class="meta-label pointer-events-auto shrink-0 border-b border-ink/60 pb-0.5 text-ink transition-colors duration-300 hover:border-ink hover:opacity-80"
        >
          Detail &nearr;
        </a>
      </div>
    `;

  const captionMarkup = caption
    ? `
      <div class="mt-2.5 flex items-baseline justify-between gap-3 border-b border-line pb-2.5">
        <a
          href="${detailHref}"
          class="truncate font-display text-sm font-medium tracking-tight text-ink transition-opacity duration-300 hover:opacity-75 sm:text-base"
        >
          ${item.title}
        </a>
        <div class="flex shrink-0 items-baseline gap-3">
          <span class="meta-label text-muted">
            ${item.category} &middot; ${item.year}
          </span>
          <a
            href="${detailHref}"
            aria-label="View ${item.title} details"
            class="meta-label text-ink transition-opacity duration-300 hover:opacity-70"
          >
            &nearr;
          </a>
        </div>
      </div>
    `
    : "";

  return `
    <article class="${reveal ? "reveal " : ""}${className}"${style ? ` style="${style}"` : ""}>
      <div class="group relative w-full overflow-hidden bg-surface ${aspectClass}">
        <button
          type="button"
          data-project-card="${item.id}"
          aria-label="Preview ${item.title} — ${item.category}, ${item.year}"
          class="block h-full w-full cursor-pointer text-left focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-[-2px] focus-visible:outline-ink"
        >
          ${mediaMarkup}
        </button>
        ${hoverOverlayMarkup}
      </div>
      ${captionMarkup}
    </article>
  `;
}

/**
 * Attaches hover/focus video playback and click-to-open handlers on rendered project cards.
 * @param {HTMLElement} root
 * @param {Array<object>} items
 * @param {(item: object, triggerEl: HTMLElement) => void} [onSelect]
 * @returns {() => void} Cleanup function
 */
export function bindProjectCards(root, items, onSelect) {
  if (!root) return () => {};

  const itemMap = new Map(items.map((item) => [item.id, item]));
  const cards = root.querySelectorAll("[data-project-card]");
  const cleanups = [];

  cards.forEach((card) => {
    const id = card.getAttribute("data-project-card");
    const item = itemMap.get(id);
    if (!item) return;

    const video = card.querySelector("[data-preview-video]");

    if (video instanceof HTMLVideoElement) {
      const playVideo = () => {
        const promise = video.play();
        if (promise && typeof promise.catch === "function") {
          promise.catch(() => {});
        }
      };

      const pauseVideo = () => {
        video.pause();
      };

      card.addEventListener("mouseenter", playVideo);
      card.addEventListener("mouseleave", pauseVideo);
      card.addEventListener("focus", playVideo);
      card.addEventListener("blur", pauseVideo);

      cleanups.push(() => {
        card.removeEventListener("mouseenter", playVideo);
        card.removeEventListener("mouseleave", pauseVideo);
        card.removeEventListener("focus", playVideo);
        card.removeEventListener("blur", pauseVideo);
      });
    }

    if (typeof onSelect === "function") {
      const handleClick = () => onSelect(item, card);
      card.addEventListener("click", handleClick);
      cleanups.push(() => card.removeEventListener("click", handleClick));
    }
  });

  return () => {
    cleanups.forEach((fn) => fn());
  };
}
