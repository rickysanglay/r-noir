function httpsOrigin(input) {
  if (!input) return undefined;

  try {
    const url = new URL(input);
    if (
      url.protocol === "https:" &&
      /^[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(url.hostname) &&
      !url.hostname.endsWith(".local") &&
      !url.port &&
      !url.username &&
      !url.password &&
      url.pathname === "/" &&
      !url.search &&
      !url.hash
    ) return url.origin;
  } catch {
    // An invalid origin leaves indexing disabled.
  }

  return undefined;
}

export function publicationSettings(env = process.env) {
  const canonicalOrigin = env.VERCEL_ENV === "production"
    ? httpsOrigin(env.R_NOIR_PUBLIC_ORIGIN)
    : undefined;
  const socialHostname = env.VERCEL_ENV === "preview"
    ? env.VERCEL_URL
    : env.VERCEL_PROJECT_PRODUCTION_URL;
  const socialOrigin = socialHostname ? httpsOrigin(`https://${socialHostname}`) : undefined;

  return {
    canonicalOrigin,
    metadataOrigin: canonicalOrigin ?? socialOrigin ?? "http://127.0.0.1:3000",
  };
}
