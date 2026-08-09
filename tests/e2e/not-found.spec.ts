import { test, expect } from "@playwright/test";

/**
 * ISSUE-075: unmatched locale-prefixed URLs used to fall through to the root
 * `app/not-found.tsx` — hardcoded German, no `<title>`, no header/footer, and a
 * home link that dropped the visitor's locale.
 */

const LOCALE_CASES = [
  { path: "/en/nope", lang: "en", home: "/en" },
  { path: "/de/nope/deeper/still", lang: "de", home: "/de" },
  { path: "/fr/quelque-chose", lang: "fr", home: "/fr" },
  { path: "/ru/net", lang: "ru", home: "/ru" },
  { path: "/es/nada", lang: "es", home: "/es" },
  // Already worked before the catch-all: a valid route with an unknown slug.
  { path: "/en/produkte/rohrextrusion/not-a-product", lang: "en", home: "/en" },
];

test.describe("Localized 404", () => {
  for (const { path, lang, home } of LOCALE_CASES) {
    test(`${path} serves a branded 404 in the requested locale`, async ({
      page,
    }) => {
      const response = await page.goto(path);

      // A soft 404 (200 with 404 UI) is worse than the bug for stale inbound links.
      expect(response?.status(), `${path} must return HTTP 404`).toBe(404);

      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await expect(page.locator("header")).toBeVisible();
      await expect(page.locator("footer")).toBeVisible();

      // The way out must keep the visitor in their own locale.
      await expect(
        page.locator(`main a[href="${home}"]`).first(),
      ).toBeVisible();

      // Never the index page's title, and never indexable.
      await expect(page).not.toHaveTitle(/Product|Produkt/);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        "content",
        /noindex/,
      );
    });
  }

  test("an unprefixed unknown path lands on the default-locale 404", async ({
    page,
  }) => {
    const response = await page.goto("/nope");
    expect(response?.status()).toBe(404);
    await expect(page.locator("html")).toHaveAttribute("lang", "de");
    await expect(page.locator("header")).toBeVisible();
  });

  test("real routes are not shadowed by the catch-all", async ({ page }) => {
    for (const path of [
      "/en/produkte",
      "/de/produkte/rohrextrusion/extruder",
      "/de/aktuelles/portfolio-erweiterung",
    ]) {
      const response = await page.goto(path);
      expect(response?.status(), `${path} must still resolve`).toBe(200);
    }
  });
});
