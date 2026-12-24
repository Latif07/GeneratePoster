// Opens the folded sections the way a user would: by pressing their summary. Hidden summaries are left alone.
export async function unfold(page, selectors = ['#themeCard', '#identCard', '#addressCard', '#typeBar .programs', '#dlOptions']) {
  await page.waitForSelector('.type-btn');
  for (const selector of selectors) {
    const summary = page.locator(selector + ':not([open]) > summary');
    if (await summary.count() && await summary.isVisible()) await summary.click();
  }
}
