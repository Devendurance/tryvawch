#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
export PATH="$HOME/.foundry/bin:$PATH"

PRIVATE_KEY=$(python3 - <<'PY'
import json, os
keys=json.load(open(os.path.expanduser('~/.config/vawch/keys.json')))
print(keys['deployer']['private_key'])
PY
)
export PRIVATE_KEY
export TUSD8_ADDRESS="${TUSD8_ADDRESS:-0x456569838f1d43009A91ebA4263147Afd7233483}"

cd packages/contracts
forge script script/Deploy.s.sol:Deploy \
  --rpc-url https://rpc-test.qday.info \
  --private-key "$PRIVATE_KEY" \
  --legacy \
  --broadcast

cd ../..
node scripts/record-deployment.mjs
