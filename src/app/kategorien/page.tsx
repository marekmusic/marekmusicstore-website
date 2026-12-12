import type { Metadata } from "next";
import Link from "next/link";
import { getCatalog, getCategories } from "@/lib/catalog";
import { Breadcrumb } from "@/components/shop/Breadcrumb";

export const metadata: Metadata = { title: "Alle Kategorien", alternates: { canonical: "/kategorien" } };

/** Overview of all categories with their sub-categories (target of "☰ Alle Kategorien"). */
export default async function CategoriesPage() {
  const [categories, catalog] = await Promise.all([getCategories(), getCatalog()]);
  const count = (id: number) => {
    const ids = new Set(categories.filter((c) => c.path.includes(id)).map((c) => c.id));
    return catalog.filter((p) => p.categoryIds.some((x) => ids.has(x))).length;
  };
  const tops = categories.filter((c) => c.parentId === null).map((c) => ({ c, n: count(c.id) })).filter((x) => x.n > 0);
  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-14">
      <Breadcrumb items={[{ name: "Alle Kategorien" }]} />
      <h1 className="mb-6 text-[32px] md:text-[38px]">Alle Kategorien</h1>
      <div className="columns-1 gap-4 md:columns-2 lg:columns-3">
        {tops.map(({ c, n }) => (
          <div key={c.id} className="mb-4 break-inside-avoid rounded-xl border border-line bg-white p-5">
            <Link href={c.href} className="flex justify-between font-display text-lg font-bold hover:text-gold-dark">
              {c.name} <span className="font-sans text-sm font-normal text-muted">{n}</span>
            </Link>
            <ul className="mt-2 text-sm">
              {categories
                .filter((s) => s.parentId === c.id)
                .map((s) => ({ s, n: count(s.id) }))
                .filter((x) => x.n > 0)
                .map(({ s, n }) => (
                  <li key={s.id}>
                    <Link href={s.href} className="flex justify-between py-1 hover:text-gold-dark">
                      {s.name} <span className="text-muted">{n}</span>
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
