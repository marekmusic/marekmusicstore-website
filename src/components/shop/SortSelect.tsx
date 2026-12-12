"use client";

import { useRouter } from "next/navigation";

/** Sort dropdown. Options carry the full target URL, so the server builds all links. */
export function SortSelect({ value, options }: { value: string; options: { key: string; label: string; href: string }[] }) {
  const router = useRouter();
  return (
    <label className="flex items-center gap-2 rounded-xl border border-line bg-white px-3.5 py-2 text-sm">
      Sortieren:
      <select
        className="bg-transparent font-bold outline-none"
        value={value}
        onChange={(e) => {
          const o = options.find((x) => x.key === e.target.value);
          if (o) router.push(o.href, { scroll: false });
        }}
      >
        {options.map((o) => (
          <option key={o.key} value={o.key}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
