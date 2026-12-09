# Backend Demo Runbook

## Base URL

- Local: `http://127.0.0.1:8801`
- Public: `https://vawch-api.endyos.xyz`
- Auth: `Authorization: Bearer demo-key`

## 1. Health and workspace

```bash
curl -s https://vawch-api.endyos.xyz/health | jq
curl -s -H 'Authorization: Bearer demo-key' https://vawch-api.endyos.xyz/me | jq
```

## 2. Upload an invoice

```bash
curl -s -X POST https://vawch-api.endyos.xyz/invoices \
  -H 'Authorization: Bearer demo-key' \
  -H 'content-type: application/json' \
  -d '{
    "text": "From: Acme Cloud\nInvoice #: INV-DEMO-1\nIssue Date: 2026-12-01\nDue Date: 2026-12-15\nPayout address: 0x1111111111111111111111111111111111111111\nTotal: 1.00\nTax: 0\n",
    "filename": "inv-demo-1.txt"
  }' | jq
```

The response includes the invoice, the extraction source (`llm` or `fallback`), and the confidence.

## 3. Explain an exception

```bash
curl -s -X POST https://vawch-api.endyos.xyz/agent-runs \
  -H 'Authorization: Bearer demo-key' \
  -H 'content-type: application/json' \
  -d '{"task":"explain_invoice","invoiceId":"<invoiceId>"}' | jq
```

Then read the run:

```bash
curl -s -H 'Authorization: Bearer demo-key' \
  https://vawch-api.endyos.xyz/agent-runs/<runId> | jq
```

## 4. Stage a payment

```bash
curl -s -X POST https://vawch-api.endyos.xyz/payment-intents \
  -H 'Authorization: Bearer demo-key' \
  -H 'content-type: application/json' \
  -d '{"invoiceId":"<invoiceId>"}' | jq
```

- `executionMode: AUTOPILOT` → a job is queued and the worker executes.
- `status: PENDING_APPROVAL` → collect approver signatures.

## 5. Approve (manual path)

The typed data is in `intent.typedData`. An approver signs it with `signTypedData`, then:

```bash
curl -s -X POST https://vawch-api.endyos.xyz/payment-intents/<intentId>/approve \
  -H 'Authorization: Bearer demo-key' \
  -H 'content-type: application/json' \
  -d '{"approver":"0x...","signature":"0x..."}' | jq
```

Repeat until the required approval count is met.

## 6. Execute

```bash
curl -s -X POST https://vawch-api.endyos.xyz/payment-intents/<intentId>/execute \
  -H 'Authorization: Bearer demo-key' | jq
```

The response includes `txHash` and an explorer URL.

## 7. Index and reconcile

```bash
curl -s -X POST https://vawch-api.endyos.xyz/index \
  -H 'Authorization: Bearer demo-key' \
  -H 'content-type: application/json' \
  -d '{"fromBlock":"<deployBlock>"}' | jq

curl -s -X POST https://vawch-api.endyos.xyz/reconcile \
  -H 'Authorization: Bearer demo-key' | jq
```

## 8. Close and verify

```bash
curl -s -X POST https://vawch-api.endyos.xyz/close \
  -H 'Authorization: Bearer demo-key' \
  -H 'content-type: application/json' \
  -d '{"periodId":"2026-12"}' | jq

curl -s -H 'Authorization: Bearer demo-key' \
  https://vawch-api.endyos.xyz/verify/<invoiceId> | jq
```

Tamper test: change the invoice total, call verify again, expect `valid: false`.

## 9. Agent Mission Control

```bash
curl -N -H 'Authorization: Bearer demo-key' \
  https://vawch-api.endyos.xyz/agent-runs/<runId>/events
```

Each line is a real event: `agent.spawned`, `step.completed`, `run.waiting_for_approval`, `run.completed`.

## 10. Chat

```bash
curl -s -X POST https://vawch-api.endyos.xyz/chat \
  -H 'Authorization: Bearer demo-key' \
  -H 'content-type: application/json' \
  -d '{"message":"list invoices"}' | jq
```
