<div align="center">

<a href="https://tryvawch.vercel.app">
  <img src="brand/app-icon-1024.png" alt="Vawch logo" width="84" />
</a>

<h1>Vawch</h1>

<p><strong>An invoice is a claim. Vawch makes it proof.</strong></p>

<p>
Audit-grade stablecoin accounts payable on QDay Aevum Testnet (Chain ID <code>44005</code>).<br/>
AI agents parse invoices, verify vendor identity, scan duplicates, stage batch <code>tUSD8</code> payments, and reconcile ledgers.<br/>
Two human EIP-712 signatures inside an on-chain policy vault move funds, anchored to a tamper-evident 35-leaf Merkle Proof of Close.
</p>

<p>
  <a href="https://tryvawch.vercel.app/demo">
    <img src="https://img.shields.io/badge/Live_Demo-No_Wallet_Needed-d98a63?style=for-the-badge&logo=vercel&logoColor=0d0e11" alt="Live Demo" />
  </a>
  <a href="https://tryvawch.vercel.app/judge">
    <img src="https://img.shields.io/badge/Judge_Guide-Step_by_Step-6d86ff?style=for-the-badge" alt="Judge Walkthrough" />
  </a>
  <a href="https://youtu.be/KkPya5-uuSc">
    <img src="https://img.shields.io/badge/Watch_Demo-3%3A14_Video-f4f1ea?style=for-the-badge&logo=youtube&logoColor=0d0e11" alt="Watch Demo Video" />
  </a>
</p>

<p>
  <a href="https://tryvawch.vercel.app/registry">
    <img src="https://img.shields.io/badge/ERC--8004-Agent_%231878-a9c49a?style=flat-square" alt="ERC-8004 Agent 1878" />
  </a>
  <a href="https://tryvawch.vercel.app/close">
    <img src="https://img.shields.io/badge/Proof_of_Close-35_Leaves_Anchored-e8c47a?style=flat-square" alt="Proof of Close" />
  </a>
  <a href="https://explorer-test.qday.info/address/0xCE3E9A05aD5344a961198e9878E2EfBaD17ec4AC">
    <img src="https://img.shields.io/badge/QDay_Aevum-Chain_44005-b9a7e8?style=flat-square" alt="QDay Aevum Chain 44005" />
  </a>
  <a href="#verification-and-tests">
    <img src="https://img.shields.io/badge/Tests-33_API_%C2%B7_21_Foundry_%C2%B7_7_E2E-272a30?style=flat-square" alt="Test Suite" />
  </a>
  <a href="LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-15161a?style=flat-square" alt="License MIT" />
  </a>
</p>

<p>
  <a href="https://tryvawch.vercel.app">Live App</a> ·
  <a href="https://tryvawch.vercel.app/demo">Instant Demo</a> ·
  <a href="https://tryvawch.vercel.app/judge">Judge Guide</a> ·
  <a href="https://tryvawch.vercel.app/workspace">Split Workspace</a> ·
  <a href="https://tryvawch.vercel.app/close">Proof of Close</a> ·
  <a href="https://tryvawch.vercel.app/registry">ERC-8004 Registry</a> ·
  <a href="https://vawch-api.endyos.xyz/health">API Health</a>
</p>

<br/>

<a href="https://tryvawch.vercel.app">
  <img src="docs/screenshots/01-landing.png" alt="Vawch landing hero showing Small crew. Big proof. and the five interactive bots" width="100%" />
</a>

</div>

---

## Navigation

- [Why Vawch](#why-vawch)
- [Judge Walkthrough (2 Minutes, No Wallet Needed)](#judge-walkthrough-2-minutes-no-wallet-needed)
- [How the System Works](#how-the-system-works)
- [Agentic Depth & Safety Boundaries](#agentic-depth--safety-boundaries)
- [Failure Modes & Edge-Case Proof](#failure-modes--edge-case-proof)
- [Live On-Chain Proof Registry](#live-on-chain-proof-registry)
- [Product Gallery](#product-gallery)
- [Business Model & Roadmap](#business-model--roadmap)
- [Tech Stack, Verification & Local Setup](#tech-stack-verification--local-setup)

---

## Why Vawch

Between 2013 and 2015, Google and Facebook wired over **$120 million** to a fake vendor using forged invoices and corporate stamps. In November 2026, **$1 billion** in fake-invoice allegations hit a Jefferies-managed fund. Different decade, exact same gap: invoices look clean, yet finance teams cannot prove what was actually verified, who approved it, or whether payouts matched policy before money moved.

Crypto-native companies hold stablecoin treasuries, then fall back to copying wallet addresses out of PDFs, approving transfers in DMs, and handing auditors screenshots at month-end. Simply letting an AI agent hold a private key only accelerates mistakes.

Vawch closes that gap with a hard separation:

- **Agents prepare the case:** read documents, verify vendor identity, detect 90-day duplicates, build batch plans, and stage EIP-712 intents.
- **Humans and contracts control funds:** on-chain policy caps (`VawchVault`) and 2-of-2 EIP-712 human signatures execute `tUSD8` transfers. Agents have zero execution keys or signing tools.
- **Close proofs make audits mathematical:** every settled payment writes double-entry ledger rows and rolls into a canonical 35-leaf Merkle root anchored on `CloseRegistry`.

---

## Judge Walkthrough (2 Minutes, No Wallet Needed)

> Judges do not need a wallet, testnet faucet, or RPC config to run the full end-to-end flow. A signed httpOnly demo cookie handles onboarding automatically, while a dedicated wallet mode (`/wallet`) lets you test fresh isolated workspaces with MetaMask or any injected EVM wallet. Prefer in-app directions? Open **[tryvawch.vercel.app/judge](https://tryvawch.vercel.app/judge)**.

### Step 1: Enter your name and open the Desk

Open **[https://tryvawch.vercel.app/demo](https://tryvawch.vercel.app/demo)**. On first visit, Vawch routes through `/start`, asks only for your name, reads your browser timezone, and greets you personally on the Accounts Payable Desk (`/desk`).

<img src="docs/screenshots/02-desk.png" alt="Vawch Desk showing timezone greeting, pending metrics, live invoice inbox, Proof of Close card, and 8-agent crew" width="100%" />

**What to check:** the top stat strip (`Awaiting review`, `Scheduled`, `Paid this month`, `Proof leaves`), the live `Invoice inbox`, the anchored `Proof of Close` summary card (`35` leaves), and the 8-agent crew readout.

---

### Step 2: Inspect an invoice, extraction receipt, and Why card

Click any pending invoice on the desk (or jump straight to **[tryvawch.vercel.app/demo/invoice](https://tryvawch.vercel.app/demo/invoice)**).

<img src="docs/screenshots/03-invoice-why.png" alt="Vawch Invoice detail page with Why card, Extraction receipt, Policy checks, and 4-eyes approval route" width="100%" />

**What to check:**
- **Why card:** plain-language decision and recommended action combining policy rules, duplicate scan, and persistent vendor history (`6 invoices · 1 paid · 0 address changes`).
- **Extraction receipt:** persisted `model`, `prompt`, `documentHash`, `responseHash`, and confidence score (`0.97`).
- **Prompt-injection protection:** Vawch reads the payout address strictly from the verified vendor record and on-chain allowlist, never from untrusted text inside a PDF.

---

### Step 3: Trigger batch staging and exception loops in Workspace

Open **[https://tryvawch.vercel.app/workspace](https://tryvawch.vercel.app/workspace)**. The screen splits into **Ask Vawch** (bounded LLM tool router on the left) and **Mission Control** (real persisted SSE run graph on the right).

<img src="docs/screenshots/04-workspace.png" alt="Split Workspace showing Ask Vawch chat tools and Mission Control agent execution graph paused at approval" width="100%" />

**What to try right inside Ask Vawch:**
1. Click **`Review the inbox`** quick prompt to generate a real batch plan (`staged`, `already staged`, and `held` duplicates with reasons). Notice the tool badge printed under the reply (`Tool: review inbox`).
2. Select **`INV-EMAIL-002`** (`Acme Cloud`, ingested via real Resend inbound email `ap@vawch.endyos.xyz`) in `Run on` and click **`Run the crew`** to watch **Scout** flag the duplicate and loop to **Chaser** (`Loop 1 · waiting_for_person`).
3. Click **`Record a goods receipt for PO-1043`** or upload a PDF/CSV/TXT via the chat paperclip button to watch new steps stream live into Mission Control.
4. Select a clean cycle invoice (`INV-DEMO-CYCLE-...`) and run the crew to watch it pause cleanly at **`The graph is paused. A person needs to sign the EIP-712 intent.`**

---

### Step 4: Execute a real 2-of-2 payment on QDay Aevum

Click **`Review and approve`** from the paused run (or open **[tryvawch.vercel.app/demo/approval](https://tryvawch.vercel.app/demo/approval)**).

<img src="docs/screenshots/05-approval.png" alt="Approval detail screen showing 1.30 tUSD8 intent hash, policy hash, 4-eyes evidence checks, and Approve payment CTA" width="100%" />

**What happens when you click `Approve payment`:**
- In no-wallet judge mode, the server signs both demo EIP-712 approver signatures, submits to `VawchVault` on QDay Aevum (`44005`), and streams the confirmed transaction hash + explorer link.
- Once settled, the demo treasury (`0x6BB5...98d2`) automatically recycles the `tUSD8` back to the vault (`0xCE3E...c4AC`) so the **`Run the demo again`** button stays ready for the next judge.
- **Want to sign with your own wallet?** Click **`Connect wallet`** (`/wallet`) to sign a login message and open an isolated workspace keyed strictly to your wallet address (zero shared demo data). Vawch adds your address as a vault approver, allowlists your vendor payee, and signs real EIP-712 intents from your wallet.

---

### Step 5: Verify the Proof of Close & fail-closed Tamper test

Open **[https://tryvawch.vercel.app/close](https://tryvawch.vercel.app/close)** to inspect the anchored 35-leaf period close across invoices, extraction receipts, approvals, intents, payments, ledger rows, and agent steps.

<img src="docs/screenshots/06-close-tamper.png" alt="Proof of Close page showing 35 leaves, anchored root, local recompute verification, and Tamper test mismatch" width="100%" />

**What to test:**
1. Click **`Verify record`** to hash the leaf locally, fold its 6 Merkle siblings, and match the anchored root on `CloseRegistry` (`0x56ef20e8...f47`).
2. Click **`Tamper test`** to flip a single bit in the canonical leaf without mutating Postgres or chain state. Vawch shows the corrupted root (`0x896fd87b...ee0ca6`) failing closed (`Tampered matches the anchor: no`).

---

### Step 6: Inspect Vawch's shared ERC-8004 Agent Identity

Open **[https://tryvawch.vercel.app/registry](https://tryvawch.vercel.app/registry)** to query QDay's live shared `IdentityRegistry` (`0xF45E7f39Caba1d2055f613970575a7e7069636Be`) for Agent **`#1878`** (`ownerOf`, `getAgentWallet`, and live `/agent.json` URI).

---

## How the System Works

```mermaid
flowchart LR
  A["Invoice Input<br/>(Web upload, ap@vawch.endyos.xyz, Chat clip)"] --> B["Clerk<br/>Extract + Receipt Hash"]
  B --> C["Scout<br/>Vendor Identity Hash + 90d Duplicate Scan"]
  C -->|Duplicate or Exception| X["Chaser<br/>Persisted Loop -> waiting_for_person"]
  C --> D["Auditor<br/>PO Match + Goods Receipt + Policy"]
  D --> E["Treasurer<br/>Idempotent EIP-712 Intent"]
  E --> F{"2-of-2 Human Sign<br/>or Policy Autopilot"}
  F -->|On-chain Guard| G["VawchVault<br/>Pay Verified Payee in tUSD8"]
  G --> H["Reconciler<br/>Double-Entry Ledger Match"]
  H --> I["Closer<br/>35-Leaf Merkle Tree"]
  I --> J["CloseRegistry<br/>Root Anchored on Aevum 44005"]
  K["Ask Vawch (LLM Router)"] -.->|Bounded tools only| B
  K -.->|Batch plan / Goods receipt| D
```

### The Eight-Agent Crew

| Specialist | Responsibility | Output & Proof Artifact |
| :--- | :--- | :--- |
| **Orchestrator** | Runs the bounded `full_loop` state machine and enforces pauses | `AgentRun` (`WAITING_FOR_REVIEW`, trace hashes) |
| **Clerk** | Parses PDF, CSV, email, or chat uploads into typed schema | Extraction receipt (`documentHash`, model, prompt, confidence) |
| **Scout** | Checks SHA-256 vendor identity, 48h payout cool-off, and duplicates | `identity.verified` + persistent vendor history counts |
| **Auditor** | Evaluates PO match, goods receipts, and policy caps (`Why` card) | Policy verdict (`PASS`, `MANUAL`, `BLOCKED`) |
| **Treasurer** | Stages replay-protected EIP-712 intents with 1-hour expiry | Idempotent `PaymentIntent` (`nonce`, `policyVersion`) |
| **Chaser** | Handles blocked/duplicate exceptions with persisted retry state | `chaser.loop` (`WAITING_FOR_PERSON`) |
| **Reconciler** | Indexes confirmed chain transfers and generates ledger entries | `MATCHED` payment + double-entry ledger rows |
| **Closer** | Hashes canonical JSON records into sorted-pair keccak256 Merkle root | `CloseRegistry` anchor tx + offline audit export |

---

## Agentic Depth & Safety Boundaries

Vawch meets the **Native AI Assistants** track brief without compromising financial safety:

1. **Bounded LLM tool router:** `Ask Vawch` uses DeepSeek (`OPENAI_API_KEY` via OpenAI-compatible client, deterministic regex fallback included) to choose exclusively from fixed tools (`list`, `explain`, `review_inbox`, `goods_receipt`, `stage`, `reconcile`, `prepare_close`). Every reply displays the exact tool invoked.
2. **Real batch staging (`Review the inbox`):** reviews the live queue in one pass, stages clean ready invoices, holds duplicates/unverified vendors/PO mismatches with explicit plain-language reasons, and writes the batch plan into Mission Control.
3. **Persistent vendor memory (`Why` card):** combines historical invoice count, prior settled count, address-change telemetry, duplicate windows, and cap policy into grounded decisions.
4. **No autonomous key holding:** `execute_payment` does not exist in the agent tool schema. Staging and signing remain strictly separated across off-chain agents and the on-chain 2-of-2 vault.

---

## Failure Modes & Edge-Case Proof

We intentionally test and surface failure handling rather than showing only happy paths:

- **On-chain Over-Cap Revert (Verified on Aevum):** submitting `1,000.000001 tUSD8` caused `VawchVault` to revert on-chain before checking human signatures: tx [`0x1141…b8e5`](https://explorer-test.qday.info/tx/0x1141f98b2c16088ee23c9a3dc845b7e7739f7f060a495b18e1cc34867f05b8e5).
- **Duplicate Invoice Intercept:** `INV-EMAIL-002` matches an earlier `Acme Cloud` invoice within 90 days; Scout stops payment creation and loops to `Chaser` (`waiting_for_person`).
- **Prompt-Injection Defense:** spoofed wallet addresses placed inside PDF/email body text cannot alter destination funds because payees resolve strictly from the verified `Vendor` row and vault allowlist.
- **Payout Address Cool-Off:** changing a verified vendor's payout wallet triggers a 48-hour cool-off block before new intents stage.
- **Tampered Merkle Close:** flipping a single bit in any canonical record causes local verification to diverge from `CloseRegistry` and fail closed.
- **RPC Latency Guard:** `safeGasPrice()` in [`apps/api/src/services/chain.ts`](apps/api/src/services/chain.ts) bounds `eth_gasPrice` lookups with a 2.5s timeout and deterministic fallback so sporadic testnet RPC stalls do not break execution.

---

## Live On-Chain Proof Registry

All contracts, receipts, and transactions are live on **QDay Aevum Testnet (Chain ID 44005)**:

| Artifact | Value / Transaction | Link |
| :--- | :--- | :--- |
| **tUSD8 Stablecoin** | `0x456569838f1d43009A91ebA4263147Afd7233483` (6 decimals) | [Explorer](https://explorer-test.qday.info/address/0x456569838f1d43009A91ebA4263147Afd7233483) |
| **VawchVault** | `0xCE3E9A05aD5344a961198e9878E2EfBaD17ec4AC` | [Explorer](https://explorer-test.qday.info/address/0xCE3E9A05aD5344a961198e9878E2EfBaD17ec4AC) |
| **CloseRegistry** | `0x6e7B14707804f5EACf25050ED9beF5feE171c222` | [Explorer](https://explorer-test.qday.info/address/0x6e7B14707804f5EACf25050ED9beF5feE171c222) |
| **VendorRegistry** | `0xBd6b4784541efe8c4fd7149D271b8a15aD426fBF` | [Explorer](https://explorer-test.qday.info/address/0xBd6b4784541efe8c4fd7149D271b8a15aD426fBF) |
| **Shared ERC-8004 Registry** | `0xF45E7f39Caba1d2055f613970575a7e7069636Be` (Agent `#1878`) | [Tx `0x49cd…36d8`](https://explorer-test.qday.info/tx/0x49cd4dd2d497e977eff460ff821d5f2f3368abcf3941f92c99139996308c36d8) |
| **Autopilot Settlement** | Confirmed inside policy cap (Block `5,307,650`) | [Tx `0x06bb…945a`](https://explorer-test.qday.info/tx/0x06bb2272d9e8f60dce143a798153b91dc9e4fe72afe7c70ffeec26f1c0cb945a) |
| **2-of-2 Multisig Settlement** | Human 4-eyes approval execution (Block `5,307,795`) | [Tx `0x4a0b…ab03`](https://explorer-test.qday.info/tx/0x4a0bf29b73cf1d41f3fb34040b7bce4cebd9c642076fd9a79ef93bb2f8c5ab03) |
| **Wallet-Signed 2-of-2** | Isolated connected-wallet workspace EIP-712 tx | [Tx `0x5497…ea3d`](https://explorer-test.qday.info/tx/0x5497a8c60bb33907a23a637a050c19e3e1e1d4247fd134b479e60776c1c7ea3d) |
| **Demo Cycle & Treasury Recycle** | Repeatable payment + automated return to vault | [Pay `0xa360…0ea4`](https://explorer-test.qday.info/tx/0xa36021a1866d52e4ebe38c5fdc34d6f2f6126b3f419c60ca23cfcecd788c0ea4) · [Recycle `0xba0d…82ac`](https://explorer-test.qday.info/tx/0xba0dab44f424c2df0d6b454e2bf74d97eb91d0e2f553daea7439431d1ef682ac) |
| **Over-Cap Policy Revert** | Vault rejects `1,000.000001 tUSD8` before signature check | [Tx `0x1141…b8e5`](https://explorer-test.qday.info/tx/0x1141f98b2c16088ee23c9a3dc845b7e7739f7f060a495b18e1cc34867f05b8e5) |
| **Proof of Close Anchor** | 35 leaves · Root `0x56ef20e8…509f47` | [Tx `0x2e4b…6561`](https://explorer-test.qday.info/tx/0x2e4bdc165163c8efcffac5e04e89b56f3175f6393c27a79bdebe5729c3766561) |

API verification endpoint: `GET https://vawch-api.endyos.xyz/verify/cmxgjmfnj0006eafjww0h4vlx`

---

## Product Gallery

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://tryvawch.vercel.app">
        <img src="docs/screenshots/01-landing.png" alt="Landing Hero & Interactive Bots" width="100%" />
      </a>
      <p align="center"><strong>Landing Hero</strong><br/>Three.js 3D desk crew, $120M/$1B PAS narrative, zero-wallet entry</p>
    </td>
    <td width="50%" valign="top">
      <a href="https://tryvawch.vercel.app/judge">
        <img src="docs/screenshots/08-judge-guide.png" alt="In-App Judge Guide" width="100%" />
      </a>
      <p align="center"><strong>Judge Walkthrough (/judge)</strong><br/>In-app 6-step evaluation guide with deep links to every feature</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://tryvawch.vercel.app/desk">
        <img src="docs/screenshots/02-desk.png" alt="Accounts Payable Desk" width="100%" />
      </a>
      <p align="center"><strong>AP Desk (/desk)</strong><br/>Timezone greeting, pending counts, live invoice queue, anchored close card</p>
    </td>
    <td width="50%" valign="top">
      <a href="https://tryvawch.vercel.app/demo/invoice">
        <img src="docs/screenshots/03-invoice-why.png" alt="Invoice Detail & Why Card" width="100%" />
      </a>
      <p align="center"><strong>Invoice & Why Card</strong><br/>Persistent vendor memory, extraction hashes, verified payout lock</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://tryvawch.vercel.app/workspace">
        <img src="docs/screenshots/04-workspace.png" alt="Split Workspace & Mission Control" width="100%" />
      </a>
      <p align="center"><strong>Split Workspace (/workspace)</strong><br/>Ask Vawch bounded tool router + real SSE agent execution trace</p>
    </td>
    <td width="50%" valign="top">
      <a href="https://tryvawch.vercel.app/demo/approval">
        <img src="docs/screenshots/05-approval.png" alt="2-of-2 EIP-712 Approval" width="100%" />
      </a>
      <p align="center"><strong>2-of-2 Approval (/approvals)</strong><br/>Policy hash, intent hash, evidence checklist, on-chain EIP-712 signing</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://tryvawch.vercel.app/close">
        <img src="docs/screenshots/06-close-tamper.png" alt="Proof of Close & Tamper Test" width="100%" />
      </a>
      <p align="center"><strong>Proof of Close (/close)</strong><br/>35-leaf Merkle verifier + fail-closed 1-bit tamper detection</p>
    </td>
    <td width="50%" valign="top">
      <a href="https://tryvawch.vercel.app/registry">
        <img src="docs/screenshots/07-registry.png" alt="ERC-8004 Shared Agent Registry" width="100%" />
      </a>
      <p align="center"><strong>ERC-8004 Registry (/registry)</strong><br/>Live on-chain owner, payout wallet, and metadata URI for Agent #1878</p>
    </td>
  </tr>
</table>

Additional visual references:
- [Brand Identity Guide](https://tryvawch.vercel.app/brand/guide.html)
- [Hand-Painted Agent Sticker Sheet](https://tryvawch.vercel.app/stickers/preview.html)
- [Figma Design Canvas](https://www.figma.com/design/HL1Hp5jrCTKRhIadkBWAzK)

---

## Business Model & Roadmap

**Who pays:** finance and ops teams at crypto-native startups, DAOs, market makers, funds, and agencies sending 10 to 100+ vendor stablecoin payments per month.

**Revenue model:** customers fund their own on-chain vaults; Vawch never earns yield on float or custody. Software pricing runs **$99/month** (1 workspace, up to 100 invoices), **$299/month** (500 invoices, 3 seats), **$999/month** (multi-entity + ERP sync), or **10 bps per settled payment** ($49 monthly minimum). *The demo treasury recycler exists solely as a self-refilling judge faucet.*

**Honest current limits & post-hackathon roadmap:**
- Live on **QDay Aevum Testnet (`44005`)** today; mainnet QDay deployment is targeted for Q1 2027.
- Demo auth uses signed httpOnly cookies paired with injected EVM wallets (`/wallet`); Auth.js passkeys and WalletConnect are next.
- PDF text, CSV, plain text, JSON, and inbound Resend email work live; image OCR, live Xero/QuickBooks OAuth, ERC-8004 reputation feeds, and full ERC-4337 bundlers are on the roadmap.

---

## Tech Stack, Verification & Local Setup

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Three.js · Lenis · Custom CSS (`DESIGN.md` tokens on Georama, Geist, Geist Mono) · Fastify API + Worker · SSE Orchestration · Neon Postgres + Prisma · Solidity + Foundry (`VawchVault`, `CloseRegistry`, `VendorRegistry`) · OpenAI-compatible DeepSeek router · Resend inbound email.

### Verification and Tests

| Check | Coverage & Latest Result | Command |
| :--- | :--- | :--- |
| **API & Shared Suite** | **33 passed** (8 Vitest suites: health, extraction, policy, duplicates, intents, Merkle close, exports, wallet auth) | `pnpm --filter @vawch/api test` |
| **Smart Contracts** | **21 passed** (Foundry unit + invariant/guard checks) | `cd packages/contracts && forge test` |
| **End-to-End Browser** | **7 passed** (Playwright desktop 1440px + mobile 390px) | `pnpm --filter @vawch/web test:e2e` |
| **Typecheck & Builds** | Green across API and Web (`tsc`, `tsup`, `next build`) | `pnpm typecheck && pnpm build` |
| **Accessibility** | `1.0` Lighthouse Accessibility across landing, desk, close, mission control, approval | Verified on live deploy |

### Run Locally

```bash
cp .env.example .env
# Add DATABASE_URL and DATABASE_URL_UNPOOLED (Neon Postgres)

pnpm install
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Smart contracts:

```bash
cd packages/contracts
forge test
```

### Deep-Dive Documentation

- [In-App Judge Guide](docs/JUDGE_GUIDE.md) · [Submission Overview](docs/SUBMISSION.md) · [Architecture](docs/architecture.md)
- [Security & Threat Model](docs/security.md) · [Reconciliation & Proof of Close](docs/reconciliation.md)
- [Design System](DESIGN.md) · [Backend Spec](docs/BACKEND_SPEC.md) · [Completion Report](docs/COMPLETION_REPORT.md)

## License

MIT
