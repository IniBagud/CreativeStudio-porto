import "../assets/styles/main.css";
import { renderNavbar } from "../components/navbar.js";
import { renderFooter } from "../components/footer.js";
import { bindProjectCards, renderProjectCard } from "../components/projectCard.js";
import { createLightbox } from "../components/lightbox.js";
import { initPortfolioFilter } from "./filter.js";
import { initMotion } from "./motion.js";
import { PORTFOLIO_ITEMS } from "../data/portfolio.js";

renderNavbar("#site-navbar");
renderFooter("#site-footer");

const lightbox = createLightbox();
const mainContent = document.querySelector("#main-content");

const ALL_LAYOUT_SPANS = {
  "work-01": "md:col-span-8 md:self-start",
  "work-02": "md:col-span-4 md:self-start",
  "work-03": "md:col-span-4 md:self-end",
  "work-04": "md:col-span-8 md:self-end",
  "work-05": "md:col-span-6",
  "work-06": "md:col-span-6",
  "work-07": "md:col-span-3",
  "work-08": "md:col-span-3",
  "work-09": "md:col-span-3",
  "work-10": "md:col-span-3",
};

function getGridSpan(item, index, category) {
  if (category === "Social") return "col-span-1 md:col-span-3";
  if (category === "Video") return index === 0 ? "md:col-span-12" : "md:col-span-6";
  if (category === "Photo") return index === 2 ? "md:col-span-12" : "md:col-span-6";
  return ALL_LAYOUT_SPANS[item.id] || "md:col-span-6";
}

if (mainContent) {
  mainContent.innerHTML = `
    <section
      aria-labelledby="work-archive-heading"
      class="w-full bg-canvas px-2 pt-28 pb-16 sm:px-3 sm:pt-32 sm:pb-24 lg:px-4"
    >
      <header class="mb-8 flex flex-col gap-6 border-b border-line px-2 pb-6 sm:px-3 lg:flex-row lg:items-end lg:justify-between">
        <div class="flex flex-col gap-3">
          <span class="meta-label text-muted">01 &mdash; Archive</span>
          <h1
            id="work-archive-heading"
            class="font-display text-4xl font-bold tracking-tight text-ink sm:text-6xl"
          >
            Work Archive
          </h1>
          <p class="max-w-md text-sm leading-relaxed text-muted">
            Arsip pilihan fotografi studio, produksi video, dan konten vertikal. Klik gambar untuk layar penuh atau buka detail proyek.
          </p>
        </div>

        <nav
          aria-label="Filter projects by category"
          data-filter-bar
          class="flex flex-wrap items-center gap-6 sm:gap-8"
        ></nav>
      </header>

      <div
        data-archive-grid
        class="filter-grid grid grid-cols-1 gap-x-2 gap-y-6 sm:gap-x-3 sm:gap-y-8 md:grid-cols-12"
      ></div>
    </section>
  `;

  const filterBar = mainContent.querySelector("[data-filter-bar]");
  const archiveGrid = mainContent.querySelector("[data-archive-grid]");

  const motion = initMotion();
  let cleanupCards = () => {};

  const params = new URLSearchParams(window.location.search);
  const initialCategory = params.get("category") || "All";

  initPortfolioFilter({
    filterContainer: filterBar,
    gridContainer: archiveGrid,
    items: PORTFOLIO_ITEMS,
    initialCategory,
    onFilter: (filteredItems, category) => {
      cleanupCards();

      archiveGrid.classList.toggle("grid-cols-2", category === "Social");
      archiveGrid.classList.toggle("grid-cols-1", category !== "Social");

      archiveGrid.innerHTML = filteredItems
        .map((item, idx) =>
          renderProjectCard(item, {
            lazy: idx >= 2,
            caption: true,
            reveal: true,
            className: getGridSpan(item, idx, category),
          })
        )
        .join("");

      cleanupCards = bindProjectCards(
        archiveGrid,
        filteredItems,
        (item, triggerEl) => {
          lightbox.open(item, triggerEl);
        }
      );

      motion.refresh(archiveGrid);
    },
  });
}
