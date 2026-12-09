import fs from "node:fs";

const broadcastPath = "packages/contracts/broadcast/Deploy.s.sol/44005/run-latest.json";
const run = JSON.parse(fs.readFileSync(broadcastPath, "utf8"));

const addresses = {};
for (const tx of run.transactions ?? []) {
  if (tx.contractName && tx.contractAddress) {
    addresses[tx.contractName] = tx.contractAddress;
  }
}

const firstReceipt = (run.receipts ?? [])[0];
const deployBlock = firstReceipt?.blockNumber
  ? Number.parseInt(firstReceipt.blockNumber, 16)
  : null;

const path = "docs/deployments.json";
const deployment = JSON.parse(fs.readFileSync(path, "utf8"));
deployment.vault = addresses.VawchVault ?? null;
deployment.closeRegistry = addresses.VawchCloseRegistry ?? null;
deployment.vendorRegistry = addresses.VawchVendorRegistry ?? null;
deployment.deployBlock = deployBlock;
deployment.status = "deployed";
deployment.transactions = (run.transactions ?? [])
  .filter((tx) => tx.contractName)
  .map((tx) => ({
    contract: tx.contractName,
    address: tx.contractAddress,
    txHash: tx.hash,
  }));

fs.writeFileSync(path, `${JSON.stringify(deployment, null, 2)}\n`);
console.log(JSON.stringify(deployment, null, 2));
