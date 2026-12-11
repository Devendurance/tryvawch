# Truth and Access Record (`TRUTH_AND_ACCESS.md`)

All product claims and identifiers verified against live `https://tryvawch.vercel.app`, live `https://vawch-api.endyos.xyz`, and the repository on 11 Dec 2026.

## Live endpoints
- Web app: `https://tryvawch.vercel.app`
- Demo entry: `https://tryvawch.vercel.app/demo`
- In-app judge guide: `https://tryvawch.vercel.app/judge`
- API health: `https://vawch-api.endyos.xyz/health` -> `{"ok":true,"service":"vawch-api","chainId":44005}`

## Live workspace & on-chain proof
- Network: QDay Aevum testnet (`chainId: 44005`), token `tUSD8` (`0x456569838f1d43009A91ebA4263147Afd7233483`)
- Vault: `0xCE3E9A05aD5344a961198e9878E2EfBaD17ec4AC` (`3.00 tUSD8` live pool; policy hash `0x7d0edf8a...`)
- CloseRegistry: `0x6e7B14707804f5EACf25050ED9beF5feE171c222`
- VendorRegistry: `0xBd6b4784541efe8c4fd7149D271b8a15aD426fBF`
- Shared ERC-8004 IdentityRegistry: `0xF45E7f39Caba1d2055f613970575a7e7069636Be` (Vawch agent `#1878`, reg tx `0x49cd4dd2d497e977eff460ff821d5f2f3368abcf3941f92c99139996308c36d8`)
- Pending demo invoices (live):
  - `INV-BATCH-CLEAN-1` (`Northwind Hosting`, `1.10 tUSD8`, `READY`, intent `cmxi42k6j000seap2lk20yoz1`)
  - `INV-DEMO-CYCLE-MXHOLDH7` (`Northwind Hosting`, `1.25 tUSD8`, `READY`, intent `cmxholevn002ueafth4ickicm`)
  - `INV-EMAIL-002` (`Acme Cloud`, `1.00 tUSD8`, `READY`, `0.97` confidence via `ap@vawch.endyos.xyz`, duplicate of paid invoice)
- Verified on-chain txs:
  - Autopilot: `0x06bb2272d9e8f60dce143a798153b91dc9e4fe72afe7c70ffeec26f1c0cb945a`
  - 2-of-2: `0x4a0bf29b73cf1d41f3fb34040b7bce4cebd9c642076fd9a79ef93bb2f8c5ab03`
  - Demo cycle + recycle: `0xa36021a1866d52e4ebe38c5fdc34d6f2f6126b3f419c60ca23cfcecd788c0ea4` -> `0xba0dab44f424c2df0d6b454e2bf74d97eb91d0e2f553daea7439431d1ef682ac`
  - Wallet-signed 2-of-2: `0x5497a8c60bb33907a23a637a050c19e3e1e1d4247fd134b479e60776c1c7ea3d`
  - Over-cap revert: `0x1141f98b2c16088ee23c9a3dc845b7e7739f7f060a495b18e1cc34867f05b8e5`
  - Proof of Close: `35` leaves, root `0x56ef20e802bf47cd5666906cc34050ff4028aebfe481650a809f2137f2509f47`, anchor tx `0x2e4bdc165163c8efcffac5e04e89b56f3175f6393c27a79bdebe5729c3766561`
- Verified test counts: `33` API/shared tests, `21` Foundry tests, `7` Playwright E2E tests.

## Historical PAS facts (public reporting)
- `2013–2015`: Evaldas Rimasauskas defrauded Facebook and Google out of more than `$120 million` using forged invoices and fake corporate stamps posing as Quanta Computer.
- `Nov 2026`: Financial Times reported a Jefferies-managed fund (Point Bonita) tied to `$1 billion` in fake-invoice allegations surrounding First Brands receivables.

## Honest limitations (must appear cleanly, never overstated)
- QDay Aevum testnet (`44005`) only — no mainnet funds.
- Demo auth uses a signed httpOnly cookie; injected EVM wallet mode supported (`/wallet`), WalletConnect is roadmap.
- Image OCR and full ERC-4337 bundler are roadmap.
