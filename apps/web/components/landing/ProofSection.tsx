import { LockIcon } from "@/components/Icons";
import { Reveal } from "@/components/Reveal";
import { Sticker, type StickerName } from "@/components/Sticker";

const STEPS: Array<{
  no: string;
  title: string;
  sticker: StickerName;
  text: string;
}> = [
  {
    no: "01",
    title: "Read",
    sticker: "invoice",
    text: "Hash the document and write an extraction receipt with the model, prompt and confidence.",
  },
  {
    no: "02",
    title: "Check",
    sticker: "magnifier",
    text: "Verify the vendor, address history, duplicates, PO and receipt before money moves.",
  },
  {
    no: "03",
    title: "Stage",
    sticker: "lockbox",
    text: "Create an EIP-712 intent inside policy. The agent can stage it, never execute it.",
  },
  {
    no: "04",
    title: "Approve",
    sticker: "wax-seal",
    text: "Autopilot for clean low-value invoices. Two people above the cap.",
  },
  {
    no: "05",
    title: "Pay",
    sticker: "coin-stack",
    text: "The vault executes tUSD8 on Aevum. The transaction is linked to the intent.",
  },
  {
    no: "06",
    title: "Prove",
    sticker: "paper-plane",
    text: "Reconcile the payment and anchor the period root. Verify any record later.",
  },
];

const CREW: Array<{
  name: string;
  sticker: StickerName;
  role: string;
}> = [
  {
    name: "Clerk",
    sticker: "clerk",
    role: "Reads the invoice and keeps the extraction receipt.",
  },
  {
    name: "Scout",
    sticker: "scout",
    role: "Checks vendor identity, address history and duplicates.",
  },
  {
    name: "Auditor",
    sticker: "auditor",
    role: "Matches the PO and receipt, then applies policy.",
  },
  {
    name: "Treasurer",
    sticker: "treasurer",
    role: "Stages the EIP-712 intent and the approval route.",
  },
  {
    name: "Reconciler",
    sticker: "reconciler",
    role: "Matches the on-chain payment to the ledger.",
  },
  {
    name: "Closer",
    sticker: "closer",
    role: "Builds the Merkle tree and anchors the close.",
  },
  {
    name: "Chaser",
    sticker: "chaser",
    role: "Holds exceptions and loops them back to a person.",
  },
  {
    name: "Orchestrator",
    sticker: "orchestrator",
    role: "Runs the bounded sequence and pauses for approval.",
  },
];

const MINI_AGENTS = [
  { name: "Clerk", sticker: "clerk", status: "done", detail: "get_invoice · 180ms" },
  { name: "Scout", sticker: "scout", status: "done", detail: "check_vendor · 210ms" },
  { name: "Auditor", sticker: "auditor", status: "done", detail: "evaluate_policy · 240ms" },
  { name: "Treasurer", sticker: "treasurer", status: "waiting", detail: "create_payment_intent" },
] as const;

export function ProofSection() {
  return (
    <section className="section proof-section" id="proof">
      <Reveal>
        <div className="section-head">
          <div>
            <div className="meta eyebrow">The proof desk</div>
            <h2>
              Six steps.
              <br />
              One chain of proof.
            </h2>
          </div>
          <p className="section-lede">
            The crew reads, checks, stages, approves, pays, reconciles and closes. Every step is
            persisted, hashed and linked to the next one.
          </p>
        </div>

        <div className="bento proof-bento">
          {STEPS.map((step) => (
            <article className="bento-card step-card span-4" key={step.no}>
              <div className="step-top">
                <span className="mono muted">{step.no}</span>
                <Sticker name={step.sticker} size={58} />
              </div>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </article>
          ))}
        </div>

        <div className="crew-head">
          <div>
            <div className="meta eyebrow">The crew</div>
            <h2>Eight specialists. One bounded run.</h2>
          </div>
          <p className="section-lede">
            The agent prepares and explains. The policy engine decides. The human approves. The
            vault executes. The proof records.
          </p>
        </div>

        <div className="bento crew-bento">
          <article className="bento-card span-7 crew-preview">
            <div className="preview-head">
              <div>
                <div className="meta muted">Product view</div>
                <div className="preview-title">Ask on the left. Watch on the right.</div>
              </div>
              <span className="pill sage">
                <span className="dot" />
                Live run
              </span>
            </div>

            <div className="mini-workspace" aria-hidden="true">
              <div className="mini-chat">
                <div className="mini-label">Ask Vawch</div>
                <div className="mini-bubble user">Explain INV-EMAIL-002</div>
                <div className="mini-bubble agent">
                  Vendor verified. PO matched. The amount is at the cap, so two approvers are
                  required.
                </div>
                <div className="mini-bubble user">Who is waiting?</div>
                <div className="mini-bubble agent">
                  Ada. Endurance has signed. The intent is paused at the approval node.
                </div>
                <div className="mini-input">
                  <span>Ask about an invoice, a payment or the close…</span>
                  <span className="mini-send">Send</span>
                </div>
              </div>

              <div className="mini-graph">
                <div className="mini-label">Mission Control</div>
                {MINI_AGENTS.map((agent) => (
                  <div className="mini-agent" key={agent.name}>
                    <Sticker name={agent.sticker} size={28} />
                    <div className="mini-agent-body">
                      <div className="mini-agent-name">{agent.name}</div>
                      <div className="mini-agent-detail">{agent.detail}</div>
                    </div>
                    <span className={`mini-dot ${agent.status}`} title={agent.status} />
                  </div>
                ))}
                <div className="mini-approval">
                  <LockIcon size={14} />
                  <div>
                    <div className="mini-agent-name">Human approval</div>
                    <div className="mini-agent-detail">2-of-2 · paused</div>
                  </div>
                  <span className="mini-approve">Approve</span>
                </div>
              </div>
            </div>
            <div className="preview-note">
              Illustrative product view. The live demo runs on real invoices, payments and agent
              steps.
            </div>
          </article>

          <div className="span-5 crew-list">
            {CREW.map((agent) => (
              <article className="crew-chip" key={agent.name}>
                <Sticker name={agent.sticker} size={38} />
                <div>
                  <div className="crew-name">{agent.name}</div>
                  <div className="crew-role">{agent.role}</div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
