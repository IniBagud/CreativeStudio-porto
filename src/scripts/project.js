import "../assets/styles/main.css";
import { ArrowLeft, ArrowRight, createIcons } from "lucide";
import { renderNavbar } from "../components/navbar.js";
import { renderFooter } from "../components/footer.js";
import { getAspectClass } from "../components/projectCard.js";
import { createLightbox } from "../components/lightbox.js";
import { initMotion } from "./motion.js";
import { getNextProject, getProjectBySlug } from "../data/portfolio.js";

renderNavbar("#site-navbar");
renderFooter("#site-footer");

const lightbox = createLightbox();
const mainContent = document.querySelector("#main-content");

const params = new URLSearchParams(window.location.search);
const slug = params.get("slug");
const project = getProjectBySlug(slug);
const nextProject = getNextProject(project.id);

document.title = `${project.title} — CreativeStudio`;

if (mainContent) {
  const isVertical = project.aspect === "9/16";
  const heroAspectClass = getAspectClass(project.aspect);

  const heroMediaMarkup = isVertical
    ? `
      <div class="flex min-h-[78vh] w-full items-center justify-center bg-surface px-4 pt-24 pb-10 sm:px-6">
        <button
          type="button"
          data-lightbox-media="hero"
          aria-label="Open ${project.title} in fullscreen"
          class="group relative cursor-pointer overflow-hidden bg-canvas"
        >
          <img
            src="${project.image}"
            alt="${project.title}"
            decoding="async"
            class="${heroAspectClass} max-h-[76vh] w-auto object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        </button>
      </div>
    `
    : `
      <div class="w-full bg-surface pt-16 sm:pt-0">
        <button
          type="button"
          data-lightbox-media="hero"
          aria-label="Open ${project.title} in fullscreen"
          class="group relative block w-full cursor-pointer overflow-hidden bg-surface ${heroAspectClass} max-h-[86vh]"
        >
          <img
            src="${project.image}"
            alt="${project.title}"
            decoding="async"
            class="h-full w-full ${heroAspectClass} object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        </button>
      </div>
    `;

  const galleryItems = Array.isArray(project.gallery) ? project.gallery : [];

  const galleryMarkup = galleryItems
    .map((media, idx) => {
      const aspectClass = getAspectClass(media.aspect);
      const spanClass =
        media.aspect === "16/9"
          ? "md:col-span-7 md:self-start"
          : "md:col-span-5 md:self-start";
      return `
        <figure class="reveal ${spanClass}">
          <button
            type="button"
            data-lightbox-media="gallery-${idx}"
            aria-label="Open ${media.alt || project.title} in fullscreen"
            class="group block w-full cursor-pointer overflow-hidden bg-surface"
          >
            <img
              src="${media.image}"
              alt="${media.alt || project.title}"
              loading="lazy"
              decoding="async"
              class="h-full w-full ${aspectClass} object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
          </button>
        </figure>
      `;
    })
    .join("");

  mainContent.innerHTML = `
    <article class="w-full bg-canvas">
      <section aria-label="Project hero visual">
        ${heroMediaMarkup}
      </section>

      <section
        aria-labelledby="project-title"
        class="w-full px-4 pt-10 pb-12 sm:px-6 sm:pt-14 sm:pb-16 lg:px-8"
      >
        <div class="reveal flex flex-col gap-8 border-b border-line pb-10 lg:flex-row lg:items-end lg:justify-between">
          <div class="flex flex-col gap-4">
            <a
              href="/work.html"
              class="meta-label group inline-flex w-fit items-center gap-2 text-muted transition-colors duration-300 hover:text-ink"
            >
              <i
                data-lucide="arrow-left"
                class="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-0.5"
                stroke-width="1.5"
                aria-hidden="true"
              ></i>
              Back to Work
            </a>

            <h1
              id="project-title"
              class="font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl lg:text-6xl"
            >
              ${project.title}
            </h1>

            <p class="max-w-xl text-sm leading-relaxed text-ink/80 sm:text-base">
              ${project.description}
            </p>
          </div>

          <dl class="grid grid-cols-3 gap-6 border-t border-line pt-5 lg:border-t-0 lg:pt-0">
            <div class="flex flex-col gap-1">
              <dt class="meta-label text-muted">Category</dt>
              <dd class="text-sm text-ink">${project.category}</dd>
            </div>
            <div class="flex flex-col gap-1">
              <dt class="meta-label text-muted">Year</dt>
              <dd class="text-sm text-ink">${project.year}</dd>
            </div>
            <div class="flex flex-col gap-1">
              <dt class="meta-label text-muted">Format</dt>
              <dd class="text-sm text-ink">${project.aspect}</dd>
            </div>
          </dl>
        </div>
      </section>

      ${
        galleryMarkup
          ? `
            <section
              aria-label="Project gallery"
              class="w-full px-2 pb-16 sm:px-3 sm:pb-24 lg:px-4"
            >
              <div class="mb-3 flex items-baseline justify-between px-2 pb-2 sm:px-3">
                <span class="meta-label text-muted">Gallery &mdash; Frames</span>
                <span class="meta-label text-muted">${String(galleryItems.length).padStart(2, "0")} Plates</span>
              </div>
              <div class="grid grid-cols-1 gap-2 sm:gap-3 md:grid-cols-12">
                ${galleryMarkup}
              </div>
            </section>
          `
          : ""
      }

      <nav
        aria-label="Project navigation"
        class="w-full border-t border-line px-4 py-10 sm:px-6 sm:py-14 lg:px-8"
      >
        <div class="reveal flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <a
            href="/work.html"
            class="meta-label group inline-flex w-fit items-center gap-2 text-muted transition-colors duration-300 hover:text-ink"
          >
            <i
              data-lucide="arrow-left"
              class="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5"
              stroke-width="1.5"
              aria-hidden="true"
            ></i>
            Back to Work
          </a>

          <a
            href="/project.html?slug=${encodeURIComponent(nextProject.slug)}"
            class="group flex flex-col items-start gap-1 sm:items-end"
          >
            <span class="meta-label text-muted">Next Project</span>
            <span class="font-display inline-flex items-center gap-3 text-2xl font-semibold tracking-tight text-ink transition-opacity duration-300 group-hover:opacity-75 sm:text-3xl">
              ${nextProject.title}
              <i
                data-lucide="arrow-right"
                class="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1"
                stroke-width="1.5"
                aria-hidden="true"
              ></i>
            </span>
          </a>
        </div>
      </nav>
    </article>
  `;

  createIcons({
    icons: { ArrowLeft, ArrowRight },
    root: mainContent,
  });

  const mediaMap = new Map();
  mediaMap.set("hero", project);
  galleryItems.forEach((media, idx) => {
    mediaMap.set(`gallery-${idx}`, {
      title: `${project.title} — Frame ${String(idx + 1).padStart(2, "0")}`,
      category: project.category,
      year: project.year,
      aspect: media.aspect,
      image: media.image,
      videoPreview: null,
      description: media.alt || project.description,
    });
  });

  mainContent.querySelectorAll("[data-lightbox-media]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-lightbox-media");
      const entry = mediaMap.get(key);
      if (entry) lightbox.open(entry, btn);
    });
  });

  initMotion();
}
