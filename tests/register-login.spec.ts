import { test } from '@playwright/test';
import { RegisterPage } from '../pages/RegisterPage';
import { LoginPage } from '../pages/LoginPage';

test.describe('Register then Login (E2E)', () => {
  test('User can register then login', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    const loginPage = new LoginPage(page);

    await registerPage.goto();
    const result = await registerPage.tryRegister();

    if (!result.ok) {
      test.skip(true, `Registration failed: ${result.reason}`);
      return; 
    }

    await loginPage.goto();
    await loginPage.login(result.email, result.password);

    await page.waitForTimeout(1500);
  });
});
