export const SITE = {
  name: "Morrow Coffee Co.",
  shortName: "Morrow",
  tagline: "Good coffee, made human",
  description:
    "Morrow Coffee Co. Warm coffee, thoughtful food, and a kitchen worth gathering around.",
  url: (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, "") ?? "",
  ogImage: "/images/og-image.jpg",
  locale: "en_US",
  twitterHandle: "",
} as const;

export const CONTACT = {
  address: "14 Morrow Lane, somewhere warm",
  hours: "Monday–Sunday · 7am–8pm",
  hoursShort: "Open daily · 7am to 8pm",
  phone: "+1 234 567 890",
  phoneHref: "tel:+1234567890",
  email: "hello@morrowcoffee.co",
  emailHref: "mailto:hello@morrowcoffee.co",
  groupNote: "For groups of 8+, please send an enquiry before arriving.",
} as const;

export const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "Menu", to: "/menu" },
  { label: "Shop", to: "/shop" },
  { label: "Kitchen", to: "/kitchen" },
  { label: "Journal", to: "/journal" },
  { label: "Enquire", to: "/contact" },
] as const;

export const CART_LIMITS = {
  maxQuantityPerLine: 99,
  maxLines: 50,
} as const;

export const CART_STORAGE_KEY = "morrow-cart";

export const TOAST_DURATION_MS = 4000;

export const MOCK_LATENCY_MS = { min: 600, max: 1100 } as const;
