import "server-only";

/**
 * Minimal client for Odoo's External JSON-2 API (Odoo 19+).
 * Docs: https://www.odoo.com/documentation/19.0/developer/reference/external_api.html
 *
 * Auth: `Authorization: Bearer <API key>`. In production the key comes from the
 * ODOO_API_KEY environment variable. In the Claude cloud environment the header may
 * instead be injected by a network secret, so a missing variable is not an error here.
 */
const ODOO_URL = process.env.ODOO_URL ?? "https://www.marekmusicstore.at";

export class OdooError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

export async function odooCall<T>(
  model: string,
  method: string,
  args: Record<string, unknown> = {},
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json; charset=utf-8",
  };
  if (process.env.ODOO_API_KEY) {
    headers.Authorization = `Bearer ${process.env.ODOO_API_KEY}`;
  }
  if (process.env.ODOO_DB) headers["X-Odoo-Database"] = process.env.ODOO_DB;

  const res = await fetch(`${ODOO_URL}/json/2/${model}/${method}`, {
    method: "POST",
    headers,
    body: JSON.stringify({ context: { lang: "de_DE" }, ...args }),
    cache: "no-store", // caching is done by the calling "use cache" functions
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new OdooError(
      `Odoo ${model}.${method} failed: ${res.status} ${text.slice(0, 300)}`,
      res.status,
    );
  }
  return (await res.json()) as T;
}

export function searchRead<T>(
  model: string,
  domain: unknown[],
  fields: string[],
  extra: { limit?: number; order?: string; offset?: number } = {},
) {
  return odooCall<T[]>(model, "search_read", { domain, fields, ...extra });
}

/** Public URL of a record image served by Odoo (publicly readable for published records). */
export function odooImage(model: string, id: number, field = "image_1024") {
  return `${ODOO_URL}/web/image/${model}/${id}/${field}`;
}
