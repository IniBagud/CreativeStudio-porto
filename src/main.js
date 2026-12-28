import "./assets/styles/main.css";
import {
  ArrowDownRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  createIcons,
} from "lucide";
import { renderNavbar } from "./components/navbar.js";
import { renderFooter } from "./components/footer.js";
import {
  bindProjectCards,
  renderProjectCard,
} from "./components/projectCard.js";
import { createLightbox } from "./components/lightbox.js";
import { initMotion } from "./scripts/motion.js";
import { STUDIO_INFO } from "./data/navigation.js";
import { HERO_MEDIA, PORTFOLIO_ITEMS, SERVICES } from "./data/portfolio.js";

renderNavbar("#site-navbar");
renderFooter("#site-footer");

const lightbox = createLightbox();
const mainContent = document.querySelector("#main-content");

const FEATURED_ROWS = [
  ["work-01", "work-02"],
  ["work-03", "work-04"],
  ["work-05", "work-06"],
];

function parseAspectRatio(aspect) {
  if (typeof aspect !== "string") return 1;
  const [w, h] = aspect.split("/").map(Number);
  if (!w || !h) return 1;
  return Number((w / h).toFixed(4));
}

function renderHeroSection() {
  return `
    <section
      aria-label="Hero showcase"
      class="relative flex min-h-[92vh] w-full flex-col justify-end overflow-hidden bg-surface"
    >
      <img
        src="${HERO_MEDIA.image}"
        alt="${HERO_MEDIA.alt}"
        decoding="async"
        class="absolute inset-0 h-full w-full aspect-video object-cover object-center"
      />
      <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 bg-gradient-to-t from-canvas via-canvas/35 to-canvas/20"
      ></div>

      <div class="relative z-10 flex w-full flex-col gap-5 px-4 pt-32 pb-10 sm:px-6 sm:pb-14 lg:px-8">
        <span class="meta-label text-ink/75">
          ${STUDIO_INFO.disciplines.join(" / ")} &mdash; ${STUDIO_INFO.location}
        </span>

        <h1 class="font-display text-[clamp(2.85rem,9.5vw,8.25rem)] leading-[0.9] font-bold tracking-[-0.04em] text-ink">
          ${STUDIO_INFO.name}
        </h1>

        <div class="flex flex-col gap-5 border-t border-white/15 pt-5 sm:flex-row sm:items-end sm:justify-between">
          <p class="max-w-md text-sm leading-relaxed text-ink/80 sm:text-base">
            ${STUDIO_INFO.description}
          </p>

          <a
            href="#selected-work"
            class="meta-label group inline-flex w-fit items-center gap-2 border-b border-ink/60 pb-1 text-ink transition-colors duration-300 hover:border-ink"
          >
            Explore Work
            <i
              data-lucide="arrow-down-right"
              class="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
              stroke-width="1.5"
              aria-hidden="true"
            ></i>
          </a>
        </div>
      </div>
    </section>
  `;
}

function renderSelectedWorkSection() {
  const itemById = new Map(PORTFOLIO_ITEMS.map((item) => [item.id, item]));

  const justifiedRowsMarkup = FEATURED_ROWS.map((rowIds) => {
    const rowItems = rowIds
      .map((id) => itemById.get(id))
      .filter(Boolean)
      .map((item) => {
        const ratio = parseAspectRatio(item.aspect);
        return renderProjectCard(item, {
          lazy: true,
          reveal: true,
          className: "justified-item",
          style: `--ratio: ${ratio};`,
        });
      })
      .join("");

    return `<div class="justified-row">${rowItems}</div>`;
  }).join("");

  const socialItems = PORTFOLIO_ITEMS.filter(
    (item) => item.category === "Social",
  );
  const socialStripMarkup = socialItems
    .map((item) =>
      renderProjectCard(item, {
        lazy: true,
        reveal: true,
        className:
          "w-[72vw] shrink-0 snap-start sm:w-[42vw] md:w-[30vw] lg:w-[26vw]",
      }),
    )
    .join("");

  return `
    <section
      id="selected-work"
      aria-labelledby="selected-work-heading"
      class="w-full bg-canvas px-2 pt-14 pb-12 sm:px-3 sm:pt-20 sm:pb-16 lg:px-4"
    >
      <div class="reveal mb-3 flex items-baseline justify-between border-b border-line px-2 pb-4 sm:px-3">
        <h2 id="selected-work-heading" class="meta-label text-muted">
          01 &mdash; Selected Work
        </h2>
        <a
          href="/work.html"
          class="meta-label group inline-flex items-center gap-1.5 text-ink transition-opacity duration-300 hover:opacity-70"
        >
          View All
          <i
            data-lucide="arrow-up-right"
            class="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            stroke-width="1.5"
            aria-hidden="true"
          ></i>
        </a>
      </div>

      <div class="flex flex-col gap-3">
        ${justifiedRowsMarkup}
      </div>

      <div class="mt-10 sm:mt-14" data-social-section>
        <div class="flex items-center justify-between px-2 pb-3 sm:px-3">
          <span class="meta-label text-muted">Social &mdash; Vertical Cut (9:16)</span>
          <div class="flex items-center gap-1.5">
            <button
              type="button"
              data-social-prev
              aria-label="Geser ke kiri"
              class="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-line text-ink transition-all duration-300 hover:bg-surface"
            >
              <i data-lucide="chevron-left" class="h-4 w-4" stroke-width="1.5" aria-hidden="true"></i>
            </button>
            <button
              type="button"
              data-social-next
              aria-label="Geser ke kanan"
              class="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-line text-ink transition-all duration-300 hover:bg-surface"
            >
              <i data-lucide="chevron-right" class="h-4 w-4" stroke-width="1.5" aria-hidden="true"></i>
            </button>
          </div>
        </div>

        <div class="relative">
          <div
            data-social-fade-left
            aria-hidden="true"
            class="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#111111]/85 to-transparent opacity-0 transition-opacity duration-300"
          ></div>
          <div
            data-social-fade-right
            aria-hidden="true"
            class="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#111111]/85 to-transparent opacity-0 transition-opacity duration-300"
          ></div>

          <button
            type="button"
            data-social-prev
            aria-label="Geser ke kiri"
            class="hidden md:flex absolute top-1/2 left-3 z-20 h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-[#111111]/75 text-ink backdrop-blur-sm transition-all duration-300 hover:bg-[#181818]"
          >
            <i data-lucide="chevron-left" class="h-4 w-4" stroke-width="1.5" aria-hidden="true"></i>
          </button>
          <button
            type="button"
            data-social-next
            aria-label="Geser ke kanan"
            class="hidden md:flex absolute top-1/2 right-3 z-20 h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-[#111111]/75 text-ink backdrop-blur-sm transition-all duration-300 hover:bg-[#181818]"
          >
            <i data-lucide="chevron-right" class="h-4 w-4" stroke-width="1.5" aria-hidden="true"></i>
          </button>

          <div
            data-social-track
            class="social-strip flex snap-x snap-mandatory gap-2 overflow-x-auto scroll-smooth pb-1 sm:gap-3"
            aria-label="Social media vertical reel gallery"
          >
            ${socialStripMarkup}
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderServicesSection() {
  const initialService = SERVICES[0];

  const rowsMarkup = SERVICES.map((service, idx) => {
    const isActive = idx === 0;
    return `
      <button
        type="button"
        data-service-trigger="${service.id}"
        aria-pressed="${isActive}"
        class="group flex w-full cursor-pointer flex-col gap-2 border-b border-white/10 py-6 text-left transition-colors duration-300 sm:py-8 lg:py-10"
      >
        <div class="flex items-baseline justify-between gap-4">
          <div class="flex items-baseline gap-4 sm:gap-6">
            <span
              data-service-num
              class="meta-label transition-colors duration-300 ${
                isActive ? "text-ink" : "text-muted group-hover:text-ink"
              }"
            >
              ${service.index}
            </span>
            <h3
              data-service-title
              class="font-display text-2xl font-semibold tracking-tight transition-colors duration-300 sm:text-4xl lg:text-5xl ${
                isActive ? "text-ink" : "text-muted group-hover:text-ink"
              }"
            >
              ${service.title}
            </h3>
          </div>
          
        </div>
        <p
          data-service-desc
          class="pl-9 text-sm leading-relaxed transition-colors duration-300 sm:pl-12 ${
            isActive ? "text-ink/75" : "text-muted/65 group-hover:text-ink/70"
          }"
        >
          ${service.description}
        </p>
      </button>
    `;
  }).join("");

  const previewImagesMarkup = SERVICES.map((service, idx) => {
    const isActive = idx === 0;
    return `
      <img
        src="${service.image}"
        alt="${service.alt}"
        loading="lazy"
        decoding="async"
        data-service-image="${service.id}"
        class="absolute inset-0 h-full w-full aspect-[4/5] object-cover transition-all duration-700 ease-out ${
          isActive
            ? "scale-100 opacity-100"
            : "pointer-events-none scale-[1.04] opacity-0"
        }"
      />
    `;
  }).join("");

  return `
    <section
      id="services"
      aria-labelledby="services-heading"
      class="w-full border-t border-line bg-canvas px-2 pt-14 pb-16 sm:px-3 sm:pt-20 sm:pb-24 lg:px-4"
    >
      <div class="reveal mb-4 flex items-baseline justify-between px-2 pb-2 sm:px-3">
        <h2 id="services-heading" class="meta-label text-muted">
          02 &mdash; Services
        </h2>
        <span class="meta-label text-muted">Interactive Index</span>
      </div>

      <div class="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
        <div class="order-2 flex flex-col justify-center border-t border-white/10 px-2 sm:px-3 lg:order-1 lg:col-span-7 lg:px-4">
          ${rowsMarkup}
        </div>

        <div class="order-1 lg:order-2 lg:col-span-5">
          <div class="relative aspect-[4/5] w-full overflow-hidden bg-surface">
            ${previewImagesMarkup}
            <div
              aria-hidden="true"
              class="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-canvas/80 via-canvas/20 to-transparent p-4"
            >
              <span data-service-caption class="meta-label text-ink">
                ${initialService.index} &mdash; ${initialService.title}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function bindServicesIndex(root) {
  const section = root.querySelector("#services");
  if (!section) return;

  const triggers = section.querySelectorAll("[data-service-trigger]");
  const images = section.querySelectorAll("[data-service-image]");
  const caption = section.querySelector("[data-service-caption]");

  const serviceById = new Map(SERVICES.map((service) => [service.id, service]));
  let activeId = SERVICES[0]?.id;

  const setActiveService = (serviceId) => {
    if (!serviceId || serviceId === activeId) return;
    const activeService = serviceById.get(serviceId);
    if (!activeService) return;

    activeId = serviceId;

    triggers.forEach((btn) => {
      const selected = btn.getAttribute("data-service-trigger") === serviceId;
      btn.setAttribute("aria-pressed", String(selected));

      const num = btn.querySelector("[data-service-num]");
      const title = btn.querySelector("[data-service-title]");
      const arrow = btn.querySelector("[data-service-arrow]");
      const desc = btn.querySelector("[data-service-desc]");

      num?.classList.toggle("text-ink", selected);
      num?.classList.toggle("text-muted", !selected);

      title?.classList.toggle("text-ink", selected);
      title?.classList.toggle("text-muted", !selected);

      desc?.classList.toggle("text-ink/75", selected);
      desc?.classList.toggle("text-muted/65", !selected);

      arrow?.classList.toggle("text-ink", selected);
      arrow?.classList.toggle("translate-x-0.5", selected);
      arrow?.classList.toggle("-translate-y-0.5", selected);
      arrow?.classList.toggle("text-muted/60", !selected);
    });

    images.forEach((img) => {
      const selected = img.getAttribute("data-service-image") === serviceId;
      img.classList.toggle("opacity-100", selected);
      img.classList.toggle("scale-100", selected);
      img.classList.toggle("opacity-0", !selected);
      img.classList.toggle("scale-[1.04]", !selected);
      img.classList.toggle("pointer-events-none", !selected);
    });

    if (caption) {
      caption.textContent = `${activeService.index} — ${activeService.title}`;
    }
  };

  triggers.forEach((btn) => {
    const id = btn.getAttribute("data-service-trigger");
    btn.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse") {
        setActiveService(id);
      }
    });
    btn.addEventListener("focus", () => setActiveService(id));
    btn.addEventListener("click", () => setActiveService(id));
  });
}

function bindSocialStrip(root) {
  const section = root.querySelector("[data-social-section]");
  if (!section) return;

  const track = section.querySelector("[data-social-track]");
  if (!track) return;

  const prevButtons = section.querySelectorAll("[data-social-prev]");
  const nextButtons = section.querySelectorAll("[data-social-next]");
  const fadeLeft = section.querySelector("[data-social-fade-left]");
  const fadeRight = section.querySelector("[data-social-fade-right]");

  const getScrollStep = () => {
    const firstCard = track.firstElementChild;
    if (!firstCard) return Math.max(track.clientWidth * 0.8, 240);

    const cardWidth = firstCard.getBoundingClientRect().width;
    const styles = window.getComputedStyle(track);
    const gap = parseFloat(styles.columnGap || styles.gap || "0") || 0;
    return cardWidth + gap;
  };

  const updateControls = () => {
    const atStart = track.scrollLeft <= 2;
    const atEnd =
      track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;

    prevButtons.forEach((btn) => {
      btn.disabled = atStart;
      btn.classList.toggle("opacity-30", atStart);
      btn.classList.toggle("pointer-events-none", atStart);
    });

    nextButtons.forEach((btn) => {
      btn.disabled = atEnd;
      btn.classList.toggle("opacity-30", atEnd);
      btn.classList.toggle("pointer-events-none", atEnd);
    });

    if (fadeLeft) {
      fadeLeft.classList.toggle("opacity-0", atStart);
      fadeLeft.classList.toggle("opacity-100", !atStart);
    }

    if (fadeRight) {
      fadeRight.classList.toggle("opacity-0", atEnd);
      fadeRight.classList.toggle("opacity-100", !atEnd);
    }
  };

  prevButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      track.scrollBy({ left: -getScrollStep(), behavior: "smooth" });
    });
  });

  nextButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      track.scrollBy({ left: getScrollStep(), behavior: "smooth" });
    });
  });

  track.addEventListener("scroll", updateControls, { passive: true });
  window.addEventListener("resize", updateControls);
  window.addEventListener("load", updateControls);

  updateControls();
  requestAnimationFrame(updateControls);
}

if (mainContent) {
  mainContent.innerHTML = `
    ${renderHeroSection()}
    ${renderSelectedWorkSection()}
    ${renderServicesSection()}
  `;

  createIcons({
    icons: { ArrowDownRight, ArrowUpRight, ChevronLeft, ChevronRight },
    root: mainContent,
  });

  bindProjectCards(mainContent, PORTFOLIO_ITEMS, (item, triggerEl) => {
    lightbox.open(item, triggerEl);
  });

  bindSocialStrip(mainContent);
  bindServicesIndex(mainContent);
  initMotion();
}
