import { Page, Locator, expect } from '@playwright/test';

export class FiltersPage {
  readonly page: Page;
  readonly productLinks: Locator;

  constructor(page: Page) {
    this.page = page;
    this.productLinks = page.locator('a[href^="/product/"]');
  }

  async gotoHome() {
    await this.page.goto('https://practicesoftwaretesting.com/', { waitUntil: 'domcontentloaded' });
    await this.waitProductsLoaded();
  }

  async waitProductsLoaded() {
    await expect(this.productLinks.first()).toBeVisible({ timeout: 15000 });
  }

  async getProductsCount(): Promise<number> {
    return await this.productLinks.count().catch(() => 0);
  }

  async getFirstProductName(): Promise<string> {
    const first = this.productLinks.first();
    await expect(first).toBeVisible({ timeout: 15000 });
    return ((await first.innerText().catch(() => '')) || '').trim();
  }

  private async clickFirstVisible(locator: Locator): Promise<boolean> {
    const count = await locator.count().catch(() => 0);
    for (let i = 0; i < count; i++) {
      const el = locator.nth(i);
      const ok = await el.isVisible().catch(() => false);
      if (ok) {
        await el.click().catch(() => {});
        return true;
      }
    }
    return false;
  }

  private async fillIfVisible(locator: Locator, value: string): Promise<boolean> {
    const el = locator.first();
    const ok = await el.isVisible().catch(() => false);
    if (!ok) return false;
    await el.fill(value).catch(() => {});
    return true;
  }

  async applyFirstCategoryFilterSafe(): Promise<boolean> {
    const candidates = this.page.locator('aside input[type="checkbox"], aside input[type="radio"]');
    const clicked = await this.clickFirstVisible(candidates);
    if (!clicked) return false;
    await this.page.waitForTimeout(600);
    await this.waitProductsLoaded().catch(() => {});
    return true;
  }

  async applyFirstBrandFilterSafe(): Promise<boolean> {
    const candidates = this.page.locator('aside input[type="checkbox"], aside input[type="radio"]');
    const count = await candidates.count().catch(() => 0);
    if (count === 0) return false;

    for (let i = 1; i < count; i++) {
      const el = candidates.nth(i);
      if (await el.isVisible().catch(() => false)) {
        await el.click().catch(() => {});
        await this.page.waitForTimeout(600);
        await this.waitProductsLoaded().catch(() => {});
        return true;
      }
    }

    return await this.applyFirstCategoryFilterSafe();
  }

  async setPriceRangeSafe(min: number, max: number): Promise<boolean> {
    const minInput = this.page.locator(
      'input[placeholder*="min" i], input[name*="min" i], input[id*="min" i]'
    );
    const maxInput = this.page.locator(
      'input[placeholder*="max" i], input[name*="max" i], input[id*="max" i]'
    );

    const okMin = await this.fillIfVisible(minInput, String(min));
    const okMax = await this.fillIfVisible(maxInput, String(max));

    if (!okMin || !okMax) return false;

    await maxInput.first().press('Enter').catch(() => {});
    await this.page.waitForTimeout(800);
    await this.waitProductsLoaded().catch(() => {});
    return true;
  }

  async getVisiblePricesSafe(): Promise<number[]> {
    const texts = await this.page
      .locator('text=/\\$\\s*\\d+(\\.\\d+)?/')
      .allTextContents()
      .catch(() => []);

    const prices: number[] = [];
    for (const t of texts) {
      const m = t.match(/\$\s*(\d+(\.\d+)?)/);
      if (m) prices.push(Number(m[1]));
    }
    return prices;
  }

  async search(keyword: string) {
    const searchInput = this.page.getByPlaceholder('Search');
    await expect(searchInput).toBeVisible({ timeout: 15000 });
    await searchInput.fill(keyword);
    await this.page.getByRole('button', { name: /^search$/i }).click();
    await this.waitProductsLoaded();
  }
}
