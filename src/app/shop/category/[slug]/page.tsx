import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";
import { getCatalog, getCategories, getCategoryDetail, idFromSlug, type CategoryNode } from "@/lib/catalog";
import { parseQuery } from "@/lib/listing";
import { Breadcrumb } from "@/components/shop/Breadcrumb";
import { ProductList, type SideLink } from "@/components/shop/ProductList";
import { ListSkeleton } from "@/components/shop/ListSkeleton";

type Props = PageProps<"/shop/category/[slug]">;

/** Prerender the top-level categories at build time; all others render on first visit. */
export async function generateStaticParams() {
  const cats = await getCategories();
  return cats.filter((c) => c.parentId === null).map((c) => ({ slug: c.href.split("/").pop()! }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const id = idFromSlug((await params).slug);
  const c = id ? await getCategoryDetail(id) : null;
  if (!c) return {};
  return {
    title: c.metaTitle ? { absolute: c.metaTitle } : c.name,
    description: c.metaDescription ?? `${c.name} kaufen bei Marek Music Store: Fachberatung, Schauraum in Etsdorf am Kamp, schneller Versand.`,
    alternates: { canonical: c.href },
  };
}

/** all categories below (and including) `root` */
function subtree(all: CategoryNode[], root: CategoryNode) {
  const depth = root.path.length;
  return all.filter((c) => c.path.length >= depth && c.path[depth - 1] === root.id);
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const id = idFromSlug(slug);
  if (!id) notFound();

  const [categories, detail] = await Promise.all([getCategories(), getCategoryDetail(id)]);
  const cat = categories.find((c) => c.id === id);
  if (!cat || !detail) notFound();
  if (decodeURIComponent(slug) !== decodeURIComponent(cat.href.split("/").pop()!)) permanentRedirect(cat.href);

  const byId = new Map(categories.map((c) => [c.id, c]));
  const crumbs = cat.path.map((pid) => byId.get(pid)!).filter(Boolean).map((c) => ({ name: c.name, href: c.href }));

  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-14">
      <Breadcrumb items={crumbs} />
      <h1 className="text-[32px] leading-tight md:text-[38px]">{cat.name}</h1>
      <Suspense fallback={<ListSkeleton />}>
        <CategoryProducts cat={cat} categories={categories} searchParams={searchParams} />
      </Suspense>
      {detail.descriptionHtml && (
        <section className="richtext mt-8 rounded-xl border border-line bg-white px-8 py-7" dangerouslySetInnerHTML={{ __html: detail.descriptionHtml }} />
      )}
    </div>
  );
}

async function CategoryProducts({
  cat,
  categories,
  searchParams,
}: {
  cat: CategoryNode;
  categories: CategoryNode[];
  searchParams: Props["searchParams"];
}) {
  const [catalog, sp] = await Promise.all([getCatalog(), searchParams]);
  const inTree = new Set(subtree(categories, cat).map((c) => c.id));
  const products = catalog.filter((p) => p.categoryIds.some((c) => inTree.has(c)));

  // side links: sub-categories, or the siblings when this is the lowest level
  const countIn = (c: CategoryNode) => {
    const ids = new Set(subtree(categories, c).map((x) => x.id));
    return catalog.filter((p) => p.categoryIds.some((x) => ids.has(x))).length;
  };
  const children = categories.filter((c) => c.parentId === cat.id);
  const linkSet = children.length ? children : categories.filter((c) => c.parentId === cat.parentId && cat.parentId !== null);
  const sideLinks: SideLink[] = linkSet
    .map((c) => ({ name: c.name, href: c.href, count: countIn(c), active: c.id === cat.id }))
    .filter((l) => l.count > 0);

  return (
    <>
      {children.length > 0 && (
        <div className="my-4 flex gap-2.5 overflow-x-auto pb-1 lg:hidden">
          {sideLinks.map((l) => (
            <Link key={l.href} href={l.href} className="shrink-0 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold">
              {l.name}
            </Link>
          ))}
        </div>
      )}
      <div className="mt-5">
        <ProductList
          products={products}
          query={parseQuery(sp)}
          base={cat.href}
          sideTitle={children.length ? "Kategorie" : "Weitere Kategorien"}
          sideLinks={sideLinks}
        />
      </div>
    </>
  );
}
