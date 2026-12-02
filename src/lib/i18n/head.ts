import { LOCALE_META, isLocale, type Locale } from "./config";
import { getMessages } from "./context";

type MetaKey = Exclude<keyof ReturnType<typeof getMessages>["meta"], "siteName" | "tagline">;

export function toLocale(value: string): Locale {
  return isLocale(value) ? value : "en";
}

/** Translated title/description/OG tags for a page. */
export function pageMeta(locale: Locale, title: string, description: string, opts?: { noindex?: boolean }) {
  return [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:locale", content: LOCALE_META[locale].ogLocale },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    ...(opts?.noindex ? [{ name: "robots", content: "noindex" }] : []),
  ];
}

export function staticPageHead(rawLocale: string, key: MetaKey, opts?: { noindex?: boolean }) {
  const locale = toLocale(rawLocale);
  const meta = getMessages(locale).meta[key];
  return { meta: pageMeta(locale, meta.title, meta.description, opts) };
}
