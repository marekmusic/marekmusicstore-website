"use client";

import { useEffect, useMemo, useState } from "react";
import type { ProductAttribute, ProductVariant } from "@/lib/catalog";
import { canOrderOnline, deliveryText, stockRank, STOCK_COLOR, STOCK_LABEL, type Stock } from "@/lib/stock";

const eur = new Intl.NumberFormat("de-AT", { style: "currency", currency: "EUR" });
const BAR: Record<Stock, { bar: string; width: string }> = {
  in: { bar: "bg-[#2f8a4f]", width: "100%" },
  incoming: { bar: "bg-[#b7791f]", width: "60%" },
  out: { bar: "bg-[#b7791f]", width: "25%" },
  store: { bar: "bg-gold", width: "100%" },
};

type Props = {
  name: string;
  brand: string | null;
  images: string[];
  options: ProductAttribute[];
  variants: ProductVariant[];
  basePrice: number;
  comparePrice: number | null;
  baseCode: string | null;
  baseStock: Stock;
  baseSupplierStock: boolean;
  ribbon: string | null;
};

/** Gallery and buy box. Picking options switches price, stock, article number and image. */
export function ProductView(p: Props) {
  const optionIds = useMemo(() => new Set(p.options.flatMap((o) => o.values.map((v) => v.id))), [p.options]);
  const first = [...p.variants].sort((a, b) => stockRank(a) - stockRank(b) || a.price - b.price)[0];
  const [sel, setSel] = useState<Record<number, number>>(() => {
    const s: Record<number, number> = {};
    for (const o of p.options) {
      const v = o.values.find((x) => first?.valueIds.includes(x.id)) ?? o.values[0];
      s[o.id] = v.id;
    }
    return s;
  });
  const [imgIdx, setImgIdx] = useState(0);

  // Variant links (same format as Odoo: ?attribute_values=<value ids>) open with that variant chosen.
  useEffect(() => {
    const ids = new URLSearchParams(window.location.search).get("attribute_values")?.split(",").map(Number) ?? [];
    if (!ids.length) return;
    const s: Record<number, number> = {};
    for (const o of p.options) {
      const v = o.values.find((x) => ids.includes(x.odooValueId));
      if (v) s[o.id] = v.id;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the URL is only readable after hydration
    if (Object.keys(s).length) setSel((cur) => ({ ...cur, ...s }));
  }, [p.options]);

  const chosen = Object.values(sel);
  const variant =
    p.variants.length <= 1
      ? p.variants[0]
      : p.variants.find((v) => chosen.every((id) => v.valueIds.includes(id) || !optionIds.has(id)));

  /** does a variant exist if this value is picked, keeping the other choices? */
  const exists = (attrId: number, valueId: number) => {
    const want = { ...sel, [attrId]: valueId };
    return p.variants.some((v) => Object.values(want).every((id) => v.valueIds.includes(id)));
  };
  const pick = (attrId: number, valueId: number) => {
    const want = { ...sel, [attrId]: valueId };
    if (!p.variants.some((v) => Object.values(want).every((id) => v.valueIds.includes(id)))) {
      // jump to the nearest existing combination that contains the clicked value
      const v = p.variants.find((x) => x.valueIds.includes(valueId));
      if (v) for (const o of p.options) {
        const hit = o.values.find((x) => v.valueIds.includes(x.id));
        if (hit) want[o.id] = hit.id;
      }
    }
    setSel(want);
    setImgIdx(0);
    // keep the address in sync, so the link can be shared and points to this variant
    const odooIds = p.options.map((o) => o.values.find((x) => x.id === want[o.id])?.odooValueId).filter(Boolean);
    window.history.replaceState(null, "", `${window.location.pathname}?attribute_values=${odooIds.join(",")}`);
  };

  const gallery = variant?.image ? [variant.image, ...p.images.slice(1)] : p.images;
  const price = variant?.price ?? p.basePrice;
  const stock = variant?.stock ?? p.baseStock;
  const supplierStock = variant?.supplierStock ?? p.baseSupplierStock;
  const orderable = canOrderOnline(stock) && !!variant;
  const code = variant?.code ?? p.baseCode;
  const bar = BAR[stock];

  return (
    <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr]">
      <div>
        <div className="relative flex aspect-[4/3] items-center justify-center rounded-2xl border border-line bg-white p-6">
          {p.ribbon && (
            <span className="absolute top-4 left-4 rounded-[5px] bg-gold px-2.5 py-1 text-xs font-bold">{p.ribbon}</span>
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={gallery[imgIdx] ?? gallery[0]} alt={p.name} className="max-h-full max-w-full object-contain" />
        </div>
        {gallery.length > 1 && (
          <div className="mt-3 flex gap-2.5 overflow-x-auto">
            {gallery.map((g, i) => (
              <button
                key={g}
                onClick={() => setImgIdx(i)}
                className={`flex h-20 w-24 shrink-0 items-center justify-center rounded-lg border bg-white p-1.5 ${i === imgIdx ? "border-ink" : "border-line"}`}
                aria-label={`Bild ${i + 1}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={g} alt="" className="max-h-full max-w-full object-contain" loading="lazy" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        {p.brand && <div className="text-[13px] font-semibold tracking-[0.1em] text-gold-dark uppercase">{p.brand}</div>}
        <h1 className="mt-1 text-[30px] leading-[1.1] md:text-[34px]">{p.name}</h1>
        {code && <div className="mt-2 text-[13.5px] text-muted">Art.-Nr. {code}</div>}

        <div className="mt-5 flex items-baseline gap-3">
          <span className="font-display text-[36px] font-bold">{eur.format(price)}</span>
          {p.comparePrice && p.comparePrice > price && (
            <s className="text-lg text-muted">{eur.format(p.comparePrice)}</s>
          )}
        </div>
        <div className="text-[13px] text-muted">inkl. 20 % MwSt., zzgl. Versand (gratis ab € 69)</div>

        {p.options.map((o) => (
          <div key={o.id} className="mt-5">
            <div className="mb-2 text-sm font-bold">
              {o.name}: <span className="font-normal">{o.values.find((v) => v.id === sel[o.id])?.name}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {o.values.map((v) => {
                const on = sel[o.id] === v.id;
                const ok = exists(o.id, v.id);
                return (
                  <button
                    key={v.id}
                    onClick={() => pick(o.id, v.id)}
                    className={`rounded-lg border-[1.5px] px-3.5 py-2 text-sm font-semibold ${
                      on ? "border-ink bg-ink text-white" : ok ? "border-line bg-white hover:border-ink" : "border-dashed border-line bg-white text-muted"
                    }`}
                    aria-pressed={on}
                  >
                    {v.color && <span className="mr-1.5 inline-block h-3 w-3 rounded-full align-[-1px]" style={{ background: v.color }} />}
                    {v.name}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        <div className="mt-6 rounded-xl border border-line bg-white p-4">
          <div className="flex flex-wrap justify-between gap-x-4 text-sm">
            <span className={`font-bold ${STOCK_COLOR[stock]}`}>● {STOCK_LABEL[stock]}</span>
            <span className="font-semibold">{deliveryText({ stock, supplierStock })}</span>
          </div>
          <div className="mt-2.5 h-1.5 rounded-full bg-line">
            <div className={`h-1.5 rounded-full ${bar.bar}`} style={{ width: bar.width }} />
          </div>
          {!variant && p.variants.length > 1 && (
            <div className="mt-2 text-sm text-muted">Diese Kombination gibt es nicht. Bitte wählen Sie eine andere.</div>
          )}
        </div>

        <div className="mt-4 flex gap-3">
          <input type="number" min={1} defaultValue={1} aria-label="Menge" className="w-20 rounded-xl border border-line bg-white px-3 text-center font-semibold" />
          <button
            disabled={!orderable}
            title="Der Warenkorb wird im nächsten Schritt angebunden"
            className="flex-1 rounded-xl bg-signal py-3.5 font-bold text-white disabled:cursor-not-allowed disabled:bg-[#bdb8b2]"
          >
            {stock === "store" ? "Nur im Store erhältlich" : "In den Warenkorb"}
          </button>
        </div>
        {stock === "store" && (
          <a href="/kontakt" className="mt-3 block text-center text-sm font-semibold text-gold-dark">Im Schauraum ansehen oder anfragen →</a>
        )}

        <div className="mt-5 grid grid-cols-3 gap-2.5 text-center text-[12.5px]">
          {["Persönliche Beratung", "Anspielen im Schauraum", "Service aus eigener Werkstatt"].map((t) => (
            <div key={t} className="rounded-xl border border-line bg-white px-2 py-3 font-semibold">
              <span className="block text-gold">✓</span>{t}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
