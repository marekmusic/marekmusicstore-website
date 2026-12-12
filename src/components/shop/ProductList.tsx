import Link from "next/link";
import { formatPrice, type ProductCard as Card } from "@/lib/catalog";
import { queryHref, runQuery, SORTS, type ListQuery, type SortKey } from "@/lib/listing";
import { ProductCard } from "./ProductCard";
import { SortSelect } from "./SortSelect";

export type SideLink = { name: string; href: string; count: number; active?: boolean };

function Check({ on }: { on: boolean }) {
  return (
    <span
      className={`inline-flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded border-[1.5px] text-xs text-white ${
        on ? "border-ink bg-ink" : "border-[#bdb8b2] bg-white"
      }`}
    >
      {on ? "✓" : ""}
    </span>
  );
}

/**
 * Filter sidebar + product grid + paging. Filters are plain links (work without JavaScript
 * and every state has its own URL); they carry rel="nofollow" so Google indexes only the
 * unfiltered category pages.
 */
export function ProductList({
  products,
  query,
  base,
  sideTitle,
  sideLinks,
}: {
  products: Card[];
  query: ListQuery;
  base: string;
  sideTitle?: string;
  sideLinks?: SideLink[];
}) {
  const r = runQuery(products, query);
  const page = Math.min(query.page, r.pages);
  const href = (c: Partial<ListQuery>) => queryHref(base, query, c);
  const toggleBrand = (b: string) =>
    href({ brands: query.brands.includes(b) ? query.brands.filter((x) => x !== b) : [...query.brands, b] });

  const chips: { label: string; href: string }[] = [
    ...(query.inStock ? [{ label: "Auf Lager", href: href({ inStock: false }) }] : []),
    ...query.brands.map((b) => ({ label: b, href: toggleBrand(b) })),
    ...(query.min !== null || query.max !== null
      ? [{
          label: `${query.min !== null ? formatPrice(query.min) : "€ 0"} – ${query.max !== null ? formatPrice(query.max) : "∞"}`,
          href: href({ min: null, max: null }),
        }]
      : []),
  ];

  return (
    <div className="grid gap-7 lg:grid-cols-[280px_1fr]">
      <aside className="flex flex-col gap-4">
        <div className="rounded-xl border border-line bg-white px-5 pt-1 pb-4">
          {sideLinks && sideLinks.length > 0 && (
            <div className="border-b border-line py-4">
              <div className="mb-2 font-bold">{sideTitle ?? "Kategorie"}</div>
              {sideLinks.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`flex justify-between py-[5px] text-sm hover:text-gold-dark ${l.active ? "font-bold" : ""}`}
                >
                  {l.name} <span className="font-normal text-muted">{l.count}</span>
                </Link>
              ))}
            </div>
          )}

          <div className="border-b border-line py-4">
            <div className="mb-1.5 font-bold">Verfügbarkeit</div>
            <Link rel="nofollow" href={href({ inStock: !query.inStock })} className="flex items-center justify-between py-[5px] text-sm">
              <span className="flex items-center gap-2.5"><Check on={query.inStock} />Auf Lager</span>
              <span className="text-[13px] text-muted">{r.inStockCount}</span>
            </Link>
          </div>

          {r.brandCounts.length > 0 && (
            <details className="group border-b border-line py-4" open>
              <summary className="mb-1.5 flex cursor-pointer list-none justify-between font-bold">
                Marke <span className="group-open:hidden">+</span><span className="hidden group-open:inline">−</span>
              </summary>
              <div className="max-h-[260px] overflow-y-auto pr-1">
                {r.brandCounts.map(([b, n]) => (
                  <Link key={b} rel="nofollow" href={toggleBrand(b)} className="flex items-center justify-between py-[5px] text-sm">
                    <span className="flex items-center gap-2.5"><Check on={query.brands.includes(b)} />{b}</span>
                    <span className="text-[13px] text-muted">{n}</span>
                  </Link>
                ))}
              </div>
            </details>
          )}

          <form action={base} className="pt-4">
            <div className="mb-3 font-bold">Preis</div>
            {query.search && <input type="hidden" name="search" value={query.search} />}
            {query.brands.length > 0 && <input type="hidden" name="marke" value={query.brands.join(",")} />}
            {query.inStock && <input type="hidden" name="lager" value="1" />}
            {query.sort !== "relevanz" && <input type="hidden" name="sort" value={query.sort} />}
            <div className="flex items-center gap-2 text-[13.5px]">
              <input name="min" type="number" min={0} defaultValue={query.min ?? ""} placeholder={`€ ${r.priceRange[0]}`}
                className="w-full rounded-lg border border-line px-3 py-1.5" aria-label="Preis von" />
              <span>–</span>
              <input name="max" type="number" min={0} defaultValue={query.max ?? ""} placeholder={`€ ${r.priceRange[1]}`}
                className="w-full rounded-lg border border-line px-3 py-1.5" aria-label="Preis bis" />
            </div>
            <button className="mt-3 w-full rounded-lg border border-ink py-1.5 text-sm font-semibold hover:bg-ink hover:text-white">
              Preis anwenden
            </button>
          </form>
        </div>

        <div className="rounded-xl bg-ink p-5 text-white">
          <div className="font-display text-lg font-bold">Welches Instrument passt?</div>
          <p className="mt-1.5 mb-3 text-sm opacity-80">Wir beraten Musikvereine, Schulen und Musiker persönlich, auch vor Ort.</p>
          <Link href="/kontakt" className="font-bold text-gold">Beratung anfragen →</Link>
        </div>
      </aside>

      <div>
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <b>{r.total} {r.total === 1 ? "Produkt" : "Produkte"}</b>
            {chips.length > 0 && <span>· Filter:</span>}
            {chips.map((c) => (
              <Link key={c.label} rel="nofollow" href={c.href} className="rounded-full border border-line bg-white px-2.5 py-1 text-[13px] hover:border-ink">
                {c.label} ✕
              </Link>
            ))}
            {chips.length > 1 && (
              <Link rel="nofollow" href={queryHref(base, { ...query, brands: [], inStock: false, min: null, max: null }, {})} className="text-[13px] font-semibold text-gold-dark">
                Alle zurücksetzen
              </Link>
            )}
          </div>
          <SortSelect
            value={query.sort}
            options={(Object.keys(SORTS) as SortKey[]).map((k) => ({ key: k, label: SORTS[k], href: href({ sort: k }) }))}
          />
        </div>

        {r.items.length === 0 ? (
          <p className="rounded-xl border border-line bg-white p-8 text-center text-muted">
            Keine Produkte gefunden. Versuchen Sie es mit weniger Filtern oder fragen Sie uns, wir besorgen fast alles.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
            {r.items.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        )}

        {r.pages > 1 && <Pagination page={page} pages={r.pages} href={(n) => href({ page: n })} />}
      </div>
    </div>
  );
}

function Pagination({ page, pages, href }: { page: number; pages: number; href: (n: number) => string }) {
  const nums = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  const cell = "flex h-10 min-w-10 items-center justify-center rounded-xl border px-2 font-semibold";
  const out: React.ReactNode[] = [];
  nums.forEach((n, i) => {
    if (i > 0 && n - nums[i - 1] > 1) out.push(<span key={`gap${n}`} className={`${cell} border-line bg-white`}>…</span>);
    out.push(
      <Link key={n} href={href(n)} className={`${cell} ${n === page ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-ink"}`} aria-current={n === page ? "page" : undefined}>
        {n}
      </Link>,
    );
  });
  return (
    <nav className="mt-7 flex justify-center gap-2" aria-label="Seiten">
      {page > 1 && <Link href={href(page - 1)} className={`${cell} border-line bg-white`} aria-label="Vorherige Seite">‹</Link>}
      {out}
      {page < pages && <Link href={href(page + 1)} className={`${cell} border-line bg-white`} aria-label="Nächste Seite">›</Link>}
    </nav>
  );
}
