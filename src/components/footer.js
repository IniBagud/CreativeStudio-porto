import { ArrowUpRight, createIcons } from "lucide";
import { STUDIO_INFO } from "../data/navigation.js";

function resolveContainer(target) {
  if (typeof target === "string") {
    return document.querySelector(target);
  }
  return target instanceof HTMLElement ? target : null;
}

/**
 * Renders the minimal Dark Gallery contact footer (#contact).
 * @param {string | HTMLElement} target
 */
export function renderFooter(target = "#site-footer") {
  const container = resolveContainer(target);
  if (!container) return;

  const contactLinks = [
    {
      label: "Email",
      value: STUDIO_INFO.email,
      href: STUDIO_INFO.emailHref,
      external: false,
    },
    {
      label: "Instagram",
      value: STUDIO_INFO.instagram,
      href: STUDIO_INFO.instagramHref,
      external: true,
    },
    {
      label: "WhatsApp",
      value: STUDIO_INFO.whatsapp,
      href: STUDIO_INFO.whatsappHref,
      external: true,
    },
  ];

  const linksMarkup = contactLinks
    .map(
      (item) => `
        <a
          href="${item.href}"
          ${item.external ? 'target="_blank" rel="noopener noreferrer"' : ""}
          class="group flex items-center justify-between border-b border-line py-4 transition-colors duration-300 first:border-t"
        >
          <span class="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-8">
            <span class="meta-label w-28 shrink-0 text-muted">${item.label}</span>
            <span class="text-sm font-normal text-ink transition-opacity duration-300 group-hover:opacity-75 sm:text-base">
              ${item.value}
            </span>
          </span>
          <i
            data-lucide="arrow-up-right"
            class="h-4 w-4 shrink-0 text-muted transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink"
            stroke-width="1.5"
            aria-hidden="true"
          ></i>
        </a>
      `
    )
    .join("");

  container.innerHTML = `
    <footer id="contact" class="border-t border-line bg-canvas text-ink">
      <div class="w-full px-4 pt-16 pb-10 sm:px-6 sm:pt-20 lg:px-8">
        <div class="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8">
          <div class="flex flex-col gap-4 lg:col-span-6">
            <span class="meta-label text-muted">Contact</span>
            <h2 class="font-display max-w-md text-2xl leading-tight font-semibold tracking-tight text-ink sm:text-4xl">
              Siap untuk proyek visual berikutnya?
            </h2>
            <p class="max-w-sm text-sm leading-relaxed text-muted">
              Terbuka untuk kolaborasi foto, produksi video, dan konten sosial. Hubungi kami untuk diskusi singkat.
            </p>
          </div>

          <div class="flex flex-col justify-end lg:col-span-6">
            ${linksMarkup}
          </div>
        </div>

        <div class="mt-16 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div class="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span class="meta-label text-muted">${STUDIO_INFO.location}</span>
            <span class="meta-label text-muted">${STUDIO_INFO.disciplines.join(" / ")}</span>
          </div>
          <span class="meta-label text-muted">
            &copy; ${STUDIO_INFO.year} ${STUDIO_INFO.name}
          </span>
        </div>
      </div>
    </footer>
  `;

  createIcons({
    icons: { ArrowUpRight },
    root: container,
  });
}
