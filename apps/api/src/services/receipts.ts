import type { InvoiceExtraction } from "@vawch/shared";

export interface ExtractionReceiptInput {
  documentHash: string;
  model: string;
  promptVersion: string;
  rawResponseHash: string;
  extraction: InvoiceExtraction;
}

export function buildExtractionReceipt(input: ExtractionReceiptInput) {
  return {
    documentHash: input.documentHash,
    model: input.model,
    promptVersion: input.promptVersion,
    rawResponseHash: input.rawResponseHash,
    fields: input.extraction,
    confidence: input.extraction.confidence,
  };
}
