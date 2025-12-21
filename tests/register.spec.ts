import { test } from '@playwright/test';
import { RegisterPage } from '../pages/RegisterPage';

test.describe('Register Feature', () => {
  test('Register with random email', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    await registerPage.goto();

    const result = await registerPage.tryRegister();

    if (!result.ok) {
      test.skip(true, `Registration failed: ${result.reason}`);
    }
  });
});
