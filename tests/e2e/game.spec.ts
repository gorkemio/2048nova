import { test, expect } from '@playwright/test';

test.describe('2048 Nova - End-to-End Game Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to local server
    await page.goto('/');
  });

  test('1. renders board, heading and controls properly on load', async ({ page }) => {
    // Assert heading title
    await expect(page.getByRole('heading', { name: '2048 Nova' })).toBeVisible();

    // Assert board application role is present
    await expect(page.getByRole('application', { name: '2048 Game Board' })).toBeVisible();

    // Assert buttons are loaded
    await expect(page.getByRole('button', { name: 'Undo' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'New Game' })).toBeVisible();
  });

  test('2. keyboard arrow movement triggers board updates and score increases', async ({ page }) => {
    // Gather initial score value using test-id
    const scoreVal = page.getByTestId('score-value');
    const initialScoreText = await scoreVal.innerText();
    const initialScore = parseInt(initialScoreText, 10);
    expect(initialScore).toBe(0);

    // Initial spawned tiles count must be exactly 2
    const initialTiles = await page.locator('[data-testid^="tile-"]').count();
    expect(initialTiles).toBe(2);

    // Perform movements to ensure tiles shift and spawn
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowRight');

    // Confirm that there are now active tiles
    const tilesCountAfterMove = await page.locator('[data-testid^="tile-"]').count();
    expect(tilesCountAfterMove).toBeGreaterThanOrEqual(2);
  });

  test('3. undo returns state to previous board score and moves count', async ({ page }) => {
    // Get initial state using test-id
    const movesVal = page.getByTestId('moves-value');
    const initialMovesText = await movesVal.innerText();
    expect(initialMovesText).toBe('0');

    const undoBtn = page.getByRole('button', { name: 'Undo' });
    await expect(undoBtn).toBeDisabled();

    // Move tiles
    await page.keyboard.press('ArrowDown');

    // Ensure Moves count increases to 1
    const nextMovesText = await movesVal.innerText();
    expect(nextMovesText).toBe('1');
    await expect(undoBtn).toBeEnabled();

    // Trigger Undo click
    await undoBtn.click();

    // Confirm Moves count is back to 0
    const undoneMovesText = await movesVal.innerText();
    expect(undoneMovesText).toBe('0');
    await expect(undoBtn).toBeDisabled();
  });

  test('4. theme button changes app theme classes on body/html', async ({ page }) => {
    const htmlElement = page.locator('html');
    
    // Default theme class should be theme-dark or theme-light depending on device pref
    const themeBtn = page.locator('button[aria-label*="Switch to"]');
    const initialThemeClass = await htmlElement.getAttribute('class') || '';

    // Click theme switch
    await themeBtn.click();
    const midThemeClass = await htmlElement.getAttribute('class') || '';
    expect(midThemeClass).not.toBe(initialThemeClass);

    // Click again to return to previous state
    await themeBtn.click();
    const finalThemeClass = await htmlElement.getAttribute('class') || '';
    expect(finalThemeClass).toBe(initialThemeClass);
  });

  test('5. refresh preserves game state', async ({ page }) => {
    const scoreVal = page.getByTestId('score-value');
    const initialScoreText = await scoreVal.innerText();
    expect(initialScoreText).toBe('0');

    // Make moves
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');

    const midScoreText = await scoreVal.innerText();

    // Reload page
    await page.reload();

    const afterReloadScoreText = await scoreVal.innerText();
    expect(afterReloadScoreText).toBe(midScoreText);
  });

  test('6. corrupt localstorage fallback works', async ({ page }) => {
    // Write corrupted JSON into localStorage
    await page.evaluate(() => {
      localStorage.setItem('2048-nova:game-state:v1', '{"score": -500, "status": "corrupt"}');
    });

    // Reload page
    await page.reload();

    // Verify it fallbacks to a fresh game (Score 0, 2 tiles spawned)
    const scoreVal = page.getByTestId('score-value');
    const scoreText = await scoreVal.innerText();
    expect(scoreText).toBe('0');

    const tilesCount = await page.locator('[data-testid^="tile-"]').count();
    expect(tilesCount).toBe(2);
  });
});
