import { expect, test } from '@playwright/test';

test('first playable smoke flow', async ({ page }) => {
  const consoleErrors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') {
      consoleErrors.push(message.text());
    }
  });
  page.on('pageerror', (error) => {
    consoleErrors.push(error.message);
  });

  await page.goto('/');
  await expect(page.getByTestId('start-screen')).toBeVisible();

  await page.getByTestId('start-button').click();
  await expect(page.getByTestId('hud')).toBeVisible();
  await expect(page.getByTestId('objective')).toContainText('Neon Mailbox');
  await page.screenshot({ path: '.logs/playwright-smoke.png', fullPage: true });

  const before = await page.evaluate(() => window.__NSD_DEBUG__?.getState().player.position.x ?? 0);
  await page.keyboard.down('d');
  await page.waitForTimeout(500);
  await page.keyboard.up('d');
  const after = await page.evaluate(() => window.__NSD_DEBUG__?.getState().player.position.x ?? 0);
  expect(after).toBeGreaterThan(before + 20);

  await page.keyboard.press('e');
  await expect(page.getByTestId('delivery-counter')).toContainText('Drops 1/5');
  await expect(page.getByTestId('chat-panel')).toContainText('CHAT WRAITH');

  expect(consoleErrors).toEqual([]);
});
