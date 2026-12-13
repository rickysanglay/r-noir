import { writeFile } from "node:fs/promises";

const cpuRate = 4;
const frameWindow = 1500;

function percentile(values, fraction) {
  const sorted = values.toSorted((a, b) => a - b);
  return sorted.length ? Number(sorted[Math.ceil(sorted.length * fraction) - 1].toFixed(1)) : null;
}

export async function profileProduction(browser, base, output) {
  const runs = [];
  for (const width of [390, 768, 1440]) {
    for (let run = 1; run <= 3; run++) {
      const context = await browser.newContext({
        viewport: { width, height: width === 390 ? 844 : 920 },
        hasTouch: width === 390,
      });
      try {
        const page = await context.newPage();
        const cdp = await context.newCDPSession(page);
        await cdp.send("Network.enable");
        await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
        await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpuRate });
        await page.addInitScript(({ frameWindow }) => {
          const metrics = { lcp: null, cls: 0, longTasks: [], events: [], frames: [], frameWindowComplete: false };
          window.releaseMetrics = metrics;
          const observe = (type, callback, options = {}) => {
            if (!PerformanceObserver.supportedEntryTypes.includes(type)) return;
            new PerformanceObserver((list) => list.getEntries().forEach(callback))
              .observe({ type, buffered: true, ...options });
          };
          observe("largest-contentful-paint", (entry) => { metrics.lcp = entry.startTime; });
          observe("layout-shift", (entry) => { if (!entry.hadRecentInput) metrics.cls += entry.value; });
          observe("longtask", (entry) => metrics.longTasks.push({ start: entry.startTime, duration: entry.duration }));
          observe("event", (entry) => {
            if (entry.interactionId) metrics.events.push({ name: entry.name, duration: entry.duration });
          }, { durationThreshold: 16 });
          let start;
          let previous;
          const sample = (now) => {
            start ??= now;
            if (previous !== undefined) metrics.frames.push(now - previous);
            previous = now;
            if (now - start < frameWindow) requestAnimationFrame(sample);
            else metrics.frameWindowComplete = true;
          };
          requestAnimationFrame(sample);
        }, { frameWindow });

        await page.goto(base);
        await page.waitForFunction(() => window.releaseMetrics.frameWindowComplete);
        const data = await page.evaluate(() => {
          const metrics = window.releaseMetrics;
          const fcp = performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? null;
          const resourceTotals = {};
          const typeFor = (name) => {
            const { pathname } = new URL(name);
            if (/\.js$/.test(pathname)) return "js";
            if (/\.css$/.test(pathname)) return "css";
            if (/\.woff2$/.test(pathname)) return "fonts";
            if (/\.(svg|png)$/.test(pathname)) return "images";
            return "other";
          };
          const resources = performance.getEntriesByType("resource");
          for (const resource of resources) {
            const totals = (resourceTotals[typeFor(resource.name)] ??= { requests: 0, transferBytes: 0, decodedBytes: 0 });
            totals.requests++;
            totals.transferBytes += resource.transferSize;
            totals.decodedBytes += resource.decodedBodySize;
          }
          const longTasks = metrics.longTasks.filter((task) => fcp !== null && task.start >= fcp);
          return {
            fcp, lcp: metrics.lcp, cls: metrics.cls, frames: metrics.frames,
            resourceTotals, resourceRequests: resources.length,
            longTasks,
            labBlockingMs: fcp === null ? null : longTasks.reduce((sum, task) => sum + task.duration - 50, 0),
          };
        });

        const index = page.getByRole("navigation").getByRole("link", { name: "Index" });
        if (width === 390) await index.tap(); else await index.click();
        await page.waitForURL("**/#index");
        await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        const interactionEvents = await page.evaluate(() => window.releaseMetrics.events);
        const { frames, ...metrics } = data;
        runs.push({
          width, run, ...metrics, frameSamples: frames.length,
          medianFrameMs: percentile(frames, 0.5), p95FrameMs: percentile(frames, 0.95),
          framesOver50Ms: frames.filter((frame) => frame > 50).length,
          interactionEvents,
        });
      } finally {
        await context.close();
      }
    }
  }

  const report = { browser: browser.version(), cpuRate, frameWindow, runs };
  await writeFile(new URL("performance.json", output), JSON.stringify(report, null, 2) + "\n");
  for (const { width, run, fcp, lcp, cls, frameSamples, medianFrameMs, p95FrameMs, labBlockingMs } of runs) {
    console.log(`PROFILE ${width}px #${run}: FCP ${fcp}ms, LCP ${lcp}ms, CLS ${cls.toFixed(3)}, ${frameSamples} frames, median/p95 ${medianFrameMs}/${p95FrameMs}ms, lab blocking ${labBlockingMs}ms`);
  }
}
