import { Link } from "react-router-dom";

import { Seo } from "@/components/seo/Seo";
import { Container, Section } from "@/components/ui/Container";
import { PageHero } from "@/components/layout/PageHero";

/**
 * `/privacy` — written from what the site actually does, not from a template.
 *
 * Every claim here maps to real behaviour: no analytics scripts, no tracking
 * cookies, no accounts, form data delivered through EmailJS, and preferences
 * kept in this browser's localStorage. If a behaviour changes, this page must
 * change with it.
 */
export default function PrivacyPage() {
  return (
    <>
      <Seo
        title="Privacy"
        description="How Morrow Coffee Co. handles your information — what we collect, what we don't, and your rights."
        path="/privacy"
      />

      <PageHero
        eyebrow="legal"
        title={
          <>
            Privacy,
            <br />
            plainly <em className="display-em">put.</em>
          </>
        }
        lede="No tracking, no accounts, no data business. Here is exactly what happens when you use this site."
      />

      <Section>
        <Container className="max-w-[760px]">
          <p className="text-[12.5px] font-semibold tracking-[0.1em] text-muted-strong uppercase">
            Last updated 12 December 2026
          </p>

          <div className="mt-8 space-y-8 text-[15.5px] leading-[1.8] text-muted-strong">
            <section>
              <h2 className="mb-2.5 text-[20px] tracking-[-0.03em] text-espresso">
                What we collect
              </h2>
              <p>
                Nothing, in the usual sense. There are no accounts, no tracking cookies and no
                analytics scripts on this site. We don&rsquo;t build profiles of visitors and we
                don&rsquo;t sell or share information about you — there is no information about
                you to sell.
              </p>
            </section>

            <section>
              <h2 className="mb-2.5 text-[20px] tracking-[-0.03em] text-espresso">
                When you contact us
              </h2>
              <p>
                If you send a message through the contact or kitchen enquiry forms, we receive
                what you type: your name, your email address and your message (plus your phone
                number if you give one). Those messages are delivered to Morrow through EmailJS,
                a form-delivery service, and are used only to answer you. The newsletter form
                currently runs in demo mode — until a mailing list is connected, subscribing
                sends nothing anywhere.
              </p>
            </section>

            <section>
              <h2 className="mb-2.5 text-[20px] tracking-[-0.03em] text-espresso">
                What stays on your device
              </h2>
              <p>
                Your basket, your saved favourites and your interface preferences (like whether
                you&rsquo;ve seen the intro) are stored in your browser&rsquo;s local storage.
                They never leave your device, and clearing your site data removes them. Nothing
                on this site uses first-party or third-party cookies.
              </p>
            </section>

            <section>
              <h2 className="mb-2.5 text-[20px] tracking-[-0.03em] text-espresso">
                Orders placed on this site
              </h2>
              <p>
                The site prepares an order request; it does not process payments. When you place
                an order, the details you provide are used to prepare and confirm that order —
                see the{" "}
                <Link to="/terms" className="border-b border-line font-semibold text-espresso">
                  terms of service
                </Link>{" "}
                for how that works.
              </p>
            </section>

            <section>
              <h2 className="mb-2.5 text-[20px] tracking-[-0.03em] text-espresso">Your rights</h2>
              <p>
                You can ask what we hold about you (almost certainly: nothing), ask us to correct
                anything wrong, or ask us to delete a message you&rsquo;ve sent. Write to us
                through the{" "}
                <Link to="/contact" className="border-b border-line font-semibold text-espresso">
                  contact page
                </Link>{" "}
                and a human will answer.
              </p>
            </section>

            <section>
              <h2 className="mb-2.5 text-[20px] tracking-[-0.03em] text-espresso">
                Changes to this page
              </h2>
              <p>
                If the site starts collecting something new, this page will say so before it
                happens. We&rsquo;d rather rewrite this page once than pretend it never needed
                rewriting.
              </p>
            </section>
          </div>
        </Container>
      </Section>
    </>
  );
}
