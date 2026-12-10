import type {
  AgentRun,
  ApiErrorBody,
  ApprovalPolicy,
  CloseLeaf,
  ClosePeriod,
  Invoice,
  PaymentIntent,
  ProofLeaf,
  Reconciliation,
  Vendor,
  VerifyResult,
  Workspace,
  RegistryAgent,
  InvoiceExplanation,
} from "./types";
import { getSession } from "./session";

const API_URL = process.env.VAWCH_API_URL?.replace(/\/$/, "") ?? "https://vawch-api.endyos.xyz";

const API_KEY = process.env.VAWCH_API_KEY ?? "demo-key";

export class ApiError extends Error {
  code: string;
  status: number;
  requestId: string | null;

  constructor(message: string, code: string, status: number, requestId: string | null) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
    this.requestId = requestId;
  }
}

export async function authToken(): Promise<string> {
  const session = await getSession();
  if (session?.mode === "wallet" && session.workspaceToken) {
    return session.workspaceToken;
  }
  return API_KEY;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = await authToken();
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ApiErrorBody | null;
    throw new ApiError(
      body?.error?.message ?? "The API could not complete that request.",
      body?.error?.code ?? "UNKNOWN",
      response.status,
      body?.error?.requestId ?? null,
    );
  }

  return (await response.json()) as T;
}

export const api = {
  me: () => request<{ workspace: Workspace }>("/me"),
  policy: () => request<{ policy: ApprovalPolicy | null }>("/policy"),

  invoices: () => request<{ invoices: Invoice[] }>("/invoices"),
  invoice: (id: string) => request<{ invoice: Invoice }>(`/invoices/${id}`),
  invoiceExplain: (id: string) => request<InvoiceExplanation>(`/invoices/${id}/explain`),

  intents: () => request<{ intents: PaymentIntent[] }>("/payment-intents"),
  intentFull: (id: string) => request<{ intent: PaymentIntent }>(`/payment-intents/${id}/full`),

  runs: () => request<{ runs: AgentRun[] }>("/agent-runs"),
  run: (id: string) => request<{ run: AgentRun }>(`/agent-runs/${id}`),

  reconciliations: () => request<{ reconciliations: Reconciliation[] }>("/reconciliations"),

  vendors: () => request<{ vendors: Vendor[] }>("/vendors"),

  registryAgent: (id: string) => request<RegistryAgent>(`/registry/agents/${id}`),

  closeLatest: () => request<{ close: ClosePeriod | null; leaves: CloseLeaf[] }>("/close/latest"),
  proof: (recordId: string) => request<{ leaf: ProofLeaf }>(`/proof/${recordId}`),
  verify: (recordId: string) => request<VerifyResult>(`/verify/${recordId}`),
};

export { API_URL, API_KEY };
