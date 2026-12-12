import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { getCatalog, getCategories, getHomeRecommendations, getProduct, getTemplateCards, idFromSlug } from "@/lib/catalog";
import { Breadcrumb } from "@/components/shop/Breadcrumb";
import { ProductCard } from "@/components/shop/ProductCard";
import { canOrderOnline, deliveryText, STOCK_LABEL } from "@/lib/stock";
import { ProductView } from "@/components/shop/ProductView";

type Props = PageProps<"/shop/[slug]">;

/** Prerender the home-page products at build time; all others render on first visit. */
export async function generateStaticParams() {
  const recs = await getHomeRecommendations(6);
  return [...new Set(recs.map((p) => p.href.split("?")[0].split("/").pop()!))].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const id = idFromSlug((await params).slug);
  const p = id ? await getProduct(id) : null;
  if (!p) return {};
  return {
    title: p.metaTitle ? { absolute: p.metaTitle } : p.name,
    description: p.metaDescription ?? undefined,
    alternates: { canonical: p.href },
    openGraph: { images: [p.images[0]], type: "website" },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const id = idFromSlug(slug);
  if (!id) notFound();
  const [p, categories, catalog, templateCards] = await Promise.all([getProduct(id), getCategories(), getCatalog(), getTemplateCards()]);
  if (!p) notFound();
  if (decodeURIComponent(slug) !== decodeURIComponent(p.href.split("/").pop()!)) permanentRedirect(p.href);

  // breadcrumb: the deepest category of the product
  const byId = new Map(categories.map((c) => [c.id, c]));
  const main = p.categoryIds.map((c) => byId.get(c)).filter((c) => !!c).sort((a, b) => b.path.length - a.path.length)[0];
  const crumbs = main ? main.path.map((x) => byId.get(x)!).filter(Boolean).map((c) => ({ name: c.name, href: c.href })) : [];

  const variantCards = new Map(catalog.map((c) => [c.id, c]));
  const alternatives = p.alternativeIds.map((i) => templateCards.get(i)).filter((c) => !!c).slice(0, 4);
  const accessories = p.accessoryIds.map((i) => variantCards.get(i)).filter((c) => !!c).slice(0, 8);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    image: p.images,
    sku: p.code ?? undefined,
    gtin: p.barcode ?? undefined,
    brand: p.brand ? { "@type": "Brand", name: p.brand } : undefined,
    offers: {
      "@type": p.variants.length > 1 ? "AggregateOffer" : "Offer",
      priceCurrency: "EUR",
      ...(p.variants.length > 1
        ? { lowPrice: p.price, highPrice: Math.max(...p.variants.map((v) => v.price)), offerCount: p.variants.length }
        : { price: p.price }),
      availability: !canOrderOnline(p.stock)
        ? "https://schema.org/InStoreOnly"
        : p.stock === "in"
          ? "https://schema.org/InStock"
          : "https://schema.org/BackOrder",
      url: `https://www.marekmusicstore.at${p.href}`,
    },
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumb items={[...crumbs, { name: p.name }]} />
      <div className="mt-3">
        <ProductView
          name={p.name}
          brand={p.brand}
          images={p.images}
          options={p.options}
          variants={p.variants}
          basePrice={p.price}
          comparePrice={p.comparePrice}
          baseCode={p.code}
          baseStock={p.stock}
          baseSupplierStock={p.supplierStock}
          ribbon={p.ribbon}
        />
      </div>

      <section className="mt-12 rounded-xl border border-line bg-white px-8 py-7">
        <h2 className="mb-2 text-[22px]">Beschreibung</h2>
        {p.descriptionHtml ? (
          <div className="richtext" dangerouslySetInnerHTML={{ __html: p.descriptionHtml }} />
        ) : (
          <p className="text-muted">Zu diesem Produkt beraten wir Sie gerne persönlich.</p>
        )}
        {p.facts.length > 0 && (
          <dl className="mt-5 grid max-w-[520px] grid-cols-[160px_1fr] gap-y-1.5 text-sm">
            {p.facts.map((f) => (
              <div key={f.name} className="contents">
                <dt className="text-muted">{f.name}</dt>
                <dd className="font-semibold">{f.value}</dd>
              </div>
            ))}
            {p.code && <><dt className="text-muted">Art.-Nr.</dt><dd className="font-semibold">{p.code}</dd></>}
            <dt className="text-muted">Verfügbarkeit</dt><dd className="font-semibold">{STOCK_LABEL[p.stock]}, {deliveryText(p)}</dd>
          </dl>
        )}
      </section>

      {alternatives.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-[26px]">Alternativen</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {alternatives.map((c) => <ProductCard key={c.id} p={c} />)}
          </div>
        </section>
      )}
      {accessories.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-[26px]">Passendes Zubehör</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {accessories.map((c) => <ProductCard key={c.id} p={c} />)}
          </div>
        </section>
      )}
    </div>
  );
}
