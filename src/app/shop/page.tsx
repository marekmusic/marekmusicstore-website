import type { Metadata } from "next";
import { Suspense } from "react";
import { getCatalog, getTopCategories } from "@/lib/catalog";
import { parseQuery } from "@/lib/listing";
import { Breadcrumb } from "@/components/shop/Breadcrumb";
import { ProductList } from "@/components/shop/ProductList";
import { ListSkeleton } from "@/components/shop/ListSkeleton";

export const metadata: Metadata = {
  title: "Shop",
  description: "Alle Produkte von Marek Music Store: Schlagzeug, Becken, Orchesterschlagwerk, Percussion und Zubehör mit Fachberatung.",
  alternates: { canonical: "/shop" },
};

export default function ShopPage({ searchParams }: PageProps<"/shop">) {
  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-14">
      <Suspense fallback={<ListSkeleton />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Results({ searchParams }: { searchParams: PageProps<"/shop">["searchParams"] }) {
  const [sp, catalog, tops] = await Promise.all([searchParams, getCatalog(), getTopCategories()]);
  const query = parseQuery(sp);
  return (
    <>
      <Breadcrumb items={[{ name: query.search ? `Suche „${query.search}“` : "Shop" }]} />
      <h1 className="mb-5 text-[32px] md:text-[38px]">
        {query.search ? <>Suchergebnisse für „{query.search}“</> : "Alle Produkte"}
      </h1>
      <ProductList
        products={catalog}
        query={query}
        base="/shop"
        sideTitle="Kategorien"
        sideLinks={query.search ? undefined : tops.map((c) => ({ name: c.name, href: c.href, count: c.productCount }))}
      />
    </>
  );
}
