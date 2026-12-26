export const FILTER_CATEGORIES = ["All", "Photo", "Video", "Social"];

const TRANSITION_MS = 180;

/**
 * Renders minimal underline-based category filters and smoothly transitions the grid on change.
 * @param {object} config
 * @param {HTMLElement} config.filterContainer
 * @param {HTMLElement} config.gridContainer
 * @param {Array<object>} config.items
 * @param {(filteredItems: Array<object>, category: string) => void} config.onFilter
 * @param {string} [config.initialCategory]
 */
export function initPortfolioFilter({
  filterContainer,
  gridContainer,
  items,
  onFilter,
  initialCategory = "All",
}) {
  if (!filterContainer || !gridContainer || !Array.isArray(items)) {
    return { setCategory: () => {}, destroy: () => {} };
  }

  const validInitial = FILTER_CATEGORIES.includes(initialCategory)
    ? initialCategory
    : "All";

  let activeCategory = validInitial;
  let swapTimer = null;

  const counts = FILTER_CATEGORIES.reduce((acc, cat) => {
    acc[cat] =
      cat === "All"
        ? items.length
        : items.filter((item) => item.category === cat).length;
    return acc;
  }, {});

  filterContainer.innerHTML = FILTER_CATEGORIES.map((category) => {
    const isActive = category === activeCategory;
    return `
      <button
        type="button"
        data-filter-category="${category}"
        aria-pressed="${isActive}"
        class="meta-label group relative cursor-pointer pb-2 transition-colors duration-300 ${
          isActive ? "text-ink" : "text-muted hover:text-ink"
        }"
      >
        <span>${category}</span>
        <span class="ml-1.5 text-[10px] tracking-normal text-muted/80">${counts[category]}</span>
        <span
          data-filter-underline
          aria-hidden="true"
          class="absolute inset-x-0 bottom-0 h-px bg-ink transition-opacity duration-300 ${
            isActive ? "opacity-100" : "opacity-0 group-hover:opacity-40"
          }"
        ></span>
      </button>
    `;
  }).join("");

  const buttons = Array.from(
    filterContainer.querySelectorAll("[data-filter-category]")
  );

  const getFiltered = (category) =>
    category === "All"
      ? items
      : items.filter((item) => item.category === category);

  const updateButtonStates = (category) => {
    buttons.forEach((btn) => {
      const selected = btn.getAttribute("data-filter-category") === category;
      btn.setAttribute("aria-pressed", String(selected));
      btn.classList.toggle("text-ink", selected);
      btn.classList.toggle("text-muted", !selected);

      const underline = btn.querySelector("[data-filter-underline]");
      underline?.classList.toggle("opacity-100", selected);
      underline?.classList.toggle("opacity-0", !selected);
    });
  };

  const setCategory = (category, { animate = true } = {}) => {
    const next = FILTER_CATEGORIES.includes(category) ? category : "All";
    activeCategory = next;
    updateButtonStates(next);

    if (swapTimer) {
      window.clearTimeout(swapTimer);
      swapTimer = null;
    }

    const filtered = getFiltered(next);

    if (!animate) {
      onFilter(filtered, next);
      return;
    }

    gridContainer.classList.add("is-filtering");
    swapTimer = window.setTimeout(() => {
      onFilter(filtered, next);
      requestAnimationFrame(() => {
        gridContainer.classList.remove("is-filtering");
      });
    }, TRANSITION_MS);
  };

  const handleClick = (event) => {
    const btn = event.target.closest?.("[data-filter-category]");
    if (!btn) return;
    const category = btn.getAttribute("data-filter-category");
    if (category === activeCategory) return;

    const url = new URL(window.location.href);
    if (category === "All") {
      url.searchParams.delete("category");
    } else {
      url.searchParams.set("category", category);
    }
    window.history.replaceState({}, "", url);

    setCategory(category, { animate: true });
  };

  filterContainer.addEventListener("click", handleClick);

  // Initial synchronous render
  onFilter(getFiltered(activeCategory), activeCategory);

  return {
    setCategory,
    destroy: () => {
      if (swapTimer) window.clearTimeout(swapTimer);
      filterContainer.removeEventListener("click", handleClick);
    },
  };
}
