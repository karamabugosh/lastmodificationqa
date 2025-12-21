import { Page, expect, Locator } from '@playwright/test';

export class ProductsPage {
  readonly page: Page;

  
  readonly productLinks: Locator;

  constructor(page: Page) {
    this.page = page;
    this.productLinks = page.locator('a[href^="/product/"]');
  }

  async goto() {
    await this.page.goto('https://practicesoftwaretesting.com/', {
      waitUntil: 'domcontentloaded',
    });

   
    await expect(this.page).toHaveURL(/practicesoftwaretesting\.com/);
  }

  async expectProductsVisible() {
    
    await expect(this.productLinks.first()).toBeVisible({ timeout: 15_000 });
  }

  async searchProduct(keyword: string) {
    const searchInput = this.page.getByPlaceholder('Search');

    await expect(searchInput).toBeVisible({ timeout: 15_000 });
    await searchInput.fill(keyword);

    await this.page.getByRole('button', { name: /^search$/i }).click();

    
    await expect(this.productLinks.first()).toBeVisible({ timeout: 15_000 });
  }

  async openFirstProductDetails() {
    const first = this.productLinks.first();
    await expect(first).toBeVisible({ timeout: 15_000 });

    await first.click();

    
    await expect(this.page).toHaveURL(/\/product\//, { timeout: 15_000 });
  }

  async expectProductDetailsOpened() {
    
    await expect(this.page.getByRole('button', { name: /add to cart/i })).toBeVisible({
      timeout: 15_000,
    });
  }

  
  async openFirstInStockProductDetails(maxToTry: number = 20): Promise<string> {
    await expect(this.productLinks.first()).toBeVisible({ timeout: 15_000 });

    const total = await this.productLinks.count();
    const limit = Math.min(total, maxToTry);

    for (let i = 0; i < limit; i++) {
      const link = this.productLinks.nth(i);

      await link.scrollIntoViewIfNeeded();
      await expect(link).toBeVisible({ timeout: 15_000 });

      await link.click();
      await expect(this.page).toHaveURL(/\/product\//, { timeout: 15_000 });

     
      const nameLocator = this.page.locator('h1').first();
      await expect(nameLocator).toBeVisible({ timeout: 15_000 });
      const productName = (await nameLocator.innerText()).trim();

      
      const outOfStock = await this.page
        .locator('text=/out of stock/i')
        .isVisible()
        .catch(() => false);

     
      const addBtn = this.page.getByRole('button', { name: /add to cart/i }).first();
      const addVisible = await addBtn.isVisible().catch(() => false);
      const addEnabled = addVisible ? await addBtn.isEnabled().catch(() => false) : false;

      // ✅ إذا المنتج متوفر وزر الإضافة شغال → خلاص هذا اللي بدنا إياه
      if (!outOfStock && addVisible && addEnabled) {
        return productName;
      }

      await this.page.goBack();
      await this.page.waitForLoadState('domcontentloaded');
      await expect(this.productLinks.first()).toBeVisible({ timeout: 15_000 });
    }

    throw new Error(`No in-stock product with enabled "Add to cart" found in first ${limit} products.`);
  }
}
