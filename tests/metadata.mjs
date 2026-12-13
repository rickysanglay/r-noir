import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { createRequire } from "node:module";
import { setTimeout as delay } from "node:timers/promises";
import { publicationSettings } from "../src/config/publication.mjs";

const next = createRequire(import.meta.url).resolve("next/dist/bin/next");
const port = "4188";
const base = `http://127.0.0.1:${port}`;
const defaultEnv = { ...process.env, NEXT_TELEMETRY_DISABLED: "1" };
for (const key of ["VERCEL_ENV", "VERCEL_URL", "VERCEL_PROJECT_PRODUCTION_URL", "R_NOIR_PUBLIC_ORIGIN"]) {
  delete defaultEnv[key];
}

assert.deepEqual(publicationSettings({ VERCEL_ENV: "production", VERCEL_PROJECT_PRODUCTION_URL: "social.example" }), {
  canonicalOrigin: undefined, metadataOrigin: "https://social.example",
});
for (const hostname of ["localhost", "127.0.0.1", "user@social.example", "social.example/path"]) {
  assert.equal(publicationSettings({ VERCEL_PROJECT_PRODUCTION_URL: hostname }).metadataOrigin, "http://127.0.0.1:3000");
}
assert.equal(publicationSettings({ VERCEL_ENV: "production", R_NOIR_PUBLIC_ORIGIN: "https://canonical.example/path" }).canonicalOrigin, undefined);

const scenarios = [
  { name: "local development", mode: "dev", env: {}, social: `http://localhost:${port}` },
  { name: "preview", mode: "start", env: {
    VERCEL_ENV: "preview", VERCEL_URL: "preview.example",
    VERCEL_PROJECT_PRODUCTION_URL: "production.example", R_NOIR_PUBLIC_ORIGIN: "https://production.example",
  }, social: "https://preview.example" },
  { name: "production before launch", mode: "start", env: {
    VERCEL_ENV: "production", VERCEL_PROJECT_PRODUCTION_URL: "production.example", VERCEL_URL: "deployment.example",
  }, social: "https://production.example" },
  { name: "production with simulated approval", mode: "start", env: {
    VERCEL_ENV: "production", VERCEL_PROJECT_PRODUCTION_URL: "production.example", R_NOIR_PUBLIC_ORIGIN: "https://approved.example",
  }, social: "https://approved.example", canonical: "https://approved.example" },
];

function build(env) {
  const result = spawnSync(process.execPath, [next, "build"], { env, stdio: "inherit" });
  if (result.error) throw result.error;
  assert.equal(result.status, 0, "Fixture build failed");
}

async function verify({ name, mode, env, social, canonical }) {
  const settings = { ...defaultEnv, ...env };
  if (mode === "start") build(settings);
  const server = spawn(process.execPath, [next, mode, "--hostname", "127.0.0.1", "--port", port], {
    env: settings, stdio: "inherit",
  });
  try {
    let home;
    for (let attempt = 0; attempt < 60; attempt++) {
      assert.equal(server.exitCode, null);
      home = await fetch(base, { headers: { "x-forwarded-host": "spoofed.example", "x-forwarded-proto": "https" } }).catch(() => null);
      if (home?.ok) break;
      await delay(250);
    }
    assert.equal(home?.status, 200, name);
    const html = await home.text();
    const robots = await fetch(`${base}/robots.txt`);
    const robotsText = await robots.text();
    const sitemap = await fetch(`${base}/sitemap.xml`);
    const sitemapText = await sitemap.text();
    const image = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
    assert(image);
    assert.equal(new URL(image).origin, social, name);
    const imageResponse = await fetch(`${base}${new URL(image).pathname}${new URL(image).search}`);
    assert.equal(imageResponse.status, 200);
    assert.match(imageResponse.headers.get("content-type"), /^image\/png/);
    await imageResponse.body?.cancel();
    assert.equal(robots.status, 200);
    if (canonical) {
      assert.equal(home.headers.get("x-robots-tag"), null);
      assert(html.includes('name="robots" content="index, follow"'));
      const canonicalLink = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
      assert.equal(new URL(canonicalLink).href, `${canonical}/`);
      assert(robotsText.includes(`Sitemap: ${canonical}/sitemap.xml`));
      assert.equal(sitemap.status, 200);
      assert.match(sitemap.headers.get("content-type"), /^application\/xml/);
      assert(sitemapText.includes(`<loc>${canonical}/</loc>`));
    } else {
      assert.equal(home.headers.get("x-robots-tag"), "noindex, nofollow");
      assert(html.includes('name="robots" content="noindex, nofollow"'));
      assert(!html.includes('rel="canonical"'));
      assert.doesNotMatch(robotsText, /sitemap:/i);
      assert.equal(sitemap.status, 404);
      assert.match(sitemap.headers.get("cache-control"), /no-store/);
      assert.equal(sitemapText, "Not Found");
    }
    console.log(`PASS ${name}: OG ${social}, canonical ${canonical ?? "absent"}, sitemap ${sitemap.status}`);
  } finally {
    if (server.exitCode === null) {
      const exited = once(server, "exit");
      server.kill();
      await exited;
    }
  }
}

try {
  for (const scenario of scenarios) await verify(scenario);
} finally {
  // Leave the normal unindexed build in place after the fixture builds.
  build(defaultEnv);
}
