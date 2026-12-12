import Link from "next/link";
import Image from "next/image";
import { getCatalog, getHomeRecommendations, getTopCategories, type CategoryTile, type ProductCard as Card } from "@/lib/catalog";
import { ProductCard } from "@/components/shop/ProductCard";

const GIFT_VOUCHER_URL = "/shop/geschenkgutschein-199";

async function load() {
  try {
    const [categories, recommendations, catalog] = await Promise.all([
      getTopCategories(),
      getHomeRecommendations(6),
      getCatalog(),
    ]);
    // brands with the most published products
    const n = new Map<string, Set<number>>();
    for (const p of catalog) if (p.brand) n.set(p.brand, (n.get(p.brand) ?? new Set()).add(p.templateId));
    const brands = [...n].sort((a, b) => b[1].size - a[1].size).slice(0, 10).map(([b]) => b);
    return { categories, recommendations, brands };
  } catch (e) {
    console.error("[home] Daten aus Odoo:", e);
    return { categories: [] as CategoryTile[], recommendations: [] as Card[], brands: [] as string[], error: true };
  }
}

export default async function Home() {
  const { categories, recommendations, brands, error } = await load();

  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-14">
      <div className="mt-6 grid gap-4 lg:grid-cols-[2fr_1fr]">
        <section
          className="relative overflow-hidden rounded-2xl bg-cover bg-center px-8 py-14 text-white md:px-14"
          style={{ backgroundImage: "url(/brand/hero-verlauf.jpg)" }}
        >
          <p className="text-[13px] font-bold tracking-[0.16em]">DRUMS & MORE · ETSDORF AM KAMP</p>
          <h1 className="mt-3 max-w-[430px] text-4xl leading-[1.04] md:text-5xl">Schlagwerk vom Fachhändler</h1>
          <p className="mt-4 max-w-[420px] text-lg">
            Pauken, Stabspiele und Konzertbecken von Bergerault, Majestic und Musser. Persönlich beraten, im Schauraum anspielen.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/shop/category/orchester-schlagwerk-96" className="rounded-lg bg-ink px-5 py-3 font-bold">Jetzt entdecken</Link>
            <Link href="/kontakt" className="rounded-lg border-[1.5px] border-white px-5 py-3 font-bold">Beratung anfragen</Link>
          </div>
        </section>
        <div className="grid gap-4">
          <Link href={GIFT_VOUCHER_URL} className="rounded-2xl border border-line bg-white p-7 hover:border-gold">
            <span className="text-xs font-bold tracking-[0.12em] text-gold-dark">DAS PERFEKTE GESCHENK</span>
            <span className="mt-1.5 block font-display text-[26px] font-bold">Geschenkgutschein</span>
            <span className="mt-1 block text-muted">Für Musiker jeden Alters, online einlösbar und im Schauraum.</span>
            <span className="mt-3 block font-bold">Gutschein kaufen →</span>
          </Link>
          <Link href="/service" className="rounded-2xl bg-ink p-7 text-white">
            <span className="text-xs font-bold tracking-[0.12em] text-gold">EIGENE WERKSTATT</span>
            <span className="mt-1.5 block font-display text-[24px] font-bold">Paukenservice & Reparatur</span>
            <span className="mt-1 block opacity-80">Fellwechsel, Stimmung, Mechanik. Auch für Musikvereine.</span>
            <span className="mt-3 block font-bold text-gold">Service ansehen →</span>
          </Link>
        </div>
      </div>

      <div className="mt-12 mb-4 flex items-baseline justify-between">
        <h2 className="text-[28px]">Alle Kategorien</h2>
        <Link href="/kategorien" className="text-sm font-semibold text-muted">Alle Unterkategorien →</Link>
      </div>
      {error ? (
        <p className="rounded-xl border border-line bg-white p-5 text-muted">
          Die Produktdaten konnten gerade nicht aus Odoo geladen werden.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3.5 md:grid-cols-4">
          {categories.map((c) => (
            <Link key={c.id} href={c.href} className="flex items-center gap-4 rounded-xl border border-line bg-white px-4 py-3.5 hover:border-gold">
              <div className="flex h-[70px] w-[84px] shrink-0 items-center justify-center">
                {c.image ? (
                  <Image src={c.image} alt="" width={84} height={70} className="max-h-[70px] w-auto object-contain" unoptimized />
                ) : (
                  <Image src="/brand/Emblem_Gold.svg" alt="" width={46} height={40} />
                )}
              </div>
              <span>
                <span className="block font-display text-[17px] font-bold">{c.name}</span>
                <span className="text-[13px] text-muted">{c.productCount} Produkte</span>
              </span>
            </Link>
          ))}
        </div>
      )}

      {recommendations.length > 0 && (
        <>
          <div className="mt-12 mb-4 flex items-baseline justify-between">
            <h2 className="text-[28px]">Unsere Empfehlungen</h2>
            <Link href="/shop" className="text-sm font-semibold text-muted">Alle Produkte →</Link>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
            {recommendations.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        </>
      )}

      <div className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          ["Gratis Versand ab € 69", "Innerhalb Österreichs, schnell und sicher verpackt."],
          ["Beratung vom Profi", "Wir spielen selbst und wissen, worauf es ankommt."],
          ["Eigene Werkstatt", "Service, Reparatur und Fellwechsel im Haus."],
          ["Miete statt Kauf", "Instrumente für Schule, Probe und Konzert mieten."],
        ].map(([t, d]) => (
          <div key={t} className="rounded-xl border border-line bg-white p-6">
            <span className="text-2xl text-gold">✓</span>
            <div className="mt-2 font-display text-lg font-bold">{t}</div>
            <p className="mt-1 text-sm text-muted">{d}</p>
          </div>
        ))}
      </div>

      {brands.length > 0 && (
        <>
          <h2 className="mt-12 mb-4 text-[28px]">Unsere Marken</h2>
          <div className="flex flex-wrap gap-3">
            {brands.map((b) => (
              <Link key={b} href={`/shop?marke=${encodeURIComponent(b)}`} className="rounded-xl border border-line bg-white px-6 py-4 font-display text-lg font-bold hover:border-gold">
                {b}
              </Link>
            ))}
          </div>
        </>
      )}

      <section className="mt-12 rounded-xl border border-line bg-white px-8 py-8">
        <h2 className="text-[28px]">Ihr Fachgeschäft für Schlagwerk in Niederösterreich</h2>
        <p className="mt-3 max-w-[900px] text-muted">
          Marek Music Store in Etsdorf am Kamp ist spezialisiert auf Schlagzeug, Percussion und Orchesterschlagwerk. Ob Pauken
          für den Musikverein, ein Xylophon für die Musikschule oder das erste Schlagzeug: Wir beraten persönlich, im Schauraum
          oder bei Ihnen vor Ort, und kümmern uns in der eigenen Werkstatt auch nach dem Kauf um Ihr Instrument.
        </p>
      </section>
    </div>
  );
}
