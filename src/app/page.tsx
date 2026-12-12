import Link from "next/link";
import Image from "next/image";
import { getTopCategories, type Category } from "@/lib/catalog";

async function loadCategories(): Promise<{ categories: Category[]; error?: string }> {
  try {
    return { categories: await getTopCategories() };
  } catch (e) {
    console.error("[home] Kategorien aus Odoo:", e);
    return { categories: [], error: e instanceof Error ? e.message : String(e) };
  }
}

export default async function Home() {
  const { categories, error } = await loadCategories();

  return (
    <div className="mx-auto max-w-[1280px] px-4">
      <section
        className="relative mt-6 overflow-hidden rounded-2xl bg-cover bg-center px-8 py-14 text-white md:px-14"
        style={{ backgroundImage: "url(/brand/hero-verlauf.jpg)" }}
      >
        <p className="text-[13px] font-bold tracking-[0.16em]">DRUMS & MORE · ETSDORF AM KAMP</p>
        <h1 className="mt-3 max-w-[430px] text-4xl leading-[1.04] md:text-5xl">Schlagwerk vom Fachhändler</h1>
        <p className="mt-4 max-w-[420px] text-lg">
          Pauken, Stabspiele und Konzertbecken von Bergerault, Majestic und Musser. Persönlich beraten, im Schauraum anspielen.
        </p>
        <div className="mt-7 flex gap-3">
          <Link href="/shop" className="rounded-lg bg-ink px-5 py-3 font-bold">Jetzt entdecken</Link>
          <Link href="/kontakt" className="rounded-lg border-[1.5px] border-white px-5 py-3 font-bold">Beratung anfragen</Link>
        </div>
      </section>

      <div className="mt-12 mb-4 flex items-baseline justify-between">
        <h2 className="text-[28px]">Alle Kategorien</h2>
        <Link href="/shop" className="text-sm font-semibold text-muted">Zum Shop →</Link>
      </div>

      {error ? (
        <p className="rounded-xl border border-line bg-white p-5 text-muted">
          Kategorien konnten nicht aus Odoo geladen werden (Schnittstelle noch nicht eingerichtet).
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3.5 md:grid-cols-4">
          {categories.map((c) => (
            <Link key={c.id} href={c.href} className="flex items-center gap-4 rounded-xl border border-line bg-white px-4 py-3.5 hover:border-gold">
              <div className="flex h-[70px] w-[84px] items-center justify-center">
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
    </div>
  );
}
