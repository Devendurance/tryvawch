import fs from "node:fs";
import os from "node:os";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";

const path = `${os.homedir()}/.config/vawch/keys.next.json`;
const labels = ["relayer", "agent", "approver1", "approver2"];
const next = {};

for (const label of labels) {
  const privateKey = generatePrivateKey();
  const account = privateKeyToAccount(privateKey);
  next[label] = { address: account.address, private_key: privateKey };
}

fs.writeFileSync(path, `${JSON.stringify(next, null, 2)}\n`, { mode: 0o600 });
console.log(`Wrote ${path} (600).`);
for (const [label, value] of Object.entries(next)) {
  console.log(`${label}: ${value.address}`);
}
console.log(
  "\nNext: follow docs/key-rotation.md to update the vault, PM2 env, and revoke the old keys.",
);
