import { publicationSettings } from "../../config/publication.mjs";

// Return the status at request time instead of serving a prerendered sitemap file.
export const dynamic = "force-dynamic";

export function GET() {
  const { canonicalOrigin } = publicationSettings();
  if (!canonicalOrigin) return new Response("Not Found", { status: 404, headers: { "Cache-Control": "no-store" } });

  const home = new URL("/", canonicalOrigin).href;
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${home}</loc></url></urlset>`,
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
}
