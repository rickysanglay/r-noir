import { publicationSettings } from "./src/config/publication.mjs";

const { canonicalOrigin } = publicationSettings();

/** @type {import("next").NextConfig} */
const config = {
  poweredByHeader: false,
  async headers() {
    const headers = [
      { key: "Content-Security-Policy", value: "base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'none'" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      { key: "X-Frame-Options", value: "DENY" },
    ];

    if (!canonicalOrigin) headers.push({ key: "X-Robots-Tag", value: "noindex, nofollow" });
    return [{ source: "/:path*", headers }];
  },
};

export default config;
