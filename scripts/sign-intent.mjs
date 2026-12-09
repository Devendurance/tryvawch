import fs from "node:fs";
import os from "node:os";
import { privateKeyToAccount } from "viem/accounts";

const [, , intentPath, label] = process.argv;
if (!intentPath || !label) {
  throw new Error("Usage: node scripts/sign-intent.mjs <intent.json> <approver1|approver2>");
}

const keys = JSON.parse(
  fs.readFileSync(`${os.homedir()}/.config/vawch/keys.json`, "utf8"),
);
if (!keys[label]) throw new Error(`Unknown approver: ${label}`);

const intent = JSON.parse(fs.readFileSync(intentPath, "utf8"));
const typedData = intent.typedData;
const account = privateKeyToAccount(keys[label].private_key);
const signature = await account.signTypedData({
  domain: typedData.domain,
  types: typedData.types,
  primaryType: typedData.primaryType,
  message: typedData.message,
});

console.log(JSON.stringify({ approver: account.address, signature }));
