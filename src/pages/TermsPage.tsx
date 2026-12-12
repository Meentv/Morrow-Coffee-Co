import { Link } from "react-router-dom";

import { Seo } from "@/components/seo/Seo";
import { Container, Section } from "@/components/ui/Container";
import { PageHero } from "@/components/layout/PageHero";

/**
 * `/terms` — the honest version of an ordering agreement.
 *
 * Key truth: this site does not take payment. Orders are requests that the
 * team confirms, and payment happens however the business confirms it. Nothing
 * here invents a refund policy, a delivery SLA or a jurisdiction the business
 * hasn't decided.
 */
export default function TermsPage() {
  return (
    <>
      <Seo
        title="Terms of service"
        description="The terms for using the Morrow Coffee Co. site and placing an order through it."
        path="/terms"
      />

      <PageHero
        eyebrow="legal"
        title={
          <>
            The terms,
            <br />
            <em className="display-em">honestly.</em>
          </>
        }
        lede="Short version: browse freely, order when you like, nothing is charged on this site."
      />

      <Section>
        <Container className="max-w-[760px]">
          <p className="text-[12.5px] font-semibold tracking-[0.1em] text-muted-strong uppercase">
            Last updated 12 December 2026
          </p>

          <div className="mt-8 space-y-8 text-[15.5px] leading-[1.8] text-muted-strong">
            <section>
              <h2 className="mb-2.5 text-[20px] tracking-[-0.03em] text-espresso">
                Using this site
              </h2>
              <p>
                The site is provided as-is for browsing the menu, reading the journal and
                preparing an order. Please don&rsquo;t attempt to disrupt the site, scrape it at
                a disruptive rate, or misrepresent yourself when you contact us. That&rsquo;s the
                whole rule.
              </p>
            </section>

            <section>
              <h2 className="mb-2.5 text-[20px] tracking-[-0.03em] text-espresso">
                Prices and availability
              </h2>
              <p>
                Prices are shown in US dollars and are set by Morrow. Menu items can sell out,
                rotate or change — what&rsquo;s on the site reflects the menu as published, but
                the counter is the final word on what&rsquo;s available today. Proposed concepts
                marked as such are not products, not priced, and not for sale.
              </p>
            </section>

            <section>
              <h2 className="mb-2.5 text-[20px] tracking-[-0.03em] text-espresso">
                Ordering — how it actually works
              </h2>
              <p>
                Adding items to your basket and submitting an order sends an order{" "}
                <em>request</em>. No payment is taken on this site — there is no card form and
                no charge at any point. Morrow confirms your order (and any payment
                arrangements) directly with you, and an order is only confirmed once the team
                says so. If we can&rsquo;t fulfil something, we&rsquo;ll tell you rather than
                substitute it silently.
              </p>
            </section>

            <section>
              <h2 className="mb-2.5 text-[20px] tracking-[-0.03em] text-espresso">
                Cancellations and changes
              </h2>
              <p>
                Need to change or cancel an order? Reply to your confirmation or use the{" "}
                <Link to="/contact" className="border-b border-line font-semibold text-espresso">
                  contact page
                </Link>{" "}
                as soon as you can. Because everything is made to order, we can&rsquo;t promise
                changes once preparation has started — but talk to us and we&rsquo;ll do our
                best.
              </p>
            </section>

            <section>
              <h2 className="mb-2.5 text-[20px] tracking-[-0.03em] text-espresso">
                Allergens and ingredients
              </h2>
              <p>
                Full allergen and dietary information isn&rsquo;t published on the site yet. If
                you have an allergy or dietary requirement, ask us before ordering — we&rsquo;d
                rather answer a question than have you guess.
              </p>
            </section>

            <section>
              <h2 className="mb-2.5 text-[20px] tracking-[-0.03em] text-espresso">
                Changes to these terms
              </h2>
              <p>
                If the way the site works changes, these terms will change with it, with the
                date above updated. Continued use after a change means you accept the new
                version — and if something is unclear,{" "}
                <Link to="/contact" className="border-b border-line font-semibold text-espresso">
                  ask us
                </Link>
                .
              </p>
            </section>
          </div>
        </Container>
      </Section>
    </>
  );
}
