# Mainnet Readiness Checklist

The hackathon is testnet-only. Before mainnet (QDay targets Q1 2027):

## Contracts

- [ ] Independent audit of `VawchVault`, `VawchCloseRegistry`, `VawchVendorRegistry`.
- [ ] Replace the single owner with a multisig (Safe or equivalent).
- [ ] Add a timelock for policy changes and anchorer changes.
- [ ] Add per-agent session expiry on-chain (current agent key has allowlist + caps; expiry is per intent).
- [ ] Formal invariant tests for caps, replay, 4-eyes, and Merkle verification.
- [ ] Gas and throughput benchmark on mainnet parameters.

## Payments

- [ ] Real USD8 address and decimals confirmed at mainnet launch.
- [ ] Treasury funding and withdrawal policy.
- [ ] Fiat on/off-ramp and accounting treatment.
- [ ] Sanctions/AML screening for vendors and payees.
- [ ] Refund/dispute policy for stablecoin payments.

## Operations

- [ ] Key management in KMS/HSM, not files.
- [ ] Monitoring, alerting, and on-call runbook.
- [ ] Database backups and point-in-time recovery.
- [ ] Rate limits and abuse controls at the edge.
- [ ] Incident response and pause drill.
- [ ] Data retention and privacy policy.

## Product

- [ ] Auth.js/passkey login, workspace roles, and SSO for finance teams.
- [ ] Xero/QuickBooks OAuth app and tenant authorization.
- [ ] Live inbound email with a dedicated domain and abuse filtering.
- [ ] Mobile approval UX with passkeys.
- [ ] Design-partner pilots and a pricing/distribution plan.

## Legal

- [ ] Terms, privacy policy, and risk disclosure.
- [ ] Stablecoin/AML counsel in target jurisdictions.
- [ ] Entity and treasury structure.
