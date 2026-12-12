import type { ProductCard } from "./catalog";

/** Shop list filters, read from the URL so every filtered view is a shareable link. */
export type ListQuery = {
  search: string;
  brands: string[];
  inStock: boolean;
  min: number | null;
  max: number | null;
  sort: SortKey;
  page: number;
};

export const SORTS = {
  relevanz: "Empfehlung",
  "preis-auf": "Preis aufsteigend",
  "preis-ab": "Preis absteigend",
  neu: "Neueste zuerst",
  name: "Name A–Z",
} as const;
export type SortKey = keyof typeof SORTS;

export const PAGE_SIZE = 24;

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export function parseQuery(sp: SP): ListQuery {
  const num = (v: string) => (v && !Number.isNaN(Number(v)) ? Number(v) : null);
  const sort = one(sp.sort) as SortKey;
  return {
    search: one(sp.search).trim(),
    brands: one(sp.marke).split(",").map((b) => b.trim()).filter(Boolean),
    inStock: one(sp.lager) === "1",
    min: num(one(sp.min)),
    max: num(one(sp.max)),
    sort: sort in SORTS ? sort : "relevanz",
    page: Math.max(1, Number(one(sp.seite)) || 1),
  };
}

/** URL for the same list with some filters changed. Changing a filter resets to page 1. */
export function queryHref(base: string, q: ListQuery, change: Partial<ListQuery>) {
  const n = { ...q, ...(("page" in change) ? {} : { page: 1 }), ...change };
  const p = new URLSearchParams();
  if (n.search) p.set("search", n.search);
  if (n.brands.length) p.set("marke", n.brands.join(","));
  if (n.inStock) p.set("lager", "1");
  if (n.min !== null) p.set("min", String(n.min));
  if (n.max !== null) p.set("max", String(n.max));
  if (n.sort !== "relevanz") p.set("sort", n.sort);
  if (n.page > 1) p.set("seite", String(n.page));
  const s = p.toString();
  return s ? `${base}?${s}` : base;
}

const norm = (s: string) =>
  s.normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss").toLowerCase();

export function matchesSearch(p: ProductCard, search: string) {
  if (!search) return true;
  const hay = norm([p.name, p.brand, p.code, p.barcode].filter(Boolean).join(" "));
  return norm(search).split(/\s+/).every((w) => hay.includes(w));
}

export type ListResult = {
  items: ProductCard[];
  total: number;
  pages: number;
  /** brand -> count, computed without the brand filter so other brands stay selectable */
  brandCounts: [string, number][];
  inStockCount: number;
  priceRange: [number, number];
};

export function runQuery(all: ProductCard[], q: ListQuery): ListResult {
  const base = all.filter((p) => matchesSearch(p, q.search));
  const priceOk = (p: ProductCard) => (q.min === null || p.price >= q.min) && (q.max === null || p.price <= q.max);
  const stockOk = (p: ProductCard) => !q.inStock || p.stock === "in";
  const brandOk = (p: ProductCard) => !q.brands.length || (!!p.brand && q.brands.includes(p.brand));

  const brandCounts = new Map<string, number>();
  for (const p of base) if (p.brand && priceOk(p) && stockOk(p)) brandCounts.set(p.brand, (brandCounts.get(p.brand) ?? 0) + 1);
  const inStockCount = base.filter((p) => p.stock === "in" && priceOk(p) && brandOk(p)).length;

  const filtered = base.filter((p) => priceOk(p) && stockOk(p) && brandOk(p));
  const sorted = [...filtered];
  switch (q.sort) {
    case "preis-auf":
      sorted.sort((a, b) => a.price - b.price);
      break;
    case "preis-ab":
      sorted.sort((a, b) => b.price - a.price);
      break;
    case "neu":
      sorted.sort((a, b) => b.created.localeCompare(a.created));
      break;
    case "name":
      sorted.sort((a, b) => a.name.localeCompare(b.name, "de"));
      break;
    default: {
      // Odoo order, but products that can't be bought right now go to the end.
      // With a search, products whose name contains the search words come first.
      const words = norm(q.search).split(/\s+/).filter(Boolean);
      const nameHit = (p: ProductCard) => (words.length && words.every((w) => norm(p.name).includes(w)) ? 0 : 1);
      sorted.sort((a, b) => nameHit(a) - nameHit(b) || Number(a.stock === "out") - Number(b.stock === "out"));
    }
  }

  const prices = base.map((p) => p.price);
  const pages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const page = Math.min(q.page, pages);
  return {
    items: sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    total: sorted.length,
    pages,
    brandCounts: [...brandCounts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "de")),
    inStockCount,
    priceRange: prices.length ? [Math.floor(Math.min(...prices)), Math.ceil(Math.max(...prices))] : [0, 0],
  };
}
