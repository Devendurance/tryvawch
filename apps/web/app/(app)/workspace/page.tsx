import { Workspace } from "@/components/workspace/Workspace";
import { api } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function WorkspacePage({
  searchParams,
}: {
  searchParams: Promise<{ invoiceId?: string; runId?: string }>;
}) {
  const { invoiceId, runId } = await searchParams;

  let latestRunId: string | null = null;
  let invoices: Array<{
    id: string;
    invoiceNumber: string;
    vendor: string;
    status: string;
    amount: string;
  }> = [];

  try {
    const [runs, invoiceData] = await Promise.all([api.runs(), api.invoices()]);
    latestRunId = runs.runs[0]?.id ?? null;
    invoices = invoiceData.invoices.map((invoice) => ({
      id: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
      vendor: invoice.vendor?.name ?? "Unknown vendor",
      status: invoice.status,
      amount: invoice.total,
    }));
  } catch {
    // The workspace still renders with honest empty states.
  }

  return (
    <Workspace
      initialRunId={runId ?? latestRunId}
      initialInvoiceId={invoiceId}
      invoices={invoices}
    />
  );
}
