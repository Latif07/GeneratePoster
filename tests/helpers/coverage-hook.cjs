// Preloaded into each browser script: records V8 coverage of every page it opens.
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const MCR = require('monocart-coverage-reports');
const { ROOT, options, own } = require('../../scripts/coverage-options.cjs');

const report = MCR(options);
const fileUrl = (url) => {
  if (url.startsWith('file:')) return url;
  if (!url.startsWith('http://localhost:8765/')) return '';
  return pathToFileURL(path.join(ROOT, new URL(url).pathname)).href;
};

async function collect(page) {
  if (!page.recording) return;
  page.recording = false;
  const entries = await page.coverage.stopJSCoverage();
  const mine = entries.map((e) => ({ ...e, url: fileUrl(e.url.split('?')[0]) })).filter((e) => own(e.url));
  if (mine.length) await report.add(mine);
}

const launch = chromium.launch.bind(chromium);
chromium.launch = async (...args) => {
  const browser = await launch(...args);
  const pages = new Set();
  const flush = async (list) => { for (const page of list) if (!page.isClosed()) await collect(page); };
  const newContext = browser.newContext.bind(browser);
  browser.newContext = async (...a) => {
    const context = await newContext(...a);
    const newPage = context.newPage.bind(context);
    context.newPage = async () => {
      const page = await newPage();
      await page.coverage.startJSCoverage({ resetOnNavigation: false });
      page.recording = true;
      pages.add(page);
      const close = page.close.bind(page);
      page.close = async (...c) => { await flush([page]); return close(...c); };
      return page;
    };
    const close = context.close.bind(context);
    context.close = async (...c) => { await flush([...pages].filter((p) => p.context() === context)); return close(...c); };
    return context;
  };
  const close = browser.close.bind(browser);
  browser.close = async (...c) => { await flush(pages); return close(...c); };
  return browser;
};
