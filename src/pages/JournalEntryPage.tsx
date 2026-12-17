import { Link, Navigate, useParams } from "react-router-dom";

import { Seo } from "@/components/seo/Seo";
import { Container, Section } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ProductImage } from "@/features/menu/components/ProductImage";
import { formatJournalDate } from "@/lib/formatDate";
import { getJournalEntry, journalLatest } from "@/data/journal";
import { getMenuItemById } from "@/data/menu";
import { formatCents } from "@/lib/currency";

/**
 * `/journal/:slug` - a single article.
 *
 * Unknown slugs redirect to the index rather than rendering an empty shell.
 * The related-product link only renders when the entry declares one and the
 * product actually exists - a broken "read more" link would be worse than no
 * link at all.
 */
export default function JournalEntryPage() {
  const { slug } = useParams();
  const entry = slug ? getJournalEntry(slug) : undefined;

  if (!entry) return <Navigate to="/journal" replace />;

  const related = entry.relatedItemId ? getMenuItemById(entry.relatedItemId) : undefined;
  const [firstParagraph, ...rest] = entry.body;
  const moreFromSection = journalLatest()
    .filter((candidate) => candidate.slug !== entry.slug)
    .slice(0, 2);

  return (
    <>
      <Seo title={entry.title} description={entry.dek} path={`/journal/${entry.slug}`} />

      <Section className="pt-[clamp(40px,6vw,72px)]">
        <Container className="max-w-[880px]">
          <nav aria-label="Breadcrumb" className="mb-8">
            <Link
              to="/journal"
              className="border-b border-line pb-px text-[13px] font-semibold text-muted-strong transition-colors hover:border-gold-ink hover:text-gold-ink"
            >
              ← All journal notes
            </Link>
          </nav>

          <header>
            <Eyebrow>{entry.section}</Eyebrow>
            <h1 className="mt-4 text-[clamp(2.2rem,5.4vw,3.8rem)] display-tight">{entry.title}</h1>
            <p className="mt-4 max-w-[58ch] font-display text-[clamp(1.1rem,2.2vw,1.4rem)] leading-[1.55] text-muted-strong italic">
              {entry.dek}
            </p>
            <p className="mt-6 border-b border-line pb-6 text-[12.5px] font-semibold tracking-[0.08em] text-muted-strong uppercase">
              {formatJournalDate(entry.publishedAt)} · {entry.readMinutes} min read
            </p>
          </header>

          <article className="mt-9">
            {firstParagraph ? (
              <p className="article-first text-[17px] leading-[1.8]">{firstParagraph}</p>
            ) : null}

            {rest.map((paragraph) => (
              <p key={paragraph.slice(0, 48)} className="article-p">
                {paragraph}
              </p>
            ))}
          </article>

          {entry.pullQuote ? (
            <figure className="my-[clamp(36px,6vw,56px)] border-l-[3px] border-gold pl-6">
              <blockquote className="font-display text-[clamp(1.4rem,3.2vw,2rem)] leading-[1.35] italic">
                “{entry.pullQuote}”
              </blockquote>
            </figure>
          ) : null}

          {related ? (
            <aside className="mt-10 rounded-card-lg border border-line bg-cream-2/70 p-[clamp(20px,3vw,28px)]">
              <p className="spec-label">mentioned in this note</p>
              <div className="mt-4 flex items-center gap-4">
                <ProductImage
                  src={related.image}
                  alt={related.alt}
                  width={related.width}
                  height={related.height}
                  className="size-20 shrink-0 rounded-tile"
                  sizes="80px"
                />
                <div className="min-w-0 flex-1">
                  <Link
                    to={`/menu/${related.id}`}
                    className="block text-[17px] font-bold tracking-[-0.02em] hover:text-gold-ink"
                  >
                    {related.name}
                  </Link>
                  <p className="mt-0.5 text-[13px] text-muted-strong">
                    {formatCents(related.priceCents)} · on the menu now
                  </p>
                </div>
                <Link
                  to={`/menu/${related.id}`}
                  className="shrink-0 border-b border-line pb-px text-[13px] font-semibold text-espresso transition-colors hover:border-gold-ink hover:text-gold-ink"
                >
                  View →
                </Link>
              </div>
            </aside>
          ) : null}

          {moreFromSection.length > 0 ? (
            <nav
              aria-label="More journal notes"
              className="mt-[clamp(48px,7vw,80px)] border-t border-line pt-8"
            >
              <p className="spec-label">keep reading</p>
              <ul className="mt-4 grid gap-4 min-[640px]:grid-cols-2">
                {moreFromSection.map((candidate) => (
                  <li key={candidate.slug}>
                    <Link
                      to={`/journal/${candidate.slug}`}
                      className="block rounded-card border border-line bg-white p-5 transition-shadow hover:shadow-card-soft"
                    >
                      <span className="text-[10px] font-bold tracking-[0.14em] text-gold-ink uppercase">
                        {candidate.section}
                      </span>
                      <span className="mt-2 block text-[16.5px] leading-snug font-bold tracking-[-0.02em]">
                        {candidate.title}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
        </Container>
      </Section>
    </>
  );
}
