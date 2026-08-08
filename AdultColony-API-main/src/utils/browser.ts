import puppeteer, { Browser } from "puppeteer";

// Puppeteer scrapers (missav) used to launch a brand new Chrome process per
// request and never awaited each other, so a burst of concurrent searches
// could spawn a dozen browsers at once and race over the same temp profile
// dir on shutdown (Windows EBUSY on the lockfile) — that crashed the whole
// API process. Reusing one browser instance and only opening/closing a page
// per request avoids both the resource cost and the race.
let browserPromise: Promise<Browser> | null = null;
let pagesServedByCurrentBrowser = 0;

// Chromium's own memory footprint creeps up over a long-running session even
// when every page is closed correctly (its internal caches don't fully give
// memory back to the OS) — on a 1GB-capped container running Node + Cheerio
// alongside it, that creep was enough to push the whole process to 100%
// memory and stall every request (not just missav's), confirmed via
// `railway metrics` after a real production incident. Recycling the browser
// after a bounded number of pages forces Chromium to actually release that
// memory instead of accumulating it for the container's entire lifetime.
const MAX_PAGES_PER_BROWSER = Number(process.env.BROWSER_RECYCLE_AFTER) || 20;

async function launchBrowser(): Promise<Browser> {
  const browser = await puppeteer.launch({
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--disable-accelerated-2d-canvas",
      "--no-first-run",
      "--no-zygote",
      "--disable-gpu",
    ],
  });
  browser.on("disconnected", () => {
    browserPromise = null;
  });
  return browser;
}

export async function getSharedBrowser(): Promise<Browser> {
  if (!browserPromise) {
    pagesServedByCurrentBrowser = 0;
    browserPromise = launchBrowser();
  }
  try {
    return await browserPromise;
  } catch (err) {
    browserPromise = null;
    throw err;
  }
}

export async function withBrowserPage<T>(
  run: (page: import("puppeteer").Page) => Promise<T>
): Promise<T> {
  const browser = await getSharedBrowser();
  const page = await browser.newPage();
  try {
    return await run(page);
  } finally {
    try {
      await page.close();
    } catch {
      // Page may already be gone (browser crashed/restarted) — never let
      // cleanup failures surface as unhandled rejections.
    }

    pagesServedByCurrentBrowser++;
    if (pagesServedByCurrentBrowser >= MAX_PAGES_PER_BROWSER) {
      const toClose = browserPromise;
      browserPromise = null;
      toClose
        ?.then((b) => b.close())
        .catch(() => {
          // Already dead — nothing to clean up.
        });
    }
  }
}
