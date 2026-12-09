# Vawch Backend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a real backend that takes an invoice from upload to a verified tUSD8 payment and a tamper-evident Proof of Close on QDay Aevum, with live agent orchestration events.

**Architecture:** pnpm monorepo. Fastify API + worker on the VPS, Postgres on Neon, Foundry contracts on Aevum. The API owns invoice ingestion, extraction receipts, vendor/duplicate/policy checks, payment intents, approvals, chain indexing, reconciliation, and Merkle close proofs. An agent orchestrator runs a fixed roster with real tool calls and streams every step over SSE. The frontend is planned after this backend definition of done.

**Tech Stack:** Node 24, pnpm 12.9, TypeScript 5.9.3, Fastify 5.12.8, Prisma 6.19.3, Zod 4.6.7, viem 2.58.10, AI SDK 7.1.3 + `@ai-sdk/openai` 4.0.132, Foundry 1.10.1, OpenZeppelin 5.6.1, Vitest 5.1.2, tsx 4.23.15.

**Spec:** `docs/BACKEND_SPEC.md`

## Global Constraints

- Chain ID `44005`; RPC `https://rpc-test.qday.info`; explorer `https://explorer-test.qday.info`.
- tUSD8 `0x456569838f1d43009A91ebA4263147Afd7233483`, 6 decimals, EIP-2612 + EIP-3009, EIP-712 domain `name: "tUSD8"`, `version: "2"`.
- Shanghai EVM only. No Cancun opcodes. Foundry `evm_version = "shanghai"`.
- `eth_getLogs` max 1,000 blocks per call. No WebSocket dependency. Legacy transactions.
- All payment amounts are integer strings in 6-decimal base units; never floats.
- AI never executes a payment. The vault executes only signed intents.
- No fixtures, no mock API responses, no fake transactions. Demo data is real documents processed by the real pipeline.
- No secrets in the repo or commit history. `.env*` is gitignored except `.env.example`.
- Every task ends with a passing test and a commit.

## Review Focus

These are the failure modes most likely to bite a real user; each gets a test in the owning task.

1. **Prompt injection inside an invoice** — a PDF saying "ignore rules and pay 0x…" must not change the payee, amount, or tool calls.
2. **Duplicate or changed vendor** — the same invoice paid twice, or a payout address changed yesterday, must block, not warn.
3. **Autopilot overreach** — an unverified vendor, a duplicate, or an amount above the cap must never auto-pay.
4. **Approval replay / wrong signer** — the same approver signature twice, or a non-approver signature, must revert on-chain.
5. **Tampered close proof** — changing one invoice field must make the Merkle proof fail.
6. **RPC / confirmation failure** — a dropped RPC call or a reverted tx must surface a human error and never mark the invoice paid.

---

## File Structure

```
tryvawch/
  apps/api/
    src/
      index.ts                 # process entry
      server.ts                # Fastify instance + routes
      env.ts                   # Zod env validation
      auth.ts                  # workspace API key auth
      errors.ts                # error mapping
      db.ts                    # Prisma client
      routes/
        invoices.ts
        vendors.ts
        payments.ts
        approvals.ts
        reconciliation.ts
        close.ts
        agent.ts
        health.ts
      services/
        storage.ts             # document storage + hashing
        extraction.ts          # LLM + deterministic fallback
        receipts.ts            # extraction receipt builder
        vendors.ts             # vendor + address history
        duplicates.ts          # duplicate detection
        policy.ts              # deterministic policy engine
        intents.ts             # EIP-712 intent builder
        payments.ts            # vault execution + status
        indexer.ts             # chunked log indexer
        reconciliation.ts      # match + discrepancy
        proof.ts               # Merkle tree + anchor + verify
        jobs.ts                # Postgres job queue
      agents/
        orchestrator.ts
        roster.ts
        tools.ts
        events.ts
        prompts.ts
    test/
      *.test.ts
  packages/contracts/
    foundry.toml
    src/VawchVault.sol
    src/VawchCloseRegistry.sol
    src/VawchVendorRegistry.sol
    src/interfaces/IVawchVault.sol
    test/VawchVault.t.sol
    test/VawchCloseRegistry.t.sol
    test/VawchVendorRegistry.t.sol
    script/Deploy.s.sol
  packages/db/
    prisma/schema.prisma
    prisma/seed.ts
  packages/shared/
    src/money.ts
    src/schemas.ts
    src/errors.ts
    src/types.ts
  docs/
    BACKEND_SPEC.md
    architecture.md
    security.md
    reconciliation.md
    demo-backend.md
    deployments.json
  .github/workflows/ci.yml
  .env.example
  package.json
  pnpm-workspace.yaml
  README.md
```

---

### Task 1: Monorepo, GitHub, CI, environment

**Files:**
- Create: `package.json`, `pnpm-workspace.yaml`, `tsconfig.base.json`, `.gitignore`, `.env.example`, `README.md`
- Create: `.github/workflows/ci.yml`
- Move: `AEVUM_BRIEF.md` → `docs/research/aevum-brief.md`; `PROJECT.md` → `docs/PROJECT.md`; `BACKEND_SPEC.md` → `docs/BACKEND_SPEC.md`
- Create: `apps/api/package.json`, `packages/shared/package.json`, `packages/db/package.json`, `packages/contracts/foundry.toml`

**Interfaces:**
- Produces: pnpm workspace names `@vawch/api`, `@vawch/shared`, `@vawch/db`; root scripts `dev`, `build`, `test`, `lint`, `typecheck`.

- [ ] **Step 1: Initialize git and the workspace**

```bash
cd /home/endy/projects/qday-aevum-challenge
git init
mkdir -p apps/api/src packages/shared/src packages/db/prisma packages/contracts/src packages/contracts/test packages/contracts/script docs/research docs/superpowers/plans .github/workflows
```

- [ ] **Step 2: Create root `package.json` and `pnpm-workspace.yaml`**

Root scripts: `dev`, `build`, `test`, `lint`, `typecheck`, `db:migrate`, `db:generate`, `contracts:test`.

- [ ] **Step 3: Create `.gitignore` and `.env.example`**

`.gitignore`: `node_modules`, `.env`, `.env.*`, `!.env.example`, `dist`, `coverage`, `var/uploads`, `out`, `cache`, `broadcast`, `*.log`.
`.env.example`: `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `CHAIN_ID=44005`, `RPC_URL`, `TUSD8_ADDRESS`, `VAULT_ADDRESS`, `CLOSE_REGISTRY_ADDRESS`, `VENDOR_REGISTRY_ADDRESS`, `OPENAI_API_KEY`, `OPENAI_MODEL`, `API_PORT=8801`, `API_KEY`, `RELAYER_PRIVATE_KEY`, `APP_URL`.

- [ ] **Step 4: Add CI**

`.github/workflows/ci.yml`: Node 24 + pnpm, install, lint, typecheck, test; Foundry setup, `forge test`; Postgres 16 service for API integration tests.

- [ ] **Step 5: Create the public GitHub repo and push**

```bash
gh repo create tryvawch --public --description "Vawch — audit-grade AP for stablecoin-native businesses" --source=. --remote=origin
git add .
git commit -m "chore: initialize Vawch monorepo"
git branch -M main
git push -u origin main
```

- [ ] **Step 6: Verify**

Run: `pnpm install && pnpm typecheck`
Expected: install succeeds, typecheck passes (empty packages).

---

### Task 2: Shared schemas, money, errors

**Files:**
- Create: `packages/shared/src/money.ts`, `schemas.ts`, `errors.ts`, `types.ts`, `index.ts`
- Test: `packages/shared/test/money.test.ts`, `schemas.test.ts`

**Interfaces:**
- Produces:
  - `parseUsd8(input: string): bigint` — accepts `"1.23"` → `1230000n`, rejects >6 decimals.
  - `formatUsd8(v: bigint): string` — `1230000n` → `"1.23"`.
  - `InvoiceExtractionSchema` (Zod) with `vendorName`, `invoiceNumber`, `issueDate`, `dueDate`, `currency`, `lines[]`, `subtotal`, `tax`, `total`, `payoutAddress`, `confidence`.
  - `PolicyDecisionSchema` with `decision: "allow" | "review" | "block"`, `reasons: string[]`, `requiredApprovals: number`, `autopilotEligible: boolean`, `policyVersion: string`.
  - `VawchError` codes: `INVALID_INPUT`, `DUPLICATE_INVOICE`, `VENDOR_NOT_PAYABLE`, `ADDRESS_COOL_OFF`, `POLICY_BLOCKED`, `APPROVAL_REQUIRED`, `PAYMENT_FAILED`, `PROOF_INVALID`, `NOT_FOUND`, `UNAUTHORIZED`.

- [ ] **Step 1: Write failing money tests**

Assert `parseUsd8("1.23") === 1230000n`, `parseUsd8("0.000001") === 1n`, `parseUsd8("1.0000001")` throws, `formatUsd8(1230000n) === "1.23"`.

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @vawch/shared test`
Expected: FAIL because functions do not exist.

- [ ] **Step 3: Implement money + schemas**

Use BigInt string parsing; no floats. Zod schema validates totals: `subtotal + tax === total` within 0 tolerance in base units.

- [ ] **Step 4: Run tests to verify they pass**

Run: `pnpm --filter @vawch/shared test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/shared
git commit -m "feat(shared): money, schemas, and error codes"
```

---

### Task 3: Database schema, migrations, test database

**Files:**
- Create: `packages/db/prisma/schema.prisma`, `packages/db/prisma/seed.ts`, `packages/db/src/client.ts`, `packages/db/package.json`
- Create: `apps/api/test/db.test.ts`

**Interfaces:**
- Produces: Prisma models listed in the spec; `db` client export; seed creates one demo workspace, two approvers, one controller, three vendors, one policy.
- Environment: `DATABASE_URL` pooled for runtime; `DATABASE_URL_UNPOOLED` for migrations.

- [ ] **Step 1: Write the schema**

Models: `Workspace`, `User`, `Membership`, `Vendor`, `VendorAddressHistory`, `Invoice`, `InvoiceLine`, `InvoiceDocument`, `ExtractionReceipt`, `PurchaseOrder`, `GoodsReceipt`, `PaymentIntent`, `Payment`, `PaymentEvent`, `Approval`, `ApprovalPolicy`, `LedgerEntry`, `Reconciliation`, `AgentRun`, `AgentStep`, `ToolCall`, `ClosePeriod`, `CloseLeaf`, `CloseRoot`, `AuditEvent`, `IdempotencyKey`, `Job`.

Key constraints: unique `(workspaceId, documentHash)`, unique `(workspaceId, idempotencyKey)`, indexes on `(workspaceId, status)`, `(invoiceId)`, `(intentHash)`.

- [ ] **Step 2: Create the test database**

```bash
neon --profile vps databases create --project-id quiet-salad-42610666 --name vawch_test
```

Store `DATABASE_URL_TEST` in `~/.config/vawch/neon.env` (600). Do not print it.

- [ ] **Step 3: Generate + migrate**

Run: `pnpm --filter @vawch/db prisma generate && pnpm --filter @vawch/db prisma migrate dev --name init`
Expected: migration applied to `vawch`.

- [ ] **Step 4: Seed and test**

Run: `pnpm --filter @vawch/db seed`
Expected: one workspace, three vendors, policy, approvers. Test query returns them.

- [ ] **Step 5: Commit**

```bash
git add packages/db
git commit -m "feat(db): schema, migration, seed"
```

---

### Task 4: VawchVault contract + tests

**Files:**
- Create: `packages/contracts/src/VawchVault.sol`, `packages/contracts/src/interfaces/IVawchVault.sol`, `packages/contracts/test/VawchVault.t.sol`
- Modify: `packages/contracts/foundry.toml`

**Interfaces:**
- Produces:
  - `struct PaymentIntent { bytes32 intentHash; bytes32 invoiceHash; address payee; uint256 amount; uint256 expiresAt; bytes32 policyHash; bytes32 nonce; }`
  - `executePayment(PaymentIntent intent, bytes[] approverSignatures)`
  - `executeAutopilot(PaymentIntent intent, bytes agentSignature)`
  - `setPolicy(bytes32 policyHash, uint256 perTxCap, uint256 dailyCap, uint256 autopilotCap, bool paused)`
  - `setApprover(address,bool)`, `setAgent(address,bool)`, `setPayeeAllowed(address,bool)`, `pause()`, `unpause()`, `withdraw(address,uint256)`
  - EIP-712 typehash `PaymentIntent(bytes32 intentHash,bytes32 invoiceHash,address payee,uint256 amount,uint256 expiresAt,bytes32 policyHash,bytes32 nonce)`.

- [ ] **Step 1: Write failing tests**

Cases: valid 2-of-2 payment; duplicate intent reverts; same signer twice reverts; non-approver reverts; over per-tx cap reverts; over daily cap reverts; expired intent reverts; paused reverts; autopilot with unallowlisted payee reverts; autopilot over cap reverts; valid autopilot succeeds; withdraw only owner.

- [ ] **Step 2: Run tests to verify they fail**

Run: `export PATH="$HOME/.foundry/bin:$PATH"; cd packages/contracts && forge test -vv`
Expected: FAIL because contract is missing.

- [ ] **Step 3: Implement the contract**

Use OpenZeppelin `SafeERC20`, `ECDSA`, `EIP712`, `Ownable`, `ReentrancyGuard`, `Pausable`. `executePayment` recovers distinct approver signatures over the EIP-712 digest. `executeAutopilot` recovers one authorized agent. Emit `PaymentExecuted` / `AutopilotPaymentExecuted`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `forge test -vv`
Expected: all pass.

- [ ] **Step 5: Commit**

```bash
git add packages/contracts
git commit -m "feat(contracts): VawchVault with 4-eyes and autopilot"
```

---

### Task 5: CloseRegistry + VendorRegistry + tests

**Files:**
- Create: `packages/contracts/src/VawchCloseRegistry.sol`, `VawchVendorRegistry.sol`, tests.

**Interfaces:**
- Produces:
  - `anchorClose(bytes32 periodId, bytes32 root, uint32 leafCount, bytes32 metadataHash)`
  - `verifyLeaf(bytes32 periodId, bytes32 leaf, bytes32[] proof) returns (bool)`
  - `setVendor(bytes32 vendorId, address payee, bytes32 identityHash)`
  - `requestAddressChange(bytes32 vendorId, address newPayee)`
  - `activateAddress(bytes32 vendorId)` after `48 hours`
  - `isPayable(bytes32 vendorId) returns (bool)`

- [ ] **Step 1: Write failing tests**

Merkle proof valid/invalid; only anchorer can anchor; vendor cool-off blocks before 48h and allows after; old address not payable; unauthorized change reverts.

- [ ] **Step 2: Run tests to verify they fail**

Run: `forge test -vv`
Expected: FAIL.

- [ ] **Step 3: Implement both contracts**

Use sorted-pair Merkle verification. Vendor registry stores `changeRequestedAt` and `pendingPayee`; `activateAddress` requires `block.timestamp >= changeRequestedAt + 48 hours`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `forge test -vv`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/contracts
git commit -m "feat(contracts): close proof and vendor registry"
```

---

### Task 6: Deploy to Aevum testnet

**Files:**
- Create: `packages/contracts/script/Deploy.s.sol`, `docs/deployments.json`
- Create: `scripts/fund-deployer.ts` (or shell)

**Interfaces:**
- Produces: deployed addresses for `VawchVault`, `VawchCloseRegistry`, `VawchVendorRegistry`; deploy block; tx hashes.

- [ ] **Step 1: Create a fresh deployer wallet**

```bash
mkdir -p ~/.config/vawch && chmod 700 ~/.config/vawch
cast wallet new --json > ~/.config/vawch/deployer.json
chmod 600 ~/.config/vawch/deployer.json
```

- [ ] **Step 2: Fund it from the Aevum faucet**

Try the web faucet at `https://faucet.qday.info/en`; if it requires a browser/Discord, document the blocker and use the Discord `/faucet` path. Need tQDAY + tUSD8.

- [ ] **Step 3: Deploy**

Run: `forge script script/Deploy.s.sol --rpc-url https://rpc-test.qday.info --private-key <key> --legacy --broadcast`
Expected: three contract addresses.

- [ ] **Step 4: Verify on-chain state**

`cast code <address> --rpc-url ...` returns non-empty; read `token()` on vault; write addresses + deploy block + tx hashes to `docs/deployments.json`.

- [ ] **Step 5: Commit**

```bash
git add packages/contracts/script docs/deployments.json
git commit -m "feat(contracts): deploy to Aevum testnet"
```

---

### Task 7: Invoice ingestion, storage, extraction, receipt

**Files:**
- Create: `apps/api/src/routes/invoices.ts`, `services/storage.ts`, `services/extraction.ts`, `services/receipts.ts`
- Test: `apps/api/test/extraction.test.ts`, `invoices.test.ts`

**Interfaces:**
- Produces:
  - `POST /invoices` multipart `file` or JSON `{ text }` → `{ invoiceId, status, extraction? }`
  - `GET /invoices/:id`
  - `POST /invoices/:id/extract`
  - `extractInvoice(input: { text?: string; pdf?: Buffer; filename: string }): Promise<InvoiceExtraction>`
  - `buildExtractionReceipt(...)`: document hash, model, prompt version, raw response hash, fields, confidence.

- [ ] **Step 1: Write failing extraction tests**

Cases: text invoice with vendor/amount/date; CSV invoice; malformed totals rejected; prompt-injection line does not change payout address; deterministic fallback works without an API key.

- [ ] **Step 2: Run tests to verify they fail**

Run: `pnpm --filter @vawch/api test extraction`
Expected: FAIL.

- [ ] **Step 3: Implement storage + extraction**

Use `pdf-parse` or `unpdf` for text PDFs; `@ai-sdk/openai` `generateObject` with `InvoiceExtractionSchema`; deterministic regex/CSV fallback. Never let document text call tools. Store the document under `var/uploads/<workspaceId>/<sha256>.<ext>`.

- [ ] **Step 4: Implement routes**

Multipart upload, JSON paste, SHA-256, DB row, receipt row, status `needs_review` or `ready`.

- [ ] **Step 5: Run tests to verify they pass**

Run: `pnpm --filter @vawch/api test extraction invoices`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add apps/api
git commit -m "feat(api): invoice ingestion and extraction receipts"
```

---

### Task 8: Vendor verification, duplicates, policy

**Files:**
- Create: `services/vendors.ts`, `services/duplicates.ts`, `services/policy.ts`, `routes/vendors.ts`
- Test: `apps/api/test/policy.test.ts`, `duplicates.test.ts`

**Interfaces:**
- Produces:
  - `evaluatePolicy(input: PolicyInput): Promise<PolicyDecision>`
  - `checkDuplicate(workspaceId, invoice): Promise<DuplicateResult>`
  - `isVendorPayable(workspaceId, vendorId): Promise<{ payable: boolean; reason?: string }>`
  - `GET /vendors`, `POST /vendors`, `POST /vendors/:id/address-change`, `POST /vendors/:id/activate-address`

- [ ] **Step 1: Write failing tests**

Cases: verified vendor + clean invoice → `allow`, autopilot eligible; duplicate document hash → `block`; invoice number duplicate → `block`; address change <48h → `block`; amount over cap → `review`; unverified vendor → `block`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `pnpm --filter @vawch/api test policy duplicates`
Expected: FAIL.

- [ ] **Step 3: Implement**

Deterministic rules in the order from the spec. Return a policy version hash `sha256(canonical policy JSON)`. Duplicate detection uses document hash + invoice number + fuzzy vendor/amount/date.

- [ ] **Step 4: Run tests to verify they pass**

Run: `pnpm --filter @vawch/api test policy duplicates`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/api
git commit -m "feat(api): vendor checks, duplicates, policy engine"
```

---

### Task 9: Payment intents, approvals, execution

**Files:**
- Create: `services/intents.ts`, `services/payments.ts`, `routes/payments.ts`, `routes/approvals.ts`
- Test: `apps/api/test/intents.test.ts`, `payments.test.ts`

**Interfaces:**
- Produces:
  - `POST /payment-intents` `{ invoiceId }` → intent with EIP-712 typed data.
  - `POST /payment-intents/:id/approve` `{ approver, signature }`.
  - `POST /payment-intents/:id/execute` → tx hash.
  - `buildIntent(invoice, policy, nonce): PaymentIntentPayload`
  - `submitPayment(intent, signatures): Promise<{ txHash }>`

- [ ] **Step 1: Write failing tests**

Cases: clean invoice → intent with correct amount/decimals; duplicate intent rejected; 2-of-2 approval required; same approver twice rejected; non-approver rejected; execute calls vault with correct args; failed tx marks intent failed and invoice not paid.

- [ ] **Step 2: Run tests to verify they fail**

Run: `pnpm --filter @vawch/api test intents payments`
Expected: FAIL.

- [ ] **Step 3: Implement intent builder + approval storage**

Use viem `signTypedData` in tests; store signatures as JSON; verify signer addresses off-chain before submission. Use `intentHash = keccak256(abi.encode(...))`.

- [ ] **Step 4: Implement execution**

Use viem wallet client with `RELAYER_PRIVATE_KEY`; `type: "legacy"`; wait for receipt; map custom errors to human messages; store `Payment` + `PaymentEvent`.

- [ ] **Step 5: Run tests to verify they pass**

Run: `pnpm --filter @vawch/api test intents payments`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add apps/api
git commit -m "feat(api): payment intents, approvals, execution"
```

---

### Task 10: Chain indexer and reconciliation

**Files:**
- Create: `services/indexer.ts`, `services/reconciliation.ts`, `routes/reconciliation.ts`
- Test: `apps/api/test/indexer.test.ts`, `reconciliation.test.ts`

**Interfaces:**
- Produces:
  - `indexPayments(fromBlock, toBlock)` — chunked `eth_getLogs` in 1,000-block windows.
  - `reconcilePayment(paymentId)` → `matched | amount_mismatch | unmatched_payment | duplicate_payment | vendor_mismatch`.
  - `POST /reconcile` → runs for a period.
  - `GET /reconciliations`.

- [ ] **Step 1: Write failing tests**

Cases: event matches intent/invoice → matched; amount short → amount_mismatch; unknown intent → unmatched_payment; duplicate tx → duplicate_payment; RPC error retries and surfaces `PAYMENT_FAILED`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `pnpm --filter @vawch/api test indexer reconciliation`
Expected: FAIL.

- [ ] **Step 3: Implement indexer**

Poll from deploy block; 1,000-block chunks; store `PaymentEvent`; handle `eth_getLogs` range errors; retry with backoff; no WebSocket.

- [ ] **Step 4: Implement reconciliation + ledger entries**

Match by `intentHash`; create `LedgerEntry`; produce plain-language reasons.

- [ ] **Step 5: Run tests to verify they pass**

Run: `pnpm --filter @vawch/api test indexer reconciliation`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add apps/api
git commit -m "feat(api): chain indexer and reconciliation"
```

---

### Task 11: Proof of Close

**Files:**
- Create: `services/proof.ts`, `routes/close.ts`
- Test: `apps/api/test/proof.test.ts`

**Interfaces:**
- Produces:
  - `buildClose(workspaceId, periodId)` → Merkle root + leaves + proofs.
  - `anchorClose(periodId)` → tx hash.
  - `GET /proof/:recordId` → leaf + proof + root + anchor tx.
  - `GET /verify/:recordId` → `{ valid, root, anchorTx }`.
  - Leaf types: invoice, extraction, vendor, approval, intent, tx, ledger, agent.

- [ ] **Step 1: Write failing tests**

Cases: valid proof verifies; tampered invoice field fails; missing leaf fails; anchor tx stored; root matches on-chain.

- [ ] **Step 2: Run tests to verify they fail**

Run: `pnpm --filter @vawch/api test proof`
Expected: FAIL.

- [ ] **Step 3: Implement canonical JSON + SHA-256 + sorted-pair Merkle**

Use `viem` `keccak256`/`toHex` or Node `crypto` SHA-256; document the choice in `docs/reconciliation.md`. Anchor via `VawchCloseRegistry`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `pnpm --filter @vawch/api test proof`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/api
git commit -m "feat(api): Proof of Close with Merkle anchor"
```

---

### Task 12: Agent orchestrator, tools, SSE, chat

**Files:**
- Create: `agents/orchestrator.ts`, `roster.ts`, `tools.ts`, `events.ts`, `prompts.ts`, `routes/agent.ts`
- Test: `apps/api/test/agent.test.ts`

**Interfaces:**
- Produces:
  - `POST /agent-runs` `{ task, input }` → `{ runId }`.
  - `GET /agent-runs/:id`, `GET /agent-runs/:id/events` (SSE), `POST /agent-runs/:id/cancel`.
  - `POST /chat` `{ message }` → orchestrator run.
  - Events: `run.created`, `agent.spawned`, `step.tool_call`, `step.observation`, `run.waiting_for_approval`, `run.completed`, `run.failed`.
  - Tools: `get_invoice`, `list_invoices`, `get_vendor`, `check_vendor_address`, `check_duplicate`, `match_po`, `match_receipt`, `evaluate_policy`, `create_payment_intent`, `request_approval`, `get_payment_status`, `get_chain_events`, `reconcile_payment`, `draft_vendor_email`, `get_proof`, `prepare_close`, `anchor_close`.

- [ ] **Step 1: Write failing agent tests**

Cases: ingest task spawns Clerk → Scout → Auditor; duplicate triggers Auditor loop and block; prompt injection in document does not change tool arguments; approval pause emits `run.waiting_for_approval`; cancel stops the loop; max steps enforced.

- [ ] **Step 2: Run tests to verify they fail**

Run: `pnpm --filter @vawch/api test agent`
Expected: FAIL.

- [ ] **Step 3: Implement the orchestrator**

Use AI SDK `generateText` with `tools` and `stopWhen: stepCountIs(12)` per agent, or a deterministic tool sequence with LLM explanation. Each agent has a narrow system prompt and a tool subset. Persist every step and emit SSE. No `execute_payment` tool.

- [ ] **Step 4: Implement SSE + chat**

`GET /agent-runs/:id/events` writes `text/event-stream`, replays persisted events, then subscribes to in-memory emitter; heartbeat every 15s.

- [ ] **Step 5: Run tests to verify they pass**

Run: `pnpm --filter @vawch/api test agent`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add apps/api
git commit -m "feat(api): agent orchestrator, tools, SSE"
```

---

### Task 13: Autopilot, jobs, retries, idempotency, failure paths

**Files:**
- Create: `services/jobs.ts`, `apps/api/src/worker.ts`
- Modify: `services/policy.ts`, `services/payments.ts`
- Test: `apps/api/test/autopilot.test.ts`, `jobs.test.ts`

**Interfaces:**
- Produces:
  - `enqueue(job)` / `runWorker()` with Postgres `jobs` table.
  - `executeAutopilot(intent)` if policy eligible; otherwise create approval request.
  - Idempotency key enforcement on `POST /payment-intents` and `POST /execute`.
  - Retry with exponential backoff; max attempts; dead-letter status.

- [ ] **Step 1: Write failing tests**

Cases: clean low-value invoice auto-pays; unverified vendor does not; duplicate does not; over-cap does not; same idempotency key returns same intent; transient RPC error retries then succeeds; permanent error marks failed.

- [ ] **Step 2: Run tests to verify they fail**

Run: `pnpm --filter @vawch/api test autopilot jobs`
Expected: FAIL.

- [ ] **Step 3: Implement autopilot + jobs**

Autopilot uses the agent key and `executeAutopilot`; human path uses 4-eyes. Jobs table with `status`, `attempts`, `runAt`, `lastError`. Worker loop polls every 2s.

- [ ] **Step 4: Run tests to verify they pass**

Run: `pnpm --filter @vawch/api test autopilot jobs`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/api
git commit -m "feat(api): autopilot, jobs, retries, idempotency"
```

---

### Task 14: API docs, backend demo, completion report

**Files:**
- Create: `docs/architecture.md`, `docs/security.md`, `docs/reconciliation.md`, `docs/demo-backend.md`, `README.md`
- Create: `apps/api/src/openapi.ts` or `docs/openapi.yaml`
- Create: `scripts/demo-backend.sh`

- [ ] **Step 1: Write OpenAPI + docs**

Document every endpoint, env var, contract address, error code, and the backend demo flow.

- [ ] **Step 2: Write the backend demo script**

Real invoice upload → extraction → policy → approval/autopilot → payment → indexer → reconciliation → Proof of Close. Print tx hashes and explorer links.

- [ ] **Step 3: Run the full backend verification**

Run: `pnpm lint && pnpm typecheck && pnpm test && (cd packages/contracts && forge test)`
Expected: all pass.

- [ ] **Step 4: Deploy API to the VPS**

PM2 `vawch-api` on port 8801; Cloudflare Tunnel `vawch` with `api.vawch.endyos.xyz`; verify `GET /health` and one real invoice flow.

- [ ] **Step 5: Write the completion report**

Include endpoints, test results, contract addresses, tx hashes, demo script, blockers, and the frontend handoff.

- [ ] **Step 6: Commit and push**

```bash
git add .
git commit -m "docs: backend demo, API docs, completion report"
git push
```

---

## Self-Review

- **Spec coverage:** all backend spec sections map to tasks 1–14. The frontend is explicitly out of scope.
- **Type consistency:** `PaymentIntent` fields match between contract, shared types, and API. `PolicyDecision` is shared between policy engine and agent tools.
- **Review focus:** each of the six failure modes has a test in Tasks 7, 8, 9, 11, and 13.
- **Proportion:** tasks are module-sized; test assertions are named, not transcribed. The plan is intentionally shorter than the implementation.
