import Image from "next/image";
import Link from "next/link";

const COLS: [string, [string, string][]][] = [
  ["Shop", [["Schlagzeug", "/shop"], ["Becken", "/shop"], ["Orchesterschlagwerk", "/shop"], ["Percussion", "/shop"], ["Gutscheine", "/shop"]]],
  ["Service", [["Paukenservice", "/service"], ["Vermietung", "/vermietung"], ["Beratungswelt", "/beratung"], ["FAQ", "/faq"], ["Versand & Zahlung", "/versand"]]],
  ["Unternehmen", [["Über uns", "/ueber-uns"], ["Marken", "/marken"], ["Kontakt & Anfahrt", "/kontakt"], ["Firmenfakten", "/fakten-marek-music-store"]]],
];

export function Footer() {
  return (
    <footer className="mt-14 bg-ink text-[14px] text-[#cfcac4]">
      <div className="mx-auto grid max-w-[1280px] gap-10 px-4 py-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Image src="/brand/logo_weiss.svg" alt="Marek Music Store" width={165} height={56} className="mb-4 h-14 w-auto" />
          <p>Ihr Fachgeschäft für Drums, Percussion und Orchesterschlagwerk in Niederösterreich.</p>
          <p className="mt-3">Obere Marktstraße 36<br />3492 Etsdorf am Kamp</p>
        </div>
        {COLS.map(([title, links]) => (
          <div key={title}>
            <h4 className="mb-3 text-base text-white">{title}</h4>
            <ul className="space-y-1.5">
              {links.map(([label, href]) => (
                <li key={label}><Link href={href} className="hover:text-white">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-[#3a3836]">
        <div className="mx-auto flex max-w-[1280px] justify-between px-4 py-4 text-[12.5px] text-[#8e8983]">
          <span>© 2026 Marek Music Store KG</span>
          <span>Impressum · AGB · Datenschutz · Widerruf</span>
        </div>
      </div>
    </footer>
  );
}
