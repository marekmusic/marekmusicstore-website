import Link from "next/link";
import { formatPrice, type ProductCard as Card } from "@/lib/catalog";
import { deliveryText, STOCK_COLOR, STOCK_LABEL, type Availability } from "@/lib/stock";

export function StockLine({ stock, supplierStock }: Availability) {
  return (
    <span className="text-[13px] leading-snug">
      <span className={`font-semibold ${STOCK_COLOR[stock]}`}>● {STOCK_LABEL[stock]}</span>
      <span className="block text-muted">{deliveryText({ stock, supplierStock })}</span>
    </span>
  );
}

export function ProductCard({ p }: { p: Card }) {
  // "Pauke Voyager (Kupfer, 32")" -> name and variant shown on separate lines
  const m = /^(.*?)\s*\(([^()]+)\)$/.exec(p.name);
  const [title, variant] = m ? [m[1], m[2]] : [p.name, null];
  return (
    <Link
      href={p.href}
      className="group relative flex flex-col gap-1.5 rounded-xl border border-line bg-white p-4 transition hover:border-gold hover:shadow-sm"
    >
      {(p.ribbon || p.comparePrice) && (
        <span className="absolute top-3 left-3 z-10 rounded-[5px] bg-gold px-2 py-[3px] text-[11.5px] font-bold text-ink">
          {p.ribbon ?? "Aktion"}
        </span>
      )}
      <div className="mb-2 flex h-[170px] items-center justify-center">
        {/* eslint-disable-next-line @next/next/no-img-element -- images come straight from Odoo */}
        <img src={p.image} alt={p.name} loading="lazy" className="max-h-[170px] max-w-full object-contain" />
      </div>
      {p.brand && (
        <span className="text-xs font-semibold tracking-[0.08em] text-muted uppercase">{p.brand}</span>
      )}
      <span className="line-clamp-2 text-[15px] leading-[1.3] font-semibold">{title}</span>
      {variant && <span className="line-clamp-2 text-[13px] leading-[1.3] text-muted">{variant}</span>}
      <span className="mt-auto pt-1 font-display text-[21px] font-bold">
        {p.fromPrice && <small className="font-sans text-xs font-normal text-muted">ab </small>}
        {formatPrice(p.price)}
        {p.comparePrice && (
          <s className="ml-2 font-sans text-[13px] font-normal text-muted">{formatPrice(p.comparePrice)}</s>
        )}
      </span>
      <StockLine stock={p.stock} supplierStock={p.supplierStock} />
    </Link>
  );
}
