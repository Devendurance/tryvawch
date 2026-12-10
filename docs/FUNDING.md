# Funding the judge demo

The judge demo pays real tUSD8 on QDay Aevum testnet. Each approval spends the invoice amount from the demo vault to the vendor payee. The demo treasury then returns the same amount to the vault, so the next judge can run the same flow.

## Addresses

Network: QDay Aevum testnet, chain ID `44005`. Do not send mainnet assets.

| Purpose               | Address                                                                 |
| --------------------- | ----------------------------------------------------------------------- |
| tUSD8 for payments    | `0xCE3E9A05aD5344a961198e9878E2EfBaD17ec4AC` (vault)                    |
| tQDAY for payment gas | `0x9Dc2405EEeeF9C0d7dF44C44171F7F5571bAB7e5` (relayer)                  |
| tQDAY for admin gas   | `0x63Ba2757bBe1849C7042912A2b1A038E5C064F32` (deployer and vault owner) |
| Demo treasury         | `0x6BB5097b8d39933F3Bb9871b8E04f831b33298d2` (receives and returns)     |

Token: tUSD8 `0x456569838f1d43009A91ebA4263147Afd7233483`.

Send tUSD8 to the vault. Send tQDAY to the relayer, deployer, or treasury. Do not send tQDAY to the vault, because the vault has no native-token withdrawal path.

## Balances at the last check

| Address  | tUSD8 | tQDAY |
| -------- | ----- | ----- |
| Vault    | 2.00  | 0     |
| Treasury | 0.00  | 0.05  |
| Relayer  | 0.00  | 0.099 |
| Deployer | 0.00  | 0.395 |

The demo cycle is between 1.00 and 2.00 tUSD8. The vault covers the first cycle. After the payment settles, the treasury returns the same amount to the vault and the approval page offers **Run the demo again**. Each cycle leaves the vault funded for the next one.

If the treasury transfer fails because it runs out of tQDAY, send a little tQDAY to the treasury. It needs gas, not tUSD8.

## Can tQDAY be swapped to tUSD8?

There is no official tUSD8 swap on Aevum testnet that I can find. The official QDay Swap is on the QDay mainnet portal. The Aevum token list is tQDAY, WABEL, WQDAY, and tUSD8, with no listed DEX.

The official testnet faucet is `https://faucet.qday.info/en`. It is the supported source for testnet tokens. The on-chain faucet contract at `0xE5074CBbd046AFb491EB8692abD6cF7ECCC6dEE5` was paused when checked on 10 December 2026, so the web faucet is the only official path to try.

Sending existing tUSD8 to the vault is the reliable way to add buffer.

## How the recycling works

The demo vendor is Northwind Hosting. Its payout address is the demo treasury. When a demo payment settles, the API enqueues a `DEMO_RECYCLE` job. The worker transfers the paid amount from the treasury back to the vault and writes an audit event. The approval page then shows **Run the demo again**, which stages a new invoice and intent for the next judge.

This is demo-only plumbing. It is not part of the production money model.

## The production money model

In production, the customer funds their own vault or treasury with their own stablecoins. Vawch is the policy, approval, reconciliation and proof layer around that money. Vawch does not earn from float, custody, or the customer's balance.

Revenue comes from the software:

- A workspace subscription, priced per month or per seat.
- A per-payment fee in basis points for teams that prefer usage pricing.
- Paid modules: ERP sync, audit exports, vendor onboarding, multi-entity controls, and close automation.

The demo treasury is a testnet faucet for judges, not a business model. The product is valuable because it prevents bad payments, shortens the close, and gives auditors a verifiable trail, not because Vawch holds the cash.
