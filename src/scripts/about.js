import "../assets/styles/main.css";
import { ArrowUpRight, createIcons } from "lucide";
import { renderNavbar } from "../components/navbar.js";
import { renderFooter } from "../components/footer.js";
import { initMotion } from "./motion.js";
import { STUDIO_INFO } from "../data/navigation.js";
import { ABOUT_MEDIA, SERVICES } from "../data/portfolio.js";

renderNavbar("#site-navbar");
renderFooter("#site-footer");

const mainContent = document.querySelector("#main-content");

if (mainContent) {
  const capabilitiesMarkup = SERVICES.map(
    (service) => `
      <li class="reveal flex flex-col gap-2 border-b border-white/10 py-5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8">
        <div class="flex items-baseline gap-4">
          <span class="meta-label text-muted">${service.index}</span>
          <h3 class="font-display text-lg font-semibold tracking-tight text-ink sm:text-xl">
            ${service.title}
          </h3>
        </div>
        <p class="max-w-sm pl-9 text-sm leading-relaxed text-muted sm:pl-0 sm:text-right">
          ${service.description}
        </p>
      </li>
    `
  ).join("");

  const directContacts = [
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

  const contactsMarkup = directContacts
    .map(
      (item) => `
        <a
          href="${item.href}"
          ${item.external ? 'target="_blank" rel="noopener noreferrer"' : ""}
          class="group flex items-center justify-between border-b border-line py-3.5 transition-colors duration-300 first:border-t"
        >
          <span class="flex items-baseline gap-6">
            <span class="meta-label w-24 shrink-0 text-muted">${item.label}</span>
            <span class="text-sm text-ink transition-opacity duration-300 group-hover:opacity-75">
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

  mainContent.innerHTML = `
    <section
      aria-labelledby="about-heading"
      class="w-full bg-canvas px-4 pt-28 pb-10 sm:px-6 sm:pt-32 lg:px-8"
    >
      <div class="flex flex-col gap-4 pb-8 sm:pb-10">
        <span class="meta-label text-muted">01 &mdash; About</span>
        <h1
          id="about-heading"
          class="font-display max-w-3xl text-4xl leading-[1.02] font-bold tracking-tight text-ink sm:text-6xl lg:text-7xl"
        >
          Visual craft for brands that prefer restraint.
        </h1>
      </div>

      <div class="w-full overflow-hidden bg-surface aspect-video max-h-[78vh]">
        <img
          src="${ABOUT_MEDIA.image}"
          alt="${ABOUT_MEDIA.alt}"
          decoding="async"
          class="h-full w-full aspect-video object-cover"
        />
      </div>
    </section>

    <section
      aria-label="Studio profile and capabilities"
      class="w-full bg-canvas px-4 pt-10 pb-20 sm:px-6 sm:pt-16 sm:pb-28 lg:px-8"
    >
      <div class="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <div class="reveal lg:col-span-5">
          <div class="overflow-hidden bg-surface aspect-[4/5] w-full">
            <img
              src="${ABOUT_MEDIA.secondaryImage}"
              alt="${ABOUT_MEDIA.secondaryAlt}"
              loading="lazy"
              decoding="async"
              class="h-full w-full aspect-[4/5] object-cover"
            />
          </div>
        </div>

        <div class="flex flex-col justify-between gap-12 lg:col-span-7">
          <div class="reveal flex flex-col gap-5">
            <span class="meta-label text-muted">Studio Profile</span>
            <p class="max-w-xl text-base leading-relaxed text-ink/90 sm:text-lg">
              ${STUDIO_INFO.name} adalah studio kreatif independen berbasis di ${STUDIO_INFO.location} yang berfokus pada fotografi studio, produksi video &amp; post-production, serta konten visual vertikal untuk media sosial. Kami mengutamakan pencahayaan terukur, komposisi tenang, dan cerita visual yang langsung terasa tanpa elemen berlebihan.
            </p>
          </div>

          <div>
            <span class="meta-label mb-3 block text-muted">Capabilities</span>
            <ul class="border-t border-white/10">
              ${capabilitiesMarkup}
            </ul>
          </div>

          <div class="reveal flex flex-col gap-3">
            <div class="flex items-baseline justify-between">
              <span class="meta-label text-muted">Direct Contact</span>
              <span class="meta-label text-muted">${STUDIO_INFO.location}</span>
            </div>
            <div class="flex flex-col">
              ${contactsMarkup}
            </div>
          </div>
        </div>
      </div>
    </section>
  `;

  createIcons({
    icons: { ArrowUpRight },
    root: mainContent,
  });

  initMotion();
}
