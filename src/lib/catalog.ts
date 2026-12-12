import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { odooCall, odooImage, searchRead } from "./odoo";

/**
 * Catalog data from Odoo. Everything here is cached ("use cache") for a few minutes, so
 * visitors never wait for Odoo and Odoo is not hit on every page view. Filtering, sorting
 * and paging happen in JS on the cached lists (about 1,250 published products).
 *
 * URLs are taken from Odoo's own `website_url`, so the new shop keeps the old addresses
 * (important for Google).
 */

const BRAND_ATTRIBUTE_ID = 6; // product.attribute "Marke"
const HOME_TAG_ID = 9; // product.tag "Startseite" (set on variants as additional tag)

type M2O = [number, string] | false;

// ---------- Categories ----------

export type CategoryNode = {
  id: number;
  name: string;
  href: string;
  parentId: number | null;
  /** ids from the root down to this category, e.g. [96, 71] */
  path: number[];
  sequence: number;
  hasImage: boolean;
};

type OdooCategory = {
  id: number;
  name: string;
  sequence: number;
  parent_id: M2O;
  parent_path: string;
  website_url: string;
  image_128: string | false;
};

export async function getCategories(): Promise<CategoryNode[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("categories");

  const rows = await searchRead<OdooCategory>(
    "product.public.category",
    [],
    ["name", "sequence", "parent_id", "parent_path", "website_url", "image_128"],
    { order: "sequence, name" },
  );
  return rows.map((c) => ({
    id: c.id,
    name: c.name,
    href: c.website_url,
    parentId: c.parent_id ? c.parent_id[0] : null,
    path: c.parent_path.split("/").filter(Boolean).map(Number),
    sequence: c.sequence,
    hasImage: !!c.image_128,
  }));
}

export type CategoryDetail = {
  id: number;
  name: string;
  href: string;
  descriptionHtml: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
};

/** SEO texts and meta data of all categories, loaded in one request. */
async function getCategoryDetails(): Promise<Record<number, CategoryDetail>> {
  "use cache";
  cacheLife("hours");
  cacheTag("categories");

  const rows = await searchRead<{
    id: number;
    name: string;
    website_url: string;
    website_description: string | false;
    website_meta_title: string | false;
    website_meta_description: string | false;
  }>("product.public.category", [], ["name", "website_url", "website_description", "website_meta_title", "website_meta_description"]);
  return Object.fromEntries(
    rows.map((c) => [
      c.id,
      {
        id: c.id,
        name: c.name,
        href: c.website_url,
        descriptionHtml: cleanHtml(c.website_description),
        metaTitle: c.website_meta_title || null,
        metaDescription: c.website_meta_description || null,
      },
    ]),
  );
}

export async function getCategoryDetail(id: number): Promise<CategoryDetail | null> {
  return (await getCategoryDetails())[id] ?? null;
}

// ---------- Product list (cards) ----------

export type Stock = "in" | "order" | "out";

export type ProductCard = {
  id: number;
  name: string;
  href: string;
  image: string;
  price: number;
  /** true if variants have different prices: show "ab" */
  fromPrice: boolean;
  comparePrice: number | null;
  stock: Stock;
  ribbon: string | null;
  brand: string | null;
  categoryIds: number[];
  sequence: number;
  code: string | null;
  barcode: string | null;
  created: string;
};

type OdooTemplateRow = {
  id: number;
  name: string;
  website_url: string;
  list_price: number;
  compare_list_price: number;
  qty_available: number;
  allow_out_of_stock_order: boolean;
  is_storable: boolean;
  product_variant_count: number;
  website_ribbon_id: M2O;
  public_categ_ids: number[];
  website_sequence: number;
  default_code: string | false;
  barcode: string | false;
  create_date: string;
};

export function stockOf(p: { is_storable: boolean; qty_available: number; allow_out_of_stock_order: boolean }): Stock {
  if (!p.is_storable || p.qty_available > 0) return "in";
  return p.allow_out_of_stock_order ? "order" : "out";
}

export async function getCatalog(): Promise<ProductCard[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");

  const published = [["is_published", "=", true]];
  const [templates, variants, brandLines, brandValues] = await Promise.all([
    searchRead<OdooTemplateRow>(
      "product.template",
      published,
      [
        "name", "website_url", "list_price", "compare_list_price", "qty_available",
        "allow_out_of_stock_order", "is_storable", "product_variant_count", "website_ribbon_id",
        "public_categ_ids", "website_sequence", "default_code", "barcode", "create_date",
      ],
      { order: "website_sequence, id" },
    ),
    searchRead<{ product_tmpl_id: M2O; lst_price: number }>(
      "product.product",
      [["product_tmpl_id.is_published", "=", true]],
      ["product_tmpl_id", "lst_price"],
    ),
    searchRead<{ product_tmpl_id: M2O; value_ids: number[] }>(
      "product.template.attribute.line",
      [["attribute_id", "=", BRAND_ATTRIBUTE_ID], ["product_tmpl_id.is_published", "=", true]],
      ["product_tmpl_id", "value_ids"],
    ),
    searchRead<{ id: number; name: string }>(
      "product.attribute.value",
      [["attribute_id", "=", BRAND_ATTRIBUTE_ID]],
      ["name"],
    ),
  ]);

  const valueName = new Map(brandValues.map((v) => [v.id, v.name]));
  const brandOf = new Map<number, string>();
  for (const l of brandLines) {
    if (!l.product_tmpl_id || l.value_ids.length !== 1) continue; // several brands: no single brand
    const name = valueName.get(l.value_ids[0]);
    if (name) brandOf.set(l.product_tmpl_id[0], name);
  }

  const minPrice = new Map<number, number>();
  const maxPrice = new Map<number, number>();
  for (const v of variants) {
    if (!v.product_tmpl_id) continue;
    const t = v.product_tmpl_id[0];
    minPrice.set(t, Math.min(minPrice.get(t) ?? Infinity, v.lst_price));
    maxPrice.set(t, Math.max(maxPrice.get(t) ?? -Infinity, v.lst_price));
  }

  return templates.map((t) => {
    const min = minPrice.get(t.id) ?? t.list_price;
    const max = maxPrice.get(t.id) ?? t.list_price;
    return {
      id: t.id,
      name: t.name,
      href: t.website_url,
      image: odooImage("product.template", t.id, "image_512"),
      price: min,
      fromPrice: max > min,
      comparePrice: t.compare_list_price > min ? t.compare_list_price : null,
      stock: stockOf(t),
      ribbon: t.website_ribbon_id ? t.website_ribbon_id[1] : null,
      brand: brandOf.get(t.id) ?? null,
      categoryIds: t.public_categ_ids,
      sequence: t.website_sequence,
      code: t.default_code || null,
      barcode: t.barcode || null,
      created: t.create_date,
    };
  });
}

/** Products tagged "Startseite" in Odoo, in the order Odoo lists them. */
export async function getHomeRecommendations(limit = 6): Promise<ProductCard[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");

  const [variants, catalog] = await Promise.all([
    searchRead<{ product_tmpl_id: M2O }>(
      "product.product",
      [["additional_product_tag_ids", "in", [HOME_TAG_ID]], ["product_tmpl_id.is_published", "=", true]],
      ["product_tmpl_id"],
    ),
    getCatalog(),
  ]);
  const byId = new Map(catalog.map((p) => [p.id, p]));
  const seen = new Set<number>();
  const out: ProductCard[] = [];
  for (const v of variants) {
    if (!v.product_tmpl_id || seen.has(v.product_tmpl_id[0])) continue;
    seen.add(v.product_tmpl_id[0]);
    const p = byId.get(v.product_tmpl_id[0]);
    if (p) out.push(p);
  }
  // in-stock first, then the rest, so the home page leads with things that can be bought now
  out.sort((a, b) => Number(a.stock === "out") - Number(b.stock === "out"));
  return out.slice(0, limit);
}

// ---------- Top categories for the home page ----------

export type CategoryTile = {
  id: number;
  name: string;
  href: string;
  image: string | null;
  productCount: number;
};

export async function getTopCategories(): Promise<CategoryTile[]> {
  const [categories, products] = await Promise.all([getCategories(), getCatalog()]);
  const rootOf = new Map(categories.map((c) => [c.id, c.path[0]]));
  const count = new Map<number, number>();
  const firstProduct = new Map<number, number>();
  for (const p of products) {
    const roots = new Set(p.categoryIds.map((id) => rootOf.get(id)).filter((r): r is number => !!r));
    for (const r of roots) {
      count.set(r, (count.get(r) ?? 0) + 1);
      if (!firstProduct.has(r)) firstProduct.set(r, p.id);
    }
  }
  return categories
    .filter((c) => c.parentId === null && (count.get(c.id) ?? 0) > 0)
    .map((c) => {
      const productId = firstProduct.get(c.id);
      return {
        id: c.id,
        name: c.name,
        href: c.href,
        productCount: count.get(c.id) ?? 0,
        image: c.hasImage
          ? odooImage("product.public.category", c.id, "image_512")
          : productId
            ? odooImage("product.template", productId, "image_256")
            : null,
      };
    });
}

// ---------- Product detail ----------

export type AttributeValue = { id: number; name: string; priceExtra: number; color: string | null };
export type ProductAttribute = { id: number; name: string; values: AttributeValue[] };
export type ProductVariant = {
  id: number;
  valueIds: number[];
  price: number;
  code: string | null;
  stock: Stock;
  image: string | null;
};

export type ProductDetail = {
  id: number;
  name: string;
  href: string;
  descriptionHtml: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  price: number;
  comparePrice: number | null;
  stock: Stock;
  code: string | null;
  barcode: string | null;
  ribbon: string | null;
  brand: string | null;
  categoryIds: number[];
  images: string[];
  /** attributes the customer chooses (more than one value) */
  options: ProductAttribute[];
  /** attributes with a single value, shown as facts (e.g. Marke) */
  facts: { name: string; value: string }[];
  variants: ProductVariant[];
  alternativeIds: number[];
  accessoryTemplateIds: number[];
};

type OdooTemplateDetail = OdooTemplateRow & {
  is_published: boolean;
  description_ecommerce: string | false;
  website_meta_title: string | false;
  website_meta_description: string | false;
  product_template_image_ids: number[];
  alternative_product_ids: number[];
  accessory_product_ids: number[];
  product_variant_ids: number[];
};

export async function getProduct(id: number): Promise<ProductDetail | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("products", `product-${id}`);

  const [t] = await odooCall<OdooTemplateDetail[]>("product.template", "search_read", {
    domain: [["id", "=", id], ["is_published", "=", true]],
    fields: [
      "name", "website_url", "list_price", "compare_list_price", "qty_available",
      "allow_out_of_stock_order", "is_storable", "product_variant_count", "website_ribbon_id",
      "public_categ_ids", "website_sequence", "default_code", "barcode", "create_date",
      "is_published", "description_ecommerce", "website_meta_title", "website_meta_description",
      "product_template_image_ids", "alternative_product_ids", "accessory_product_ids",
      "product_variant_ids",
    ],
  });
  if (!t) return null;

  const [ptavs, variants, accessories] = await Promise.all([
    searchRead<{
      id: number;
      name: string;
      attribute_id: M2O;
      price_extra: number;
      html_color: string | false;
      ptav_active: boolean;
      attribute_line_id: M2O;
    }>(
      "product.template.attribute.value",
      [["product_tmpl_id", "=", id], ["ptav_active", "=", true]],
      ["name", "attribute_id", "price_extra", "html_color", "ptav_active", "attribute_line_id"],
    ),
    searchRead<{
      id: number;
      lst_price: number;
      default_code: string | false;
      qty_available: number;
      product_template_attribute_value_ids: number[];
      image_variant_128: string | false;
    }>(
      "product.product",
      [["product_tmpl_id", "=", id]],
      ["lst_price", "default_code", "qty_available", "product_template_attribute_value_ids", "image_variant_128"],
      { order: "lst_price, id" },
    ),
    t.accessory_product_ids.length
      ? odooCall<{ product_tmpl_id: M2O }[]>("product.product", "read", {
          ids: t.accessory_product_ids,
          fields: ["product_tmpl_id"],
        })
      : Promise.resolve([]),
  ]);

  // group attribute values by attribute, keeping Odoo's order
  const attrs = new Map<number, ProductAttribute>();
  for (const v of ptavs) {
    if (!v.attribute_id) continue;
    const [aid, aname] = v.attribute_id;
    if (!attrs.has(aid)) attrs.set(aid, { id: aid, name: aname, values: [] });
    attrs.get(aid)!.values.push({
      id: v.id,
      name: v.name,
      priceExtra: v.price_extra,
      color: v.html_color || null,
    });
  }
  const options = [...attrs.values()].filter((a) => a.values.length > 1);
  const facts = [...attrs.values()]
    .filter((a) => a.values.length === 1)
    .map((a) => ({ name: a.name, value: a.values[0].name }));
  const brand = attrs.get(BRAND_ATTRIBUTE_ID)?.values.length === 1 ? attrs.get(BRAND_ATTRIBUTE_ID)!.values[0].name : null;

  const variantRows: ProductVariant[] = variants.map((v) => ({
    id: v.id,
    valueIds: v.product_template_attribute_value_ids,
    price: v.lst_price,
    code: v.default_code || null,
    stock: stockOf({ ...t, qty_available: v.qty_available }),
    image: v.image_variant_128 ? odooImage("product.product", v.id, "image_1024") : null,
  }));

  const minPrice = variantRows.length ? Math.min(...variantRows.map((v) => v.price)) : t.list_price;

  return {
    id: t.id,
    name: t.name,
    href: t.website_url,
    descriptionHtml: cleanHtml(t.description_ecommerce),
    metaTitle: t.website_meta_title || null,
    metaDescription: t.website_meta_description || null,
    price: minPrice,
    comparePrice: t.compare_list_price > minPrice ? t.compare_list_price : null,
    stock: stockOf(t),
    code: t.default_code || null,
    barcode: t.barcode || null,
    ribbon: t.website_ribbon_id ? t.website_ribbon_id[1] : null,
    brand,
    categoryIds: t.public_categ_ids,
    images: [
      odooImage("product.template", t.id, "image_1024"),
      ...t.product_template_image_ids.map((i) => odooImage("product.image", i, "image_1024")),
    ],
    options,
    facts,
    variants: variantRows,
    alternativeIds: t.alternative_product_ids,
    accessoryTemplateIds: [
      ...new Set(accessories.map((a) => (a.product_tmpl_id ? a.product_tmpl_id[0] : 0)).filter(Boolean)),
    ],
  };
}

// ---------- helpers ----------

/** Odoo website HTML: strip Odoo snippet wrappers we don't style, keep the content. */
function cleanHtml(html: string | false): string | null {
  if (!html) return null;
  const text = html.replace(/<[^>]+>/g, "").trim();
  if (!text) return null;
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/\s(class|style|data-[\w-]+)="[^"]*"/g, "")
    .replace(/<a href="\/contactus"[^>]*>/g, '<a href="/kontakt">');
}

/** id at the end of an Odoo slug, e.g. "bergerault-voyager-pauke-279" -> 279 */
export function idFromSlug(slug: string): number | null {
  const m = /-(\d+)$/.exec(decodeURIComponent(slug)) ?? /^(\d+)$/.exec(slug);
  return m ? Number(m[1]) : null;
}

const eur = new Intl.NumberFormat("de-AT", { style: "currency", currency: "EUR" });
export function formatPrice(n: number) {
  return eur.format(n);
}
