import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import { notFoundMetadata } from "@/lib/notFoundMetadata";

/**
 * Catch-all for any locale-prefixed URL that matches no route.
 *
 * Without it, `/de/does-not-exist` falls straight through the App Router to the
 * root `app/not-found.tsx` — an unstyled, hardcoded-German page with no header,
 * footer or language switcher, served to every locale. Calling `notFound()` from
 * inside the `[locale]` segment instead hands the request to
 * `[locale]/not-found.tsx`, which is translated and wrapped in the site chrome.
 *
 * This matters most at DNS cutover, when search results and inbound links still
 * point at dead TYPO3 URLs.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return notFoundMetadata(locale);
}

export default async function CatchAllNotFound({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (hasLocale(routing.locales, locale)) {
    setRequestLocale(locale);
  }

  notFound();
}
