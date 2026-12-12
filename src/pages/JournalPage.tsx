import { Link } from "react-router-dom";

import { Seo } from "@/components/seo/Seo";
import { Container, Section } from "@/components/ui/Container";
import { PageHero } from "@/components/layout/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { journalLatest } from "@/data/journal";
import { formatJournalDate } from "@/lib/formatDate";

/** `/journal` — the article index. */
export default function JournalPage() {
  const entries = journalLatest();

  return (
    <>
      <Seo
        title="The Journal"
        description="Brewing guides, ingredient explainers and notes from the Morrow counter — written by us, read at your own pace."
        path="/journal"
      />

      <PageHero
        eyebrow="the journal"
        title={
          <>
            Notes from
            <br />
            the <em className="display-em">counter.</em>
          </>
        }
        lede="No newsletters masquerading as essays — just brewing guides, ingredient explainers, and the occasional defence of taking your time."
      />

      <Section>
        <Container>
          <ul className="grid gap-6 min-[760px]:grid-cols-2">
            {entries.map((entry, index) => (
              <li key={entry.slug} className="flex">
                <Reveal className="flex w-full" delayMs={(index % 2) * 70}>
                  <Link
                    to={`/journal/${entry.slug}`}
                    className="group flex h-full w-full flex-col rounded-card border border-line bg-white p-[clamp(22px,3vw,32px)] transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-card-soft"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[10px] font-bold tracking-[0.16em] text-gold-ink uppercase">
                        {entry.section}
                      </span>
                      <span className="text-[11.5px] text-muted-strong">
                        {formatJournalDate(entry.publishedAt)}
                      </span>
                    </div>

                    <h2 className="mt-4 mb-3 text-[clamp(1.35rem,2.6vw,1.75rem)] leading-tight tracking-[-0.035em] group-hover:text-gold-ink">
                      {entry.title}
                    </h2>
                    <p className="flex-1 text-[14px] leading-[1.75] text-muted-strong">
                      {entry.dek}
                    </p>
                    <p className="mt-6 text-[12px] font-semibold text-muted-strong">
                      {entry.readMinutes} min read <span aria-hidden="true">·</span> Read →
                    </p>
                  </Link>
                </Reveal>
              </li>
            ))}
          </ul>
        </Container>
      </Section>
    </>
  );
}
