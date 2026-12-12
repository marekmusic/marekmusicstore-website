import { cacheLife, cacheTag } from "next/cache";
import { odooImage, searchRead } from "./odoo";
import { odooSlug } from "./slug";

export type Category = {
  id: number;
  name: string;
  href: string;
  image: string | null;
};

type OdooCategory = {
  id: number;
  name: string;
  sequence: number;
  image_128: string | false;
};

/** Top-level shop categories (product.public.category without parent), in shop order. */
export async function getTopCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("categories");
  const rows = await searchRead<OdooCategory>(
    "product.public.category",
    [["parent_id", "=", false]],
    ["name", "sequence", "image_128"],
    { order: "sequence, name" },
  );
  return rows.map((c) => ({
    id: c.id,
    name: c.name,
    href: `/shop/category/${odooSlug(c.name, c.id)}`,
    image: c.image_128 ? odooImage("product.public.category", c.id, "image_512") : null,
  }));
}
