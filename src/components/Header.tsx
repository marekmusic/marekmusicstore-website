import Link from "next/link";
import Image from "next/image";

// Odoo category URLs (kept identical to the current shop)
const MAIN_CATEGORIES = [
  { name: "Schlagzeug", href: "/shop/category/akustische-drums-109" },
  { name: "Becken", href: "/shop/category/akustische-drums-becken-36" },
  { name: "Orchesterschlagwerk", href: "/shop/category/orchester-schlagwerk-96" },
  { name: "Percussion", href: "/shop/category/percussion-51" },
  { name: "Sticks & Schlägel", href: "/shop/category/schlagel-58" },
  { name: "E-Drums", href: "/shop/category/e-drums-162" },
  { name: "Zubehör", href: "/shop/category/zubehor-82" },
];

export function Header() {
  return (
    <header>
      <div className="bg-ink text-[13px] text-[#d9d6d2]">
        <div className="mx-auto flex max-w-[1280px] justify-between px-4 py-2">
          <div className="flex gap-7">
            <span><span className="text-gold">✓</span> Gratis Versand ab € 69</span>
            <span className="hidden md:inline"><span className="text-gold">✓</span> Persönliche Beratung vom Schlagwerk-Profi</span>
            <span className="hidden lg:inline"><span className="text-gold">✓</span> Paukenservice & Werkstatt</span>
          </div>
          <span className="hidden md:inline">
            Schauraum Etsdorf am Kamp · <b className="font-semibold text-gold">Mo–Fr 9–13 Uhr</b>
          </span>
        </div>
      </div>

      <div className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-4 md:flex-nowrap md:gap-10 md:py-5">
          <Link href="/" aria-label="Marek Music Store – Startseite">
            <Image src="/brand/Logo_lang_schwarz.svg" alt="Marek Music Store" width={220} height={30} priority className="h-auto w-[180px] md:w-[220px]" />
          </Link>
          <form action="/shop" className="order-last flex h-12 min-w-0 basis-full overflow-hidden rounded-[10px] border-2 border-ink md:order-none md:flex-1 md:basis-auto">
            <input
              name="search"
              placeholder="Suche nach Produkt, Marke oder Artikelnummer …"
              className="min-w-0 flex-1 bg-white px-4 outline-none"
            />
            <button className="w-14 bg-ink text-white" aria-label="Suchen">
              <svg viewBox="0 0 24 24" className="mx-auto h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth="2.2">
                <circle cx="10.5" cy="10.5" r="6.5" />
                <path d="M15.5 15.5L21 21" />
              </svg>
            </button>
          </form>
          <Link href="/warenkorb" className="text-sm font-semibold md:hidden">Warenkorb</Link>
          <nav className="hidden gap-6 text-center text-[12.5px] md:flex">
            <Link href="/kontakt">Schauraum</Link>
            <Link href="/konto">Anmelden</Link>
            <Link href="/warenkorb">Warenkorb</Link>
          </nav>
        </div>
      </div>

      <nav className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-[1280px] items-center gap-1 overflow-x-auto px-4 text-[14.5px] font-semibold whitespace-nowrap">
          <Link href="/kategorien" className="my-1.5 mr-2 rounded-lg bg-ink px-3.5 py-2 text-white">☰ Alle Kategorien</Link>
          {MAIN_CATEGORIES.map((c) => (
            <Link key={c.href} href={c.href} className="border-b-[3px] border-transparent px-3.5 py-3.5 hover:border-gold">
              {c.name}
            </Link>
          ))}
          <Link href="/service" className="ml-auto px-3.5 py-3.5 text-gold-dark">Service</Link>
          <Link href="/vermietung" className="px-3.5 py-3.5 text-gold-dark">Vermietung</Link>
          <Link href="/aktionen" className="px-3.5 py-3.5 text-signal">Aktionen</Link>
        </div>
      </nav>
    </header>
  );
}
