-- Add a wallet identity to a workspace. Judges use the demo workspace with no wallet.
ALTER TABLE "Workspace" ADD COLUMN "walletAddress" TEXT;

CREATE UNIQUE INDEX "Workspace_walletAddress_key" ON "Workspace"("walletAddress");
