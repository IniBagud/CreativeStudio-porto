export const NAV_ITEMS = [
  { label: "Home", href: "/", path: "/" },
  { label: "Work", href: "/work.html", path: "/work.html" },
  { label: "About", href: "/about.html", path: "/about.html" },
  { label: "Contact", href: "#contact", isAnchor: true },
];

export const STUDIO_INFO = {
  name: "CreativeStudio",
  description:
    "Studio kreatif untuk fotografi editorial, produksi video, dan konten visual vertikal.",
  disciplines: ["Photo", "Video", "Social"],
  email: "creativestudioxxx.@gmail.com",
  emailHref: "mailto:creativestudioxxx.@gmail.com",
  instagram: "@CreativeStuxxx",
  instagramHref: "https://instagram.com/CreativeStuxxx",
  whatsapp: "081xxxxxx",
  whatsappHref: "https://wa.me/6281xxxxxx",
  location: "Indonesia — XXXX",
  year: new Date().getFullYear(),
};

/**
 * Normalizes a URL pathname so "/" and "/index.html" resolve identically.
 * @param {string} pathname
 * @returns {string}
 */
export function normalizePath(pathname = "/") {
  if (!pathname) return "/";

  const clean = pathname.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
  if (clean === "/index.html") return "/";

  return clean;
}

/**
 * Checks whether a navigation item matches the current pathname.
 * Anchor links (e.g. #contact) are never treated as active pages.
 * @param {{ href: string, path?: string, isAnchor?: boolean }} item
 * @param {string} [pathname]
 * @returns {boolean}
 */
export function isNavItemActive(
  item,
  pathname = typeof window !== "undefined" ? window.location.pathname : "/"
) {
  if (!item || item.isAnchor || !item.path) return false;

  return normalizePath(item.path) === normalizePath(pathname);
}
