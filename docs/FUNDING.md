# Funding the judge demo

The judge demo pays real tUSD8 on QDay Aevum testnet. Each approval spends the invoice amount from the demo vault to the vendor payee. Funding the vault is what lets more judges execute the 2-of-2.

## Addresses

Network: QDay Aevum testnet, chain ID `44005`. Do not send mainnet assets.

| Purpose               | Address                                                                 |
| --------------------- | ----------------------------------------------------------------------- |
| tUSD8 for payments    | `0xCE3E9A05aD5344a961198e9878E2EfBaD17ec4AC` (vault)                    |
| tQDAY for payment gas | `0x9Dc2405EEeeF9C0d7dF44C44171F7F5571bAB7e5` (relayer)                  |
| tQDAY for admin gas   | `0x63Ba2757bBe1849C7042912A2b1A038E5C064F32` (deployer and vault owner) |

Token: tUSD8 `0x456569838f1d43009A91ebA4263147Afd7233483`.

Send tUSD8 to the vault. Send tQDAY to the relayer or deployer. Do not send tQDAY to the vault, because the vault has no native-token withdrawal path.

## Balances at the last check

| Address  | tUSD8 | tQDAY |
| -------- | ----- | ----- |
| Vault    | 2.00  | 0     |
| Relayer  | 0.00  | 0.099 |
| Deployer | 0.00  | 0.395 |

The demo approval is 1.50 tUSD8. The current vault balance covers one approval and leaves 0.50. Every additional 1.50 tUSD8 covers one more approval.

If you send 30 tUSD8, the demo can cover 20 approvals. A smaller demo amount means more approvals per tUSD8, but the invoice and intent must be restaged.

## Can tQDAY be swapped to tUSD8?

There is no official tUSD8 swap on Aevum testnet that I can find. The official QDay Swap is on the QDay mainnet portal. The Aevum token list is tQDAY, WABEL, WQDAY, and tUSD8, with no listed DEX.

The official testnet faucet is `https://faucet.qday.info/en`. It is the supported source for testnet tokens. The on-chain faucet contract at `0xE5074CBbd046AFb491EB8692abD6cF7ECCC6dEE5` was paused when checked on 10 December 2026, so the web faucet is the only official path to try.

Sending existing tUSD8 to the vault is the reliable way to add approvals.

## Making the demo repeatable

The demo vendor payout is `0x2222222222222222222222222222222222222222`, a placeholder. Each payment leaves the vault and is not recycled.

For a public demo that many judges can run, there are two options:

1. Fund the vault with enough tUSD8 for the expected number of approvals.
2. Change the demo vendor payout to a controlled demo treasury, then return each payment to the vault after it settles. This keeps the vault funded without asking for more tokens. It needs a code change and a new vendor identity hash.

The second option is the sustainable one. Ask before changing the demo vendor identity.
