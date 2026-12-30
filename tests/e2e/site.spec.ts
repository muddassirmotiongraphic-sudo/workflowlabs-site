import { test, expect } from '@playwright/test';

const pages = ['/', '/products', '/products/pdf-pack', '/products/html-bridge', '/products/motionbridge', '/coming-soon', '/changelog', '/about', '/support', '/contact', '/privacy', '/terms', '/license', '/refunds', '/signup', '/login', '/forgot-password'];

test.describe('every page', () => {
  for (const path of pages) {
    test(`${path} loads with one h1, no errors and no horizontal scroll`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      // Nothing unfinished may show on the live site.
      expect(await page.locator('body').innerText()).not.toMatch(/\[(?:[A-Z][^\]]{0,60})\]/);
      expect(errors).toEqual([]);
    });
  }
});

test('404 page', async ({ page }) => {
  const res = await page.goto('/does-not-exist');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: /wandered off/i })).toBeVisible();
});

test('home features MotionBridge only, plus Grab It in Coming soon', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#flagship').getByRole('heading', { name: 'MotionBridge', level: 2 })).toBeVisible();
  await expect(page.getByAltText('The MotionBridge plugin window in Figma')).toBeVisible();
  const main = page.locator('main');
  await expect(main.getByText('PDF Pack')).toHaveCount(0);
  await expect(main.getByText('HTML Bridge')).toHaveCount(0);
  await expect(main.getByRole('heading', { name: 'Grab It' })).toBeVisible();
});

test('MotionBridge page shows the real interface and its own install steps', async ({ page }) => {
  await page.goto('/products/motionbridge');
  await expect(page.getByAltText('MotionBridge plugin window in Figma')).toBeVisible();
  await expect(page.getByText(/Run the installer for your Mac or Windows PC/)).toBeVisible();
  await expect(page.getByText('[Feature 1]')).toHaveCount(0);
});

test('signed-out visitors are sent to sign-up before downloading or buying', async ({ page }) => {
  await page.goto('/products/pdf-pack');
  await expect(page.getByRole('link', { name: 'Sign up to download' })).toHaveAttribute('href', '/signup?next=%2Fproducts%2Fpdf-pack');
  await page.goto('/products/html-bridge');
  await expect(page.getByRole('link', { name: 'Buy — $29' })).toHaveAttribute('href', '/signup?next=%2Fproducts%2Fhtml-bridge&buy=1');
  const res = await page.request.get('/api/download/pdf-pack', { maxRedirects: 0 });
  expect(res.status()).toBe(303);
  expect(res.headers().location).toContain('/login?next=%2Fproducts%2Fpdf-pack');
});

test('signup form validates input', async ({ page }) => {
  await page.goto('/signup');
  await page.getByLabel('Email', { exact: true }).fill('not-an-email');
  await page.getByLabel('Password', { exact: true }).fill('short');
  await page.getByRole('button', { name: 'Create free account' }).click();
  await expect(page.getByText('Enter a valid email address.')).toBeVisible();
  await expect(page.getByText('Use at least 10 characters.')).toBeVisible();
});

test('contact form: validation and honeypot', async ({ page }) => {
  await page.goto('/contact');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByText('Enter your name.')).toBeVisible();
  // A bot filling the hidden field gets a fake success and nothing is sent.
  await page.goto('/contact');
  await page.locator('input[name=website]').evaluate((el: HTMLInputElement) => (el.value = 'spam'));
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByText(/your message is on its way/i)).toBeVisible();
});

test('products filter and search', async ({ page }) => {
  await page.goto('/products');
  await page.getByRole('button', { name: 'Paid' }).click();
  await expect(page.getByRole('heading', { name: 'HTML Bridge' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'PDF Pack' })).toHaveCount(0);
  await page.getByRole('button', { name: 'All' }).click();
  await page.getByPlaceholder('Search tools').fill('zzz');
  await expect(page.getByText('No tools match that search.')).toBeVisible();
});

test('FAQ and gallery work with the keyboard', async ({ page, isMobile }) => {
  test.skip(isMobile, 'keyboard test runs on desktop');
  await page.goto('/products/pdf-pack');
  const q = page.getByRole('button', { name: 'Why can\'t I select text in the PDF?' });
  await q.focus();
  await page.keyboard.press('Enter');
  await expect(q).toHaveAttribute('aria-expanded', 'true');
  const next = page.getByRole('button', { name: 'Next image' }).first();
  await next.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Show image 2' })).toHaveAttribute('aria-current', 'true');
});

test('mobile menu opens, traps focus and closes with Escape', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only');
  await page.goto('/');
  await page.getByRole('button', { name: 'Open menu' }).click();
  const menu = page.locator('#mobile-menu');
  await expect(menu).toBeVisible();
  for (let i = 0; i < 12; i++) await page.keyboard.press('Tab');
  const inside = await page.evaluate(() => !!document.activeElement?.closest('header'));
  expect(inside).toBe(true);
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
});

test('reduced motion stops animations', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto('http://localhost:3200/');
  const anim = await page.locator('.marquee-track').evaluate((el) => getComputedStyle(el).animationName);
  expect(anim).toBe('none');
  await expect(page.locator('#flagship .reveal').first()).toHaveCSS('opacity', '1');
  await ctx.close();
});

test('SEO files', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap).toContain('/products/pdf-pack');
  expect(sitemap).toContain('/products/motionbridge');
  expect(await (await request.get('/robots.txt')).text()).toContain('Disallow: /account');
  expect(await (await request.get('/changelog.xml')).text()).toContain('<rss');
});
