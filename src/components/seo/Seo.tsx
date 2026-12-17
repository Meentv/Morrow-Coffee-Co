import { useEffect } from "react";

import { SITE } from "@/lib/constants";

export type SeoProps = {
  title: string;
  description: string;
  path: string;
  image?: string;
  noIndex?: boolean;
};

function upsertMeta(attribute: "name" | "property", key: string, content: string): void {
  let element = document.head.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${key}"][data-seo]`,
  );
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    element.setAttribute("data-seo", "");
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
}

function upsertLink(rel: string, href: string): void {
  let element = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"][data-seo]`);
  if (!element) {
    element = document.createElement("link");
    element.setAttribute("rel", rel);
    element.setAttribute("data-seo", "");
    document.head.appendChild(element);
  }
  element.setAttribute("href", href);
}

export function Seo({ title, description, path, image, noIndex = false }: SeoProps) {
  useEffect(() => {
    const fullTitle = title.includes(SITE.name) ? title : `${title} · ${SITE.name}`;
    const canonical = SITE.url ? `${SITE.url}${path === "/" ? "/" : path}` : "";
    const absoluteImage = (image ?? SITE.ogImage).startsWith("http")
      ? (image ?? SITE.ogImage)
      : `${SITE.url}${image ?? SITE.ogImage}`;

    document.title = fullTitle;
    upsertMeta("name", "description", description);
    if (noIndex) {
      upsertMeta("name", "robots", "noindex, nofollow");
    } else {
      document.head.querySelector('meta[name="robots"][data-seo]')?.remove();
    }

    upsertMeta("property", "og:type", "website");
    upsertMeta("property", "og:site_name", SITE.name);
    upsertMeta("property", "og:locale", SITE.locale);
    upsertMeta("property", "og:title", fullTitle);
    upsertMeta("property", "og:description", description);
    upsertMeta("property", "og:image", absoluteImage);
    if (canonical) upsertMeta("property", "og:url", canonical);

    upsertMeta("name", "twitter:card", "summary_large_image");
    upsertMeta("name", "twitter:title", fullTitle);
    upsertMeta("name", "twitter:description", description);
    upsertMeta("name", "twitter:image", absoluteImage);

    if (canonical) upsertLink("canonical", canonical);
  }, [title, description, path, image, noIndex]);

  return null;
}
