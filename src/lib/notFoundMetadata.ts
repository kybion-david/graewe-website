import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";

/**
 * Metadata for a URL that is about to 404.
 *
 * Deliberately omits `alternates`: a dead URL must not advertise itself as
 * canonical or claim hreflang siblings in the other four locales, which is what
 * the per-route fallbacks used to do. Pairs with `notFound()` in the same route.
 *
 * No `robots` either — Next injects `<meta name="robots" content="noindex">` on
 * any response that carries a 404 status, so setting it here only produced a
 * second, competing robots tag.
 */
export async function notFoundMetadata(locale: string): Promise<Metadata> {
  const resolved = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  const t = await getTranslations({ locale: resolved, namespace: "notFound" });

  return {
    title: t("title"),
    description: t("description"),
  };
}
