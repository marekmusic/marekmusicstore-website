import Link from "next/link";

export function Breadcrumb({ items }: { items: { name: string; href?: string }[] }) {
  const all = [{ name: "Startseite", href: "/" }, ...items];
  return (
    <>
      <nav aria-label="Brotkrümel" className="mt-5 mb-2.5 text-[13.5px] text-muted">
        {all.map((it, i) => (
          <span key={i}>
            {i > 0 && " › "}
            {it.href && i < all.length - 1 ? (
              <Link href={it.href} className="hover:text-ink">{it.name}</Link>
            ) : (
              <b className="text-ink">{it.name}</b>
            )}
          </span>
        ))}
      </nav>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: all.map((it, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: it.name,
              ...(it.href ? { item: `https://www.marekmusicstore.at${it.href}` } : {}),
            })),
          }),
        }}
      />
    </>
  );
}
