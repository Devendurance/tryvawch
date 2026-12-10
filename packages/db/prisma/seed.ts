import { createHash } from "node:crypto";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function hash(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function vendorIdentity(
  legalName: string | null,
  name: string,
  taxId: string | null,
  payoutAddress: string,
): string {
  const material = `${legalName ?? name}|${taxId ?? ""}|${payoutAddress.toLowerCase()}`;
  return `0x${createHash("sha256").update(material).digest("hex")}`;
}

async function main() {
  const workspace = await prisma.workspace.upsert({
    where: { slug: "demo" },
    update: {},
    create: {
      name: "Vawch Demo",
      slug: "demo",
      apiKeyHash: hash("demo-key"),
      autopilotEnabled: true,
    },
  });

  const users = [
    { email: "controller@vawch.demo", name: "Maya Chen" },
    { email: "approver1@vawch.demo", name: "Daniel Wu" },
    { email: "approver2@vawch.demo", name: "Priya Shah" },
  ];

  for (const [index, user] of users.entries()) {
    const record = await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: user,
    });
    const role = index === 0 ? "CONTROLLER" : "APPROVER";
    await prisma.membership.upsert({
      where: { workspaceId_userId: { workspaceId: workspace.id, userId: record.id } },
      update: { role },
      create: { workspaceId: workspace.id, userId: record.id, role },
    });
  }

  const vendors = [
    {
      name: "Acme Cloud",
      legalName: "Acme Cloud Pte Ltd",
      taxId: "202312345K",
      payoutAddress: "0x1111111111111111111111111111111111111111",
      identityHash: vendorIdentity(
        "Acme Cloud Pte Ltd",
        "Acme Cloud",
        "202312345K",
        "0x1111111111111111111111111111111111111111",
      ),
      status: "VERIFIED" as const,
      verifiedAt: new Date(),
    },
    {
      name: "Northwind Hosting",
      legalName: "Northwind Hosting LLC",
      taxId: "US-88-1234567",
      payoutAddress: "0x2222222222222222222222222222222222222222",
      identityHash: vendorIdentity(
        "Northwind Hosting LLC",
        "Northwind Hosting",
        "US-88-1234567",
        "0x2222222222222222222222222222222222222222",
      ),
      status: "VERIFIED" as const,
      verifiedAt: new Date(),
    },
    {
      name: "Suspicious Supply Co",
      legalName: null,
      taxId: null,
      payoutAddress: "0x3333333333333333333333333333333333333333",
      identityHash: vendorIdentity(
        null,
        "Suspicious Supply Co",
        null,
        "0x3333333333333333333333333333333333333333",
      ),
      status: "PENDING" as const,
      verifiedAt: null,
    },
  ];

  for (const vendor of vendors) {
    await prisma.vendor.upsert({
      where: { workspaceId_name: { workspaceId: workspace.id, name: vendor.name } },
      update: { identityHash: vendor.identityHash },
      create: { workspaceId: workspace.id, ...vendor },
    });
  }

  const policyCount = await prisma.approvalPolicy.count({
    where: { workspaceId: workspace.id, active: true },
  });
  if (policyCount === 0) {
    await prisma.approvalPolicy.create({
      data: {
        workspaceId: workspace.id,
        name: "Default policy",
        perTxCap: "1000000000",
        dailyCap: "5000000000",
        monthlyBudget: "20000000000",
        autopilotCap: "100000000",
        approvalThreshold1: "100000000",
        approvalThreshold2: "500000000",
        requiredApprovals: 2,
        autopilotEnabled: true,
        versionHash: hash("default-policy-v1"),
        active: true,
      },
    });
  }

  const acme = await prisma.vendor.findUniqueOrThrow({
    where: { workspaceId_name: { workspaceId: workspace.id, name: "Acme Cloud" } },
  });
  await prisma.purchaseOrder.upsert({
    where: { workspaceId_poNumber: { workspaceId: workspace.id, poNumber: "PO-1042" } },
    update: {},
    create: {
      workspaceId: workspace.id,
      vendorId: acme.id,
      poNumber: "PO-1042",
      amount: "1200000",
      currency: "tUSD8",
      status: "OPEN",
    },
  });

  console.log(`Seeded workspace ${workspace.slug} (${workspace.id})`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
