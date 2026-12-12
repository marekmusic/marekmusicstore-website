/** Same shape as Odoo's slug(): "<slugified name>-<id>". Keeps today's shop URLs. */
export function odooSlug(name: string, id: number) {
  const base = name
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/ß/g, "ss")
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_-]+/g, "-");
  return `${base}-${id}`;
}
