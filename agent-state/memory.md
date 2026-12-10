# Memory

## Network

- QDay Aevum testnet, chain 44005.
- RPC `https://rpc-test.qday.info`.
- Explorer `https://explorer-test.qday.info`.
- tUSD8 `0x456569838f1d43009A91ebA4263147Afd7233483`, 6 decimals.
- Shanghai EVM. No Cancun opcodes. `eth_getLogs` capped at 1,000 blocks. Legacy transactions.

## Contracts

- Vault `0xCE3E9A05aD5344a961198e9878E2EfBaD17ec4AC`.
- Close registry `0x6e7B14707804f5EACf25050ED9beF5feE171c222`.
- Vendor registry `0xBd6b4784541efe8c4fd7149D271b8a15aD426fBF`.
- Deploy block `5307201`.
- Approvers `0xcAa520DD2485A124DE4BC6204EB0Ba6fc559b3fE` and `0x1Ea0a7Ede88249c6A26cDa94cB62C20e68BE27c6`.
- Agent `0x3A54aD56984EBF8240d00D9AB72D8F2ae78E407B`.
- Relayer `0x9Dc2405EEeeF9C0d7dF44C44171F7F5571bAB7e5`.

## Operations

- API `https://vawch-api.endyos.xyz`.
- API processes run under PM2: `vawch-api`, `vawch-worker`, `vawch-tunnel`.
- Neon project `vawch` (`quiet-salad-42610666`), database `vawch`.
- Resend domain `vawch.endyos.xyz`, inbound `ap@vawch.endyos.xyz`.
- Secrets in `~/.config/vawch/`, never in the repo.
- The API hostname is `vawch-api.endyos.xyz`. `api.vawch.endyos.xyz` lacks a Universal SSL certificate.

## Conventions

- No em dashes.
- No fake data or fake transactions.
- Commit and push after meaningful checkpoints.
- Update `agent-state/` at checkpoints.
- Skills canonical store is `~/.agents/skills`. The portable repo is `~/.cache/endy-skillset`.
- `make-stickers` has one fixed hand-painted SVG style. Do not change the generator.
- Local API tests need `DATABASE_URL`: `set -a; . ~/.config/vawch/neon.env; set +a`.
- Brand mark: cream paper face on vault blue, ink eyes, clay wax seal lower right. Keep it upright. Wordmark is Georama 600, normal width, not the condensed default.
- Brand assets live in `brand/` and are copied into `apps/web/public/brand/` plus `app/icon.svg` and `app/apple-icon.png`.
- Lenis intercepts inner-pane wheel events. Any nested scroll area needs `data-lenis-prevent`.
- Inner scroll panes also need `min-height: 0` on their grid/flex parents.
