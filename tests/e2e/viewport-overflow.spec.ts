import { test, expect } from "@playwright/test";

/** Representative routes from ISSUE-036 / ISSUE-047 acceptance. */
const ROUTES = [
  "/de",
  "/de/team",
  "/de/kontakt",
  "/de/downloads",
  "/de/aktuelles",
  "/de/produkte",
  "/de/sitemap",
  "/de/cookies",
  "/de/produkte/rohrextrusion/extruder",
  "/de/stellenanzeigen",
  "/de/produktrechner",
  "/en/kontakt",
  "/ru",
  // Long German compound headings + the longest legal-page titles (ISSUE-074).
  "/de/produkte/plattenextrusion/laengstrenn-einrichtungen",
  "/de/produkte/plattenextrusion/quertrenn-einrichtungen",
  "/de/datenschutz",
  "/ru/datenschutz",
];

test.describe("Viewport overflow", () => {
  for (const route of ROUTES) {
    test(`${route} has no horizontal overflow`, async ({ page }) => {
      await page.goto(route);
      await page.waitForLoadState("domcontentloaded");

      const { scrollWidth, innerWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));

      expect(
        scrollWidth,
        `${route}: scrollWidth ${scrollWidth} > innerWidth ${innerWidth}`,
      ).toBeLessThanOrEqual(innerWidth);
    });
  }
});

/**
 * ISSUE-074: an unbreakable compound noun can paint past the viewport edge while
 * its own box stays in bounds, so `scrollWidth` alone is not enough — measure the
 * painted text itself via `Range.getClientRects()`.
 */
test.describe("Heading text stays inside the viewport", () => {
  for (const route of ROUTES) {
    test(`${route} paints no heading past the viewport edge`, async ({
      page,
    }) => {
      await page.goto(route);
      await page.waitForLoadState("domcontentloaded");

      const offenders = await page.evaluate(() => {
        const clientWidth = document.documentElement.clientWidth;
        const found: string[] = [];

        for (const heading of document.querySelectorAll("h1, h2, h3, h4, h5, h6")) {
          // Off-canvas drawers are `fixed` and legitimately sit outside the viewport.
          let el: HTMLElement | null = heading as HTMLElement;
          let fixed = false;
          while (el) {
            if (getComputedStyle(el).position === "fixed") {
              fixed = true;
              break;
            }
            el = el.parentElement;
          }
          if (fixed) continue;

          // `.sr-only` headings are clipped to a 1 px box, so their text legitimately
          // extends past the viewport while being invisible to sighted users.
          const box = heading.getBoundingClientRect();
          if (box.width <= 1 || box.height <= 1) continue;

          const range = document.createRange();
          range.selectNodeContents(heading);
          for (const rect of range.getClientRects()) {
            if (rect.width === 0) continue;
            if (rect.right > clientWidth + 1) {
              found.push(
                `<${heading.tagName.toLowerCase()}> "${heading.textContent?.trim().slice(0, 60)}" ` +
                  `right=${Math.round(rect.right)} > clientWidth=${clientWidth}`,
              );
              break;
            }
          }
        }

        return found;
      });

      expect(offenders, `${route}: ${offenders.join(" | ")}`).toEqual([]);
    });
  }
});
