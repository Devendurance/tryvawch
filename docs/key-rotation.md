# Key Rotation Runbook

Use this after the demo, or immediately if a key is exposed.

## 1. Generate new keys

```bash
cd /home/endy/projects/qday-aevum-challenge
node scripts/rotate-keys.mjs
```

This writes `~/.config/vawch/keys.next.json` with 600 permissions and prints only addresses.

## 2. Update the vault (owner/deployer key)

```bash
export PATH="$HOME/.foundry/bin:$PATH"
KEY=$(python3 -c "import json,os;print(json.load(open(os.path.expanduser('~/.config/vawch/keys.json')))['deployer']['private_key'])")
VAULT=0xCE3E9A05aD5344a961198e9878E2EfBaD17ec4AC

# Read the new addresses from keys.next.json
NEW_APPROVER1=$(python3 -c "import json,os;print(json.load(open(os.path.expanduser('~/.config/vawch/keys.next.json')))['approver1']['address'])")
NEW_APPROVER2=$(python3 -c "import json,os;print(json.load(open(os.path.expanduser('~/.config/vawch/keys.next.json')))['approver2']['address'])")
NEW_AGENT=$(python3 -c "import json,os;print(json.load(open(os.path.expanduser('~/.config/vawch/keys.next.json')))['agent']['address'])")

cast send $VAULT "setApprover(address,bool)" $NEW_APPROVER1 true --private-key "$KEY" --rpc-url https://rpc-test.qday.info --legacy
cast send $VAULT "setApprover(address,bool)" $NEW_APPROVER2 true --private-key "$KEY" --rpc-url https://rpc-test.qday.info --legacy
cast send $VAULT "setAgent(address,bool)" $NEW_AGENT true --private-key "$KEY" --rpc-url https://rpc-test.qday.info --legacy
```

Then revoke the old approvers and agent:

```bash
OLD_APPROVER1=0xcAa520DD2485A124DE4BC6204EB0Ba6fc559b3fE
OLD_APPROVER2=0x1Ea0a7Ede88249c6A26cDa94cB62C20e68BE27c6
OLD_AGENT=0x3A54aD56984EBF8240d00D9AB72D8F2AE78E407B

cast send $VAULT "setApprover(address,bool)" $OLD_APPROVER1 false --private-key "$KEY" --rpc-url https://rpc-test.qday.info --legacy
cast send $VAULT "setApprover(address,bool)" $OLD_APPROVER2 false --private-key "$KEY" --rpc-url https://rpc-test.qday.info --legacy
cast send $VAULT "setAgent(address,bool)" $OLD_AGENT false --private-key "$KEY" --rpc-url https://rpc-test.qday.info --legacy
```

## 3. Update PM2

Replace `RELAYER_PRIVATE_KEY` and `AGENT_PRIVATE_KEY` from `keys.next.json`, then:

```bash
pm2 restart vawch-api vawch-worker --update-env
```

## 4. Rotate external credentials

- Resend API key: create a new key, update `~/.config/vawch/resend.env`, restart PM2, delete the old key.
- Resend webhook signing secret: create a new webhook, update `RESEND_WEBHOOK_SECRET`, delete the old webhook.
- Cloudflare DNS token: delete the token used for setup; create a new one only if DNS changes are needed.
- Deployer key: move to a multisig for mainnet; do not keep a hot deployer.

## 5. Verify

```bash
curl -s https://vawch-api.endyos.xyz/health
curl -s -H 'Authorization: Bearer demo-key' https://vawch-api.endyos.xyz/me
```

Then run one small autopilot payment on testnet and confirm the new agent key is the signer.
