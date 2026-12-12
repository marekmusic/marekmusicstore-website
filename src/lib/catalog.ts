import { cacheLife, cacheTag } from "next/cache";
import { odooImage, searchRead } from "./odoo";
import { odooSlug } from "./slug";

export type Category = {
  id: number;
  name: string;
  href: string;
  image: string | null;
  productCount: number;
};

type OdooCategory = {
  id: number;
  name: string;
  sequence: number;
  parent_id: [number, string] | false;
  parent_path: string;
  image_128: string | false;
};

type OdooProductRef = { id: number; public_categ_ids: number[] };

/**
 * Top-level shop categories that contain at least one published product, in shop order.
 * Odoo has no category images, so each tile shows the first published product of that category.
 */
export async function getTopCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("categories");

  const [categories, products] = await Promise.all([
    searchRead<OdooCategory>(
      "product.public.category",
      [],
      ["name", "sequence", "parent_id", "parent_path", "image_128"],
      { order: "sequence, name" },
    ),
    searchRead<OdooProductRef>(
      "product.template",
      [["is_published", "=", true], ["public_categ_ids", "!=", false]],
      ["public_categ_ids"],
      { order: "website_sequence, id" },
    ),
  ]);

  // category id -> id of its top-level ancestor (parent_path looks like "96/71/")
  const rootOf = new Map<number, number>();
  for (const c of categories) rootOf.set(c.id, Number(c.parent_path.split("/")[0]));

  const count = new Map<number, number>();
  const firstProduct = new Map<number, number>();
  for (const p of products) {
    const roots = new Set(p.public_categ_ids.map((id) => rootOf.get(id)).filter((r): r is number => !!r));
    for (const r of roots) {
      count.set(r, (count.get(r) ?? 0) + 1);
      if (!firstProduct.has(r)) firstProduct.set(r, p.id);
    }
  }

  return categories
    .filter((c) => !c.parent_id && (count.get(c.id) ?? 0) > 0)
    .map((c) => {
      const productId = firstProduct.get(c.id);
      return {
        id: c.id,
        name: c.name,
        href: `/shop/category/${odooSlug(c.name, c.id)}`,
        productCount: count.get(c.id) ?? 0,
        image: c.image_128
          ? odooImage("product.public.category", c.id, "image_512")
          : productId
            ? odooImage("product.template", productId, "image_256")
            : null,
      };
    });
}
