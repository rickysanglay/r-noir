import type { MetadataRoute } from "next";
import { publicationSettings } from "../config/publication.mjs";

export default function robots(): MetadataRoute.Robots {
  const { canonicalOrigin } = publicationSettings();

  return {
    // Let crawlers see the noindex response on unapproved builds.
    rules: { userAgent: "*", allow: "/" },
    sitemap: canonicalOrigin ? new URL("/sitemap.xml", canonicalOrigin).href : undefined,
  };
}
