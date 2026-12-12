/**
 * Stock status and delivery time, as Lukas defined them (12.12.2026):
 * - everything can be ordered online, except products tagged "Nur im Store"
 * - Lagernd: 1–3 Werktage
 * - In Zulieferung: not in stock, but ordered from the supplier (open purchase order)
 * - Nicht lagernd: delivery "auf Anfrage", or 7–10 Werktage when the distributor
 *   (Artis, Gewa, Meinl) has it in stock (tag "Beim Lieferanten lagernd", checked daily)
 * - never show exact quantities
 */
export const TAG_STORE_ONLY = 10; // product.tag "Nur im Store (nicht online bestellbar)"
export const TAG_SUPPLIER_STOCK = 11; // product.tag "Beim Lieferanten lagernd"

export type Stock = "in" | "incoming" | "out" | "store";

export type Availability = { stock: Stock; supplierStock: boolean };

export function availabilityOf(p: {
  is_storable: boolean;
  qty_available: number;
  incoming_qty: number;
  tagIds: number[];
}): Availability {
  const supplierStock = p.tagIds.includes(TAG_SUPPLIER_STOCK);
  if (p.tagIds.includes(TAG_STORE_ONLY)) return { stock: "store", supplierStock };
  if (!p.is_storable || p.qty_available > 0) return { stock: "in", supplierStock };
  if (p.incoming_qty > 0) return { stock: "incoming", supplierStock };
  return { stock: "out", supplierStock };
}

export const STOCK_LABEL: Record<Stock, string> = {
  in: "Lagernd",
  incoming: "In Zulieferung",
  out: "Nicht lagernd",
  store: "Im Store ausgestellt",
};

export const STOCK_COLOR: Record<Stock, string> = {
  in: "text-[#2f8a4f]",
  incoming: "text-[#b7791f]",
  out: "text-[#b7791f]",
  store: "text-gold-dark",
};

export function deliveryText(a: Availability): string {
  if (a.stock === "store") return "Nicht online bestellbar, nur im Store erhältlich";
  if (a.stock === "in") return "Lieferzeit 1–3 Werktage";
  if (a.supplierStock) return "Lieferzeit 7–10 Werktage";
  return "Lieferzeit auf Anfrage";
}

export const canOrderOnline = (s: Stock) => s !== "store";

/** for "Empfehlung" sorting: what can be delivered soonest comes first */
export function stockRank(a: Availability) {
  return a.stock === "in" ? 0 : a.supplierStock && a.stock !== "store" ? 1 : a.stock === "incoming" ? 2 : a.stock === "out" ? 3 : 4;
}
