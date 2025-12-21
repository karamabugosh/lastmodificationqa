import { test } from '@playwright/test';
import { ProductsPage } from '../pages/ProductsPage';

test.describe('Products Page', () => {

  test('Open products page and see products', async ({ page }) => {
    const products = new ProductsPage(page);

    await products.goto();
    await products.expectProductsVisible();
  });

  test('Search products (best effort)', async ({ page }) => {
    const products = new ProductsPage(page);

    await products.goto();
    await products.searchProduct('pliers');
  });

  test('Open first product details (stable)', async ({ page }) => {
    const products = new ProductsPage(page);

    await products.goto();
    await products.openFirstProductDetails();
    await products.expectProductDetailsOpened();
  });

});
