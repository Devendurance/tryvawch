import { Reveal } from "@/components/Reveal";
import { Sticker } from "@/components/Sticker";

export function ProblemSection() {
  return (
    <section className="section problem-section" id="problem">
      <Reveal>
        <div className="section-head">
          <div>
            <div className="meta eyebrow">The problem</div>
            <h2>
              The invoice was perfect.
              <br />
              The proof was missing.
            </h2>
          </div>
          <p className="section-lede">
            Fake invoices do not fail because they look wrong. They fail because the payment process
            cannot prove what was approved. That gap is still open.
          </p>
        </div>

        <div className="bento problem-bento">
          <article className="bento-card span-7 problem-quote">
            <div className="quote-mark" aria-hidden="true">
              “
            </div>
            <p className="quote">
              Every one of these payments looked legitimate. The problem was that nobody could prove
              what was actually approved.
            </p>
            <div className="quote-foot">
              <span className="meta muted">The Vawch premise</span>
              <span className="mono muted">01 / 04</span>
            </div>
            <Sticker name="wax-seal" size={86} className="bento-sticker" />
          </article>

          <article className="bento-card span-5 problem-cases">
            <div className="case">
              <div className="case-year">2013–2015</div>
              <h3>Google and Facebook paid $120M+ to a fake vendor.</h3>
              <p>
                Evaldas Rimasauskas impersonated Quanta Computer, their real hardware supplier. Fake
                invoices, forged contracts, letters and corporate stamps. He was sentenced to five
                years in 2019.
              </p>
            </div>
            <div className="case">
              <div className="case-year">November 2026</div>
              <h3>A Jefferies-managed fund at the center of $1B fake invoice allegations.</h3>
              <p>
                Reported by the FT after invoice verification was relaxed. The invoice problem did
                not stay in 2015.
              </p>
            </div>
          </article>

          <article className="bento-card span-4">
            <div className="meta muted">What failed</div>
            <h3>The vendor name was real. The invoice was not.</h3>
            <ul className="x-list">
              <li>No document hash</li>
              <li>No vendor identity check</li>
              <li>No approval trace</li>
              <li>No payment-to-ledger link</li>
            </ul>
          </article>

          <article className="bento-card span-4">
            <div className="meta muted">What proof needs</div>
            <h3>Six links, not six screenshots.</h3>
            <ul className="check-list">
              <li>Document</li>
              <li>Vendor</li>
              <li>Intent</li>
              <li>Approval</li>
              <li>Payment</li>
              <li>Close</li>
            </ul>
          </article>

          <article className="bento-card span-4 proof-fix">
            <Sticker name="lockbox" size={104} />
            <div>
              <div className="meta muted">The fix</div>
              <h3>Make the claim provable.</h3>
              <p>
                Vawch links the paper to the payment and the close, so an auditor can verify the
                whole chain instead of trusting a screenshot.
              </p>
            </div>
          </article>
        </div>
      </Reveal>
    </section>
  );
}
