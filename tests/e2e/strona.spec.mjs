import { test, expect } from '@playwright/test';

// Zewnętrzne usługi (Umami, Google Maps) blokujemy, żeby testy nie zależały od sieci.
test.beforeEach(async ({ page }) => {
  await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.abort());
  await page.addInitScript(() => localStorage.setItem('cookieConsent', 'essential'));
});

test('strona główna ładuje się bez błędów JavaScript i brakujących plików', async ({ page }) => {
  const errors = [];
  const missing = [];
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('response', (res) => {
    if (res.url().startsWith('http://127.0.0.1') && res.status() >= 400) missing.push(`${res.status()} ${res.url()}`);
  });
  await page.goto('/');
  await expect(page).toHaveTitle(/Motelik Za Grosik/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)); }
  });
  expect(errors).toEqual([]);
  expect(missing).toEqual([]);
});

test('wszystkie obrazki mają tekst alternatywny i się wczytują', async ({ page }) => {
  await page.goto('/');
  const broken = await page.evaluate(async () => {
    const imgs = [...document.querySelectorAll('img')].filter((i) => i.id !== 'lightboxImg');
    imgs.forEach((i) => { i.loading = 'eager'; });
    await Promise.all(imgs.map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; }))));
    return imgs.filter((i) => !i.hasAttribute('alt') || i.naturalWidth === 0).map((i) => i.currentSrc || i.src);
  });
  expect(broken).toEqual([]);
});

test('menu mobilne otwiera się i zamyka', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Menu mobilne jest widoczne tylko na wąskim ekranie');
  await page.goto('/');
  const button = page.getByRole('button', { name: 'Otwórz menu' });
  await button.click();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#mobileMenu').getByRole('link', { name: 'Kontakt' })).toBeVisible();
  await page.getByRole('button', { name: 'Zamknij menu' }).click();
  await expect(button).toHaveAttribute('aria-expanded', 'false');
});

test('galeria otwiera zdjęcie w podglądzie i zamyka je klawiszem Escape', async ({ page }) => {
  await page.goto('/');
  await page.locator('a.gallery-item').first().click();
  const dialog = page.getByRole('dialog', { name: 'Powiększone zdjęcie' });
  await expect(dialog).toBeVisible();
  await expect(page.locator('#lightboxImg')).toHaveAttribute('src', /images\//);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test.describe('formularz kontaktowy', () => {
  async function fill(page) {
    await page.getByLabel('Imię i nazwisko *').fill('Jan Testowy');
    await page.getByLabel('Email *').fill('jan@example.com');
    await page.getByLabel('Temat *').selectOption('Rezerwacja noclegu');
    await page.getByLabel('Wiadomość *').fill('Test automatyczny formularza.');
  }

  test('nie wysyła pustego formularza', async ({ page }) => {
    let sent = false;
    await page.route('**/send-contact.php', (route) => { sent = true; return route.abort(); });
    await page.goto('/');
    await page.getByRole('button', { name: /Wyślij wiadomość/ }).click();
    await expect(page.getByLabel('Imię i nazwisko *')).toHaveJSProperty('validity.valid', false);
    expect(sent).toBe(false);
  });

  test('wysyła poprawne dane i pokazuje potwierdzenie', async ({ page }) => {
    let body;
    await page.route('**/send-contact.php', async (route) => {
      body = route.request().postDataJSON();
      await route.fulfill({ json: { success: true, message: 'Wiadomość wysłana pomyślnie' } });
    });
    await page.goto('/');
    await fill(page);
    await page.getByRole('button', { name: /Wyślij wiadomość/ }).click();
    await expect(page.getByRole('status')).toContainText('Wiadomość wysłana');
    expect(body).toMatchObject({ name: 'Jan Testowy', email: 'jan@example.com', subject: 'Rezerwacja noclegu', website: '' });
  });

  test('pokazuje komunikat o błędzie, gdy serwer odrzuci wiadomość', async ({ page }) => {
    await page.route('**/send-contact.php', (route) => route.fulfill({ status: 500, json: { error: 'Błąd wysyłania wiadomości' } }));
    await page.goto('/');
    await fill(page);
    await page.getByRole('button', { name: /Wyślij wiadomość/ }).click();
    await expect(page.getByRole('status')).toContainText('Wystąpił błąd');
  });
});
