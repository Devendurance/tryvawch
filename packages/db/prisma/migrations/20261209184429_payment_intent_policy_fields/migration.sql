-- AlterTable
ALTER TABLE "PaymentIntent" ADD COLUMN     "executionMode" TEXT NOT NULL DEFAULT 'MANUAL',
ADD COLUMN     "policyDecision" JSONB,
ADD COLUMN     "requiredApprovals" INTEGER NOT NULL DEFAULT 1;
