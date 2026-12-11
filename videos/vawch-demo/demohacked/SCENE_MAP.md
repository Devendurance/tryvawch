# Playwright Capture Scene Map (`SCENE_MAP.md`)

Target viewport: `1920x1080` at `30 fps` (dark theme default on `https://tryvawch.vercel.app`, 100% zoom, clean session).

| Take | Route & Actions | Observable State Gate (Wait Before Cut) | Target Duration |
|---|---|---|---|
| `T1_desk_entry` | Open `/demo` -> `/start`, fill `"Ada"`, click `Open the demo` -> land on `/desk`, scroll smoothly past stat row, inbox table, Proof of Close card, and 8-agent crew. | Heading `Good morning/afternoon/evening, Ada` visible; Proof card `35` leaves visible. | `12s` |
| `T2_invoice_why` | From `/desk`, click `INV-BATCH-CLEAN-1` (or `/demo/invoice`), pause on **Why** card, scroll smoothly through Document, Extraction receipt (`model`, `documentHash`, `confidence`), Policy checks, and EIP-712 Payment route. | Heading `INV-BATCH-CLEAN-1` + `Why` card summary + `Extraction receipt` visible. | `16s` |
| `T3_workspace_batch` | Open `/workspace`, click `Review the inbox` quick prompt in Ask Vawch -> wait for tool badge (`Tool: review inbox`) + Batch Plan card (`1 staged, 5 held`) in Mission Control -> select `INV-EMAIL-002` and click `Run the crew` to show Chaser `Loop 1` -> select `INV-DEMO-CYCLE-MXHOLDH7` and click `Run the crew` until `The graph is paused.` + `Review and approve`. | Batch plan card visible; Chaser `Loop 1` visible; `Human approval` lock + `Review and approve` link visible. | `22s` |
| `T4_approve_tx` | Click `Review and approve` -> `/approvals/...`, inspect amount (`1.25 tUSD8` or `1.10 tUSD8`), 2-of-2 route, policy hash, click `Approve payment` -> wait for `2 of 2` + `Payment complete` + tx hash + `Open on explorer` -> wait for `Run the demo again` recycle notice. | `Payment complete` badge + tx hash `0x...` + `Run the demo again` visible. | `22s` |
| `T5_close_tamper` | Open `/close`, click `Verify record` -> wait for `Local recompute` match -> click `Tamper test` -> wait for `Tampered root` mismatch (`fails closed`) -> restore. | `Local recompute` match visible; `Tampered root` mismatch visible. | `18s` |
| `T6_registry_wallet` | Open `/registry`, show Vawch ERC-8004 Agent `#1878` live chain readout (`ownerOf`, `getAgentWallet`, `tokenURI`), briefly open `/judge` or `/wallet` to show isolated wallet option. | Agent `#1878` owner `0x63Ba...` and `/agent.json` URI visible. | `10s` |

*Note:* If `INV-BATCH-CLEAN-1` or `INV-DEMO-CYCLE-MXHOLDH7` executes during `T4_approve_tx`, we run `T3` and `T4` cleanly in order (and thanks to Vawch's automatic treasury recycle + `Run the demo again`, the demo workspace resets cleanly right after recording!).
