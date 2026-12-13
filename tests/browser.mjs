import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { chromium, firefox, webkit } from "playwright";

import { publicationSettings } from "../src/config/publication.mjs";
import { profileProduction } from "./performance.mjs";

const fixtureOrigin = "https://portfolio.example";
assert.equal(publicationSettings({ VERCEL_ENV: "production", R_NOIR_PUBLIC_ORIGIN: fixtureOrigin }).canonicalOrigin, fixtureOrigin);
for (const env of [
  {},
  { VERCEL_ENV: "preview", R_NOIR_PUBLIC_ORIGIN: fixtureOrigin, VERCEL_URL: "preview.portfolio.example" },
  { VERCEL_ENV: "production", R_NOIR_PUBLIC_ORIGIN: "http://localhost:3000" },
  { VERCEL_ENV: "production", R_NOIR_PUBLIC_ORIGIN: "https://portfolio.example/path" },
]) {
  assert.equal(publicationSettings(env).canonicalOrigin, undefined);
}
assert.equal(publicationSettings({ VERCEL_ENV: "preview", VERCEL_URL: "preview.portfolio.example" }).metadataOrigin, "https://preview.portfolio.example");

const require = createRequire(import.meta.url);
const base = "http://127.0.0.1:4173";
const allowedPublicLinks = [
  "#about", "#connect", "#digital-identity", "#index", "#main", "#pasabuy", "#stack", "#top",
  "https://github.com/rickysanglay", "https://github.com/rickysanglay/r-noir",
];
const allowedPublicImages = ["/media/archive.svg", "/media/digital-identity.svg", "/media/pasabuy.svg"];
const localExclusions = await readFile(new URL("./local/publication-exclusions.json", import.meta.url), "utf8")
  .then(JSON.parse)
  .catch((error) => {
    if (error.code !== "ENOENT") throw error;
    return { patterns: [], removedAssets: [] };
  });
const excludedPatterns = localExclusions.patterns.map((pattern) => new RegExp(pattern, "i"));
const output = new URL(process.env.R_NOIR_RELEASE === "1" ? "../output/playwright/phase-4/" : "../output/playwright/", import.meta.url);
const server = spawn(process.execPath, [require.resolve("next/dist/bin/next"), "start", "--hostname", "127.0.0.1", "--port", "4173"], {
  stdio: "inherit",
  env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
});
let browser;

try {
  let ready = false;
  for (let attempt = 0; attempt < 60; attempt++) {
    assert.equal(server.exitCode, null, "Production server exited");
    ready = await fetch(base).then((response) => response.ok, () => false);
    if (ready) break;
    await delay(250);
  }
  assert(ready, "Production server did not start");
  await mkdir(output, { recursive: true });
  browser = await chromium.launch();
  console.log(`Chromium ${browser.version()}`);

  for (const width of [320, 390, 768, 1024, 1440, 1920]) {
    const context = await browser.newContext({ viewport: { width, height: width < 700 ? 844 : 920 }, hasTouch: width < 700 });
    const page = await context.newPage();
    const failures = [];
    page.on("pageerror", (error) => failures.push(error.message));
    page.on("console", (message) => {
      if (["error", "warning"].includes(message.type())) failures.push(message.text());
    });
    page.on("response", (response) => {
      if (response.status() >= 400) failures.push(`${response.status()} ${response.url()}`);
    });
    await page.addInitScript(() => {
      window.layoutShifts = 0; window.shiftDetails = [];
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) { window.layoutShifts += entry.value; window.shiftDetails.push({ value: entry.value, sources: entry.sources.map(({node, previousRect, currentRect}) => [node?.nodeName, node?.className, previousRect.y, currentRect.y]) }); }
        }
      }).observe({ type: "layout-shift", buffered: true });
    });
    assert((await page.goto(base)).ok());
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((img) => {
        img.loading = "eager";
        return img.decode();
      }));
      await Promise.all(document.getAnimations().map((animation) => animation.finished));
    });
    assert.equal(await page.locator("h1").count(), 1);
    assert.match(await page.locator("h1").innerText(), /THINK\.\s+BUILD\.\s+BREAK\.\s+EVOLVE\./);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    assert.equal(await page.locator(".register li").count(), 2);
    const register = page.locator(".register");
    const identityLink = register.getByRole("link", { name: /R\/\/ Digital Identity/ });
    assert.match(await identityLink.innerText(), /In Development/i);
    assert.match(await register.getByRole("link", { name: /Pasabuy/ }).innerText(), /Planned/i);
    assert.match(await page.locator("#pasabuy .project-status").innerText(), /Planned/i);
    assert.equal(await page.locator("#pasabuy a").count(), 0);
    assert.equal(await page.getByRole("link", { name: "R// source repository" }).getAttribute("href"), "https://github.com/rickysanglay/r-noir");
    const publicLinks = await page.locator("a[href]").evaluateAll((links) => [...new Set(links.map((link) => link.getAttribute("href")))].sort());
    const publicImages = await page.locator("img[src]").evaluateAll((images) => [...new Set(images.map((image) => image.getAttribute("src")))].sort());
    assert.deepEqual(publicLinks, allowedPublicLinks);
    assert.deepEqual(publicImages, allowedPublicImages);
    if (excludedPatterns.length) {
      const visibleText = await page.locator("body").innerText();
      const markup = await page.content();
      for (const pattern of excludedPatterns) {
        assert.doesNotMatch(visibleText, pattern);
        assert.doesNotMatch(markup, pattern);
      }
    }
    assert.equal(await page.locator(".hero h1 span").first().evaluate((element) => getComputedStyle(element).animationName), "signal-in");
    const geometry = await page.evaluate(() => ({
      terminalContainsText: [...document.querySelectorAll(".terminal dd")].every((element) => element.scrollWidth <= element.clientWidth && element.textContent.trim()),
      registerAfterHero: document.querySelector(".register").getBoundingClientRect().top >= document.querySelector(".hero-copy").getBoundingClientRect().bottom,
      targetHeights: [...document.querySelectorAll("nav a, .register a, .button")].map((element) => element.getBoundingClientRect().height),
      layoutShift: window.layoutShifts, shiftDetails: window.shiftDetails,
    }));
    assert(geometry.terminalContainsText, "Terminal text overflows");
    if (width < 700) assert(geometry.registerAfterHero, "Mobile register precedes hero copy");
    assert(geometry.targetHeights.every((height) => height >= 44));
    assert(geometry.layoutShift < 0.1, `Layout shift ${JSON.stringify(geometry.shiftDetails)}`);
    await page.screenshot({ path: fileURLToPath(new URL(`home-${width}.png`, output)), fullPage: true });

    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    assert(await skip.evaluate((element) => document.activeElement === element && getComputedStyle(element).outlineStyle !== "none" && element.getBoundingClientRect().top >= 0));
    await page.keyboard.press("Enter");
    await page.waitForURL("**/#main");
    assert.equal(await page.evaluate(() => document.activeElement.id), "main");

    for (const [label, fragment] of [["Index", "index"], ["Stack", "stack"], ["About", "about"], ["Connect", "connect"]]) {
      const link = page.getByRole("navigation").getByRole("link", { name: label });
      if (width < 700) await link.tap(); else await link.click();
      await page.waitForURL(`**/#${fragment}`);
    }
    await page.getByRole("link", { name: "Explore the index" }).click();
    await page.waitForURL("**/#index");
    await identityLink.focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    assert(await identityLink.evaluate((element) => {
      const style = getComputedStyle(element);
      return document.activeElement === element && style.outlineStyle === "solid" && parseFloat(style.outlineWidth) >= 2;
    }));
    await page.keyboard.press("Enter");
    await page.waitForURL("**/#digital-identity");
    await register.getByRole("link", { name: /Pasabuy/ }).click();
    await page.waitForURL("**/#pasabuy");
    assert.equal(await page.getByRole("link", { name: "Connect on GitHub" }).getAttribute("href"), "https://github.com/rickysanglay");
    assert.deepEqual(failures, []);
    console.log(`PASS ${width}px: layout, links, keyboard, targets, assets and console; CLS ${geometry.layoutShift.toFixed(3)}`);
    await context.close();
  }

  const reduced = await browser.newPage({ reducedMotion: "reduce", viewport: { width: 390, height: 844 } });
  const response = await reduced.goto(base);
  assert(response?.ok());
  const headers = response.headers();
  assert.match(headers["content-security-policy"], /frame-ancestors 'none'/);
  assert.equal(headers["x-frame-options"], "DENY");
  assert.equal(headers["x-content-type-options"], "nosniff");
  assert.equal(headers["referrer-policy"], "strict-origin-when-cross-origin");
  assert.match(headers["permissions-policy"], /camera=\(\).*geolocation=\(\)/);
  assert.equal(headers["x-robots-tag"], "noindex, nofollow");
  assert.equal(headers["x-powered-by"], undefined);
  assert.equal(await reduced.title(), "Ricky Joe Sanglay | R//");
  assert.equal(await reduced.locator("html").getAttribute("lang"), "en");
  assert.match(await reduced.locator('meta[name="description"]').getAttribute("content"), /Computer Science student/);
  assert.equal(await reduced.locator('link[rel="canonical"]').count(), 0);
  const robotsResponse = await reduced.request.get(new URL("/robots.txt", base).href);
  assert.equal(robotsResponse.status(), 200);
  assert.doesNotMatch(await robotsResponse.text(), /sitemap:|disallow:/i);
  assert.equal((await reduced.request.get(new URL("/sitemap.xml", base).href)).status(), 404);
  assert.equal(await reduced.evaluate(() => document.getAnimations().length), 0);
  assert(await reduced.locator("h1").isVisible());
  const robots = await reduced.locator('meta[name="robots"]').getAttribute("content");
  assert.match(robots, /noindex/);
  const icon = await reduced.locator('link[rel="icon"]').getAttribute("href");
  const og = await reduced.locator('meta[property="og:image"]').getAttribute("content");
  assert((await reduced.request.get(new URL(icon, base).href)).ok());
  const image = await reduced.request.get(new URL(new URL(og, base).pathname, base).href);
  assert.equal(image.status(), 200);
  assert.match(image.headers()["content-type"], /^image\/png/);
  const socialImage = await image.body();
  assert.equal(socialImage.readUInt32BE(16), 1200);
  assert.equal(socialImage.readUInt32BE(20), 630);
  await writeFile(new URL("opengraph.png", output), socialImage);
  for (const asset of localExclusions.removedAssets) {
    assert.equal((await reduced.request.get(new URL(asset, base).href)).status(), 404);
  }
  console.log("PASS reduced motion, noindex, favicon, and Open Graph PNG");
  if (excludedPatterns.length || localExclusions.removedAssets.length) {
    console.log("PASS local publication exclusion fixture");
  }


  const keyboard = await browser.newPage({ viewport: { width: 320, height: 844 }, reducedMotion: "reduce" });
  await keyboard.goto(base);
  const expectedFocus = await keyboard.locator("a[href]").evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  const visitedFocus = [];
  for (const href of expectedFocus) {
    await keyboard.keyboard.press("Tab");
    const focused = await keyboard.evaluate(() => {
      const element = document.activeElement;
      const box = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      const visibleX = (Math.max(box.left, 0) + Math.min(box.right, innerWidth)) / 2;
      const visibleY = (Math.max(box.top, 0) + Math.min(box.bottom, innerHeight)) / 2;
      return {
        href: element.getAttribute("href"), focusVisible: element.matches(":focus-visible"),
        hasOutline: style.outlineStyle !== "none" && parseFloat(style.outlineWidth) >= 2,
        inView: box.bottom > 0 && box.top < innerHeight && box.right > 0 && box.left < innerWidth,
        unobscured: element.contains(document.elementFromPoint(visibleX, visibleY)),
      };
    });
    assert(focused.focusVisible && focused.hasOutline && focused.inView && focused.unobscured, JSON.stringify(focused));
    assert.equal(focused.href, href);
    visitedFocus.push(href);
  }
  for (const width of [320, 390, 768]) {
    await keyboard.setViewportSize({ width, height: 844 });
    await keyboard.goto(base);
    await keyboard.addStyleTag({ content: "html { font-size: 200% }" });
    await keyboard.evaluate(() => document.fonts.ready);
    assert.equal(await keyboard.evaluate(() => document.documentElement.scrollWidth), width, `200% text overflow at ${width}px`);
  }
  console.log(`PASS full keyboard order (${visitedFocus.length} links), visible unobscured focus, and 200% text reflow at 320/390/768px`);
  await keyboard.close();

  if (process.env.R_NOIR_CROSS_BROWSER === "1") {
    for (const engine of [firefox, webkit]) {
      const crossBrowser = await engine.launch();
      try {
        for (const width of [390, 768, 1440]) {
          const page = await crossBrowser.newPage({ viewport: { width, height: 844 } });
          const errors = [];
          page.on("pageerror", (error) => errors.push(error.message));
          page.on("console", (message) => {
            if (["error", "warning"].includes(message.type())) errors.push(message.text());
          });
          page.on("response", (response) => {
            if (response.status() >= 400) errors.push(response.url());
          });
          assert((await page.goto(base)).ok());
          await page.evaluate(() => document.fonts.ready);
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
          await page.locator(".register").getByRole("link", { name: /R\/\/ Digital Identity/ }).click();
          await page.waitForURL("**/#digital-identity");
          assert.deepEqual(errors, []);
          console.log(`PASS ${engine.name()} ${crossBrowser.version()} at ${width}px: reflow, project register, assets and console`);
          await page.close();
        }
      } finally {
        await crossBrowser.close();
      }
    }
  }
  if (process.env.R_NOIR_PROFILE === "1") await profileProduction(browser, base, output);
} finally {
  await browser?.close();
  server.kill();
}
