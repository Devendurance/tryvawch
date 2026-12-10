import { NextResponse } from "next/server";
import { api } from "@/lib/api";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session?.name) {
    const start = new URL("/start", request.url);
    start.searchParams.set("next", "/demo/invoice");
    return NextResponse.redirect(start);
  }

  try {
    const { intents } = await api.intents();
    const pending = intents.find((intent) =>
      ["PENDING_APPROVAL", "APPROVED", "STAGED"].includes(intent.status),
    );
    if (pending?.invoiceId) {
      return NextResponse.redirect(new URL(`/invoices/${pending.invoiceId}`, request.url));
    }
    const { invoices } = await api.invoices();
    const demoInvoice = invoices.find((invoice) => invoice.invoiceNumber.startsWith("INV-DEMO"));
    if (demoInvoice) {
      return NextResponse.redirect(new URL(`/invoices/${demoInvoice.id}`, request.url));
    }
  } catch {
    // Fall through to the desk.
  }
  return NextResponse.redirect(new URL("/desk", request.url));
}
