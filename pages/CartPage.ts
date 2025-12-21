import { Page } from '@playwright/test';

export class CartPage {
  constructor(private page: Page) {}

  async openCheckout() {
    await this.page.goto('https://practicesoftwaretesting.com/checkout', {
      waitUntil: 'domcontentloaded',
    });
  }

  async getItemsCount(): Promise<number> {
    const rows = this.page.locator('table tbody tr').filter({ has: this.page.locator('button') });
    return await rows.count().catch(() => 0);
  }

  
  async removeFirstItemSafe(): Promise<boolean> {
    const rows = this.page.locator('table tbody tr').filter({ has: this.page.locator('button') });
    const count = await rows.count().catch(() => 0);
    if (count === 0) return false;

    const firstRow = rows.first();
    const removeBtn = firstRow.locator('button').last();

    const ok = await removeBtn.isVisible().catch(() => false);
    if (!ok) return false;

    await removeBtn.click().catch(() => {});
    await this.page.waitForTimeout(300);
    return true;
  }
}
