import { Reveal } from "@/components/Reveal";
import { Sticker, type StickerName } from "@/components/Sticker";

const CASES: Array<{
  title: string;
  text: string;
  sticker: StickerName;
}> = [
  {
    title: "Duplicate invoice",
    text: "The same vendor, amount and nearby date already exist. The crew loops to the Chaser and stops before staging. No payment.",
    sticker: "magnifier",
  },
  {
    title: "Over the cap",
    text: "The vault rejects the intent on-chain before the signature check. The revert is a real transaction on Aevum.",
    sticker: "lockbox",
  },
  {
    title: "Changed payout address",
    text: "A new vendor address enters a 48-hour cool-off. Payments pause until the change is activated.",
    sticker: "invoice",
  },
  {
    title: "Tampered close",
    text: "Flip one leaf and the recomputed root stops matching the anchor. The proof fails closed, every time.",
    sticker: "wax-seal",
  },
];

export function FailureSection() {
  return (
    <section className="section failure-section" id="failure">
      <Reveal>
        <div className="section-head">
          <div>
            <div className="meta eyebrow">The failure cases</div>
            <h2>It fails closed.</h2>
          </div>
          <p className="section-lede">
            A payment demo only shows the happy path. The controls show what Vawch refuses. The
            payment destination comes from the vendor record, never from the invoice text, so a
            malicious instruction inside a document cannot change the payee.
          </p>
        </div>

        <div className="bento failure-bento">
          {CASES.map((item) => (
            <article className="bento-card span-3 failure-card" key={item.title}>
              <Sticker name={item.sticker} size={54} />
              <div className="meta muted" style={{ marginTop: 14 }}>
                Refused
              </div>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>

        <div className="failure-foot">
          <span className="meta muted">Proof, not a promise</span>
          <a
            className="mono"
            href="https://explorer-test.qday.info/tx/0x1141f98b2c16088ee23c9a3dc845b7e7739f7f060a495b18e1cc34867f05b8e5"
            target="_blank"
            rel="noreferrer"
          >
            See the over-cap revert ↗
          </a>
        </div>
      </Reveal>
    </section>
  );
}
