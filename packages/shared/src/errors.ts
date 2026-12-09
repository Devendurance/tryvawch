export const ErrorCodes = {
  INVALID_INPUT: "INVALID_INPUT",
  DUPLICATE_INVOICE: "DUPLICATE_INVOICE",
  VENDOR_NOT_PAYABLE: "VENDOR_NOT_PAYABLE",
  ADDRESS_COOL_OFF: "ADDRESS_COOL_OFF",
  POLICY_BLOCKED: "POLICY_BLOCKED",
  APPROVAL_REQUIRED: "APPROVAL_REQUIRED",
  PAYMENT_FAILED: "PAYMENT_FAILED",
  PROOF_INVALID: "PROOF_INVALID",
  NOT_FOUND: "NOT_FOUND",
  UNAUTHORIZED: "UNAUTHORIZED",
  CONFLICT: "CONFLICT",
  RATE_LIMITED: "RATE_LIMITED",
  INTERNAL: "INTERNAL",
} as const;

export type ErrorCode = (typeof ErrorCodes)[keyof typeof ErrorCodes];

export class VawchError extends Error {
  readonly code: ErrorCode;
  readonly status: number;
  readonly details?: unknown;

  constructor(code: ErrorCode, message: string, status = 400, details?: unknown) {
    super(message);
    this.name = "VawchError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export function isVawchError(error: unknown): error is VawchError {
  return error instanceof VawchError;
}

export function humanizeError(code: ErrorCode): string {
  switch (code) {
    case ErrorCodes.INVALID_INPUT:
      return "Some of the information is missing or invalid. Check the highlighted fields.";
    case ErrorCodes.DUPLICATE_INVOICE:
      return "This invoice has already been received or paid. Nothing was sent.";
    case ErrorCodes.VENDOR_NOT_PAYABLE:
      return "This vendor is not verified yet. Add or verify the vendor before paying.";
    case ErrorCodes.ADDRESS_COOL_OFF:
      return "The vendor's payout address changed recently. Payments are paused for 48 hours.";
    case ErrorCodes.POLICY_BLOCKED:
      return "Your payment policy blocked this payment. Review the reason and approve an exception.";
    case ErrorCodes.APPROVAL_REQUIRED:
      return "This payment needs more approvals before it can be sent.";
    case ErrorCodes.PAYMENT_FAILED:
      return "The payment could not be completed. No money left the vault.";
    case ErrorCodes.PROOF_INVALID:
      return "This record does not match the anchored close proof.";
    case ErrorCodes.NOT_FOUND:
      return "We could not find that record.";
    case ErrorCodes.UNAUTHORIZED:
      return "You are not allowed to do that in this workspace.";
    case ErrorCodes.CONFLICT:
      return "That action conflicts with the current state. Refresh and try again.";
    case ErrorCodes.RATE_LIMITED:
      return "Too many requests. Wait a moment and try again.";
    case ErrorCodes.INTERNAL:
      return "Something went wrong on our side. No payment was sent.";
  }
}
