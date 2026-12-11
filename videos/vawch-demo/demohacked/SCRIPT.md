# Narration Script (`SCRIPT.md`)

Tone: Conversational, intelligent, direct, human. No buzzwords, no "revolutionize", no robotic pause gaps. ~145 WPM (`~360 words`, ~`2m 28s`).

---

### [0:00–0:07] Scene 1: The Studio Desk Hook
Look at this crew. Five little bots watching an accounts payable desk.
Seems quiet, right? Until a clean-looking PDF hits the inbox.

### [0:07–0:24] Scene 2: Real PAS Stakes (2015 & 2026)
Between 2013 and 2015, Google and Facebook wired over a hundred and twenty million dollars to a fake vendor. Forged invoices. Fake stamps.
And this November, a billion dollars in fake-invoice allegations hit a Jefferies-managed fund.
Different decade, exact same gap. The invoices looked spotless. Nobody could prove what was actually checked or approved.

### [0:24–0:36] Scene 3: The Fix & Eight-Agent Crew
An invoice is just a claim. Vawch makes it proof.
Meet the crew: Clerk reads the file, Scout checks vendor identity and duplicates, Auditor checks the purchase order and policy, Treasurer stages the payment, and if anything looks off, Chaser loops it right back to a person.

### [0:36–0:44] Scene 4: The Trust Boundary
Here is the rule that keeps it safe: the agents read, verify, and stage. They never hold a key. Only two human signatures inside on-chain policy can move tUSD8 from the vault.

### [0:44–0:54] Scene 5: Live Desk Entry
This is Vawch running live on QDay Aevum testnet.
First visit asks only for your name, greets you in your timezone, and drops you straight onto the desk. No wallet, no faucet, no network switch.

### [0:54–1:08] Scene 6: Invoice, Receipt & Why Card
Open any invoice and you get more than a PDF. There is the extraction receipt with document and prompt hashes, the policy checks, and the Why card, combining vendor history and policy into a plain-language call. And notice the payee comes from the verified vendor record, never from text inside the PDF.

### [1:08–1:24] Scene 7: Batch Review, Chaser & Approval Pause
In the split workspace, Ask Vawch uses a bounded tool router. Click Review the inbox and the agent builds a real batch plan: clean invoices staged, five duplicates held with reasons. Run the crew on a duplicate and it loops to the Chaser. Run it on a clean invoice above the cap and Mission Control pauses at the locked approval node.

### [1:24–1:44] Scene 8: Real 2-of-2 Execution & Repeatable Cycle
Click Review and approve. Two EIP-712 signatures land, the relayer submits to Aevum, and real tUSD8 settles on-chain from the vault. Once it confirms, the demo treasury automatically returns the funds so the next judge can click Run the demo again.

### [1:44–2:04] Scene 9: Proof of Close, Tamper Test & ERC-8004
Every settled payment reconciles straight into the period close: thirty-five leaves hashed into a Merkle root anchored on Aevum. Click Verify record and both local and on-chain checks match. Flip one bit with Tamper test and the proof fails closed immediately. Even Vawch's own agent identity, number 1878, is live on QDay's shared ERC-8004 registry.

### [2:04–2:30] Scene 10: Checkable Proof & Honest End Card
Thirty-three API tests, twenty-one Foundry tests, seven end-to-end browser checks, and a real on-chain over-cap revert you can inspect yourself.
Vawch is live on QDay Aevum testnet today. Demo auth uses a signed cookie, image OCR and full account abstraction are on the roadmap, and every contract, hash, and test is public.
An invoice is a claim. Vawch makes it proof.
