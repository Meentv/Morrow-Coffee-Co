/**
 * The Coffee Journal — the site's editorial system.
 *
 * ── Provenance ──────────────────────────────────────────────────────────────
 * These pieces were written for this redesign. They contain general brewing
 * knowledge and brand voice only: no invented history, no invented people,
 * no awards, no customer stories, and no claims about how the shop operates
 * beyond what the verified menu already says. They are ordinary new content,
 * ready for the owner's read-through before publishing — see
 * docs/OWNER_APPROVALS.md.
 *
 * The shape here is deliberately small (slug, dek, paragraphs) so a real CMS
 * or markdown pipeline can replace it later without touching the components.
 */

export type JournalEntry = {
  slug: string;
  title: string;
  /** One-line standfirst under the title. */
  dek: string;
  /** Section eyebrow, e.g. "Brewing". */
  section: string;
  readMinutes: number;
  publishedAt: string;
  /** Optional pull quote rendered between paragraphs. */
  pullQuote?: string;
  body: readonly string[];
  /** Related product id on the menu, shown as a quiet link at the end. */
  relatedItemId?: string;
};

export const JOURNAL_ENTRIES: readonly JournalEntry[] = [
  {
    slug: "a-simple-way-to-brew-filter-coffee",
    title: "A simple way to brew filter coffee at home",
    dek: "One ratio, one kettle, five minutes. The whole method, without the theatre.",
    section: "Brewing",
    readMinutes: 4,
    publishedAt: "2026-12-12",
    pullQuote:
      "Weight the beans, time the pour, taste it. Everything else is preference.",
    body: [
      "Filter coffee rewards attention more than equipment. If you can boil water, weigh beans and keep a rough eye on the clock, you can make a genuinely good cup — the kind that makes you sit down for a minute.",
      "Start with a ratio: about one gram of coffee to sixteen grams of water. For a single large cup that is roughly twenty grams of beans to three hundred and twenty grams of water. Weigh both if you can; volume measures lie, especially with ground coffee.",
      "Grind medium — the texture of coarse sand. Too fine and the water stalls, pulling bitterness; too coarse and it races through, tasting thin and sour.",
      "Bloom first: wet the grounds with twice their weight in water and wait thirty seconds. You will see the bed rise and release gas. This is the coffee settling down so the real extraction can happen evenly.",
      "Then pour in slow circles, keeping the water level steady, and aim to finish between two and a half and three minutes total. If the cup tastes sharp, grind finer. If it tastes harsh or drying, grind coarser. Change one thing at a time and write it down — the notebook does more for your coffee than any gadget.",
      "Drink it black first, before milk, before sugar. You are tasting the coffee you just made, and that feedback loop is the entire hobby.",
    ],
    relatedItemId: "house-filter",
  },
  {
    slug: "in-praise-of-the-slow-morning",
    title: "In praise of the slow morning",
    dek: "Why the first ten minutes of the day are worth protecting.",
    section: "Ritual",
    readMinutes: 3,
    publishedAt: "2026-12-12",
    pullQuote: "A ritual is just a decision you stop having to make.",
    body: [
      "There is a particular kind of morning that begins before anyone asks anything of you. The kettle, the cup, the window — nothing else has started yet. Most of us treat those minutes as leftover time. They are not.",
      "A ritual works because it removes decisions. You do not debate which cup, which coffee, how long to wait. The sequence is already agreed, so the mind stays quiet while the hands do something familiar. That is the whole trick, and it costs nothing.",
      "You do not need an hour. You need the same ten minutes, protected, most days. The cup is the anchor: it marks the boundary between the quiet part of the day and the loud part, and it gives you something to hold while you cross it.",
      "This is what we mean by savouring — not slowness for its own sake, but attention on purpose. One cup, made properly, paid for with your full presence. The rest of the day can have what is left.",
    ],
  },
  {
    slug: "what-oat-milk-does-to-espresso",
    title: "What oat milk does to espresso",
    dek: "Why the most popular milk in the shop behaves the way it does.",
    section: "Ingredients",
    readMinutes: 4,
    publishedAt: "2026-12-12",
    pullQuote: "Milk is not a mixer. It is an ingredient with opinions.",
    body: [
      "Espresso is intense: a small volume carrying a lot of dissolved flavour. Milk softens that intensity, but not uniformly — what you add changes which notes survive.",
      "Dairy brings fat and protein. Fat carries flavour slowly and rounds acidity; protein browns lightly and adds body. It is why a cappuccino tastes composed even when the espresso underneath is bright and fruity.",
      "Oat milk behaves differently. It is starchy rather than fatty, which gives it a natural sweetness and a heavier mouthfeel — and it takes heat beautifully, stretching into microfoam that holds latte art. The starch also mutes acidity well, which is why a light, citrusy espresso and oat milk get along so easily.",
      "The trade-off: oat can flatten delicate floral notes if you pour too much of it. Milk drinks are a balance, not a disguise. The espresso still has to be good.",
      "Practically, ask for what you actually want. Whole milk for roundness, oat for sweetness and body, and a cortado or a macchiato when you want the coffee to stay in charge.",
    ],
    relatedItemId: "honey-oat-latte",
  },
  {
    slug: "how-to-read-a-coffee-bag",
    title: "How to read a coffee bag",
    dek: "Origin, process, roast, notes — what the label is actually telling you.",
    section: "Coffee",
    readMinutes: 5,
    publishedAt: "2026-12-12",
    pullQuote: "Three tasting notes are a summary, not a promise. Taste first, believe later.",
    body: [
      "A specialty coffee label is dense on purpose. Four pieces of information do most of the work, and once you can read them you can buy coffee anywhere with confidence.",
      "Origin — the country, and ideally the region. Kenya and Ethiopia tend toward juicy acidity and fruit; Colombia and Brazil toward caramel, nuts and chocolate; Sumatra toward earth and spice. Origin is a starting point, not a guarantee.",
      "Process — what happened to the cherry after picking. Washed coffees are cleaned of their fruit before drying, which tends to produce clean, bright, transparent cups. Natural coffees dry inside the fruit, which pushes more sweetness and berry flavour into the bean. Honey and anaerobic processes sit between the two and get creative.",
      "Roast level — how far the beans were taken in the roaster. Light roasts keep more of the origin's character and more acidity; dark roasts trade some of that for body, bitterness and roast flavour of their own. Neither is better. They are different drinks.",
      "Tasting notes — three words written by whoever roasted the bag. They are a summary of what they found, not a lab result. If a bag says blackcurrant and grapefruit, expect something bright and red-fruited; if it says cocoa and brown sugar, expect comfort.",
      "Then there is the date. Freshness matters more than any of the above: coffee is at its best in the weeks after roasting and fades after that. A bag with a roast date on it is a bag that wants to be judged fairly.",
    ],
  },
];

export function getJournalEntry(slug: string): JournalEntry | undefined {
  return JOURNAL_ENTRIES.find((entry) => entry.slug === slug);
}

/** Newest first — the journal is small enough that insertion order is the order. */
export function journalLatest(count?: number): readonly JournalEntry[] {
  const sorted = [...JOURNAL_ENTRIES].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  return count === undefined ? sorted : sorted.slice(0, count);
}
