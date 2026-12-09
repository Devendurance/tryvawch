import type { FastifyInstance } from "fastify";
import { ZodError } from "zod";
import { ErrorCodes, VawchError, humanizeError } from "@vawch/shared";

export function registerErrorHandler(app: FastifyInstance): void {
  app.setErrorHandler((error, request, reply) => {
    if (error instanceof VawchError) {
      return reply.status(error.status).send({
        error: {
          code: error.code,
          message: error.message || humanizeError(error.code),
          details: error.details ?? null,
          requestId: request.id,
        },
      });
    }

    if (error instanceof ZodError) {
      return reply.status(400).send({
        error: {
          code: ErrorCodes.INVALID_INPUT,
          message: humanizeError(ErrorCodes.INVALID_INPUT),
          details: error.issues,
          requestId: request.id,
        },
      });
    }

    const candidate = error as { validation?: unknown; message?: string };
    if (candidate.validation) {
      return reply.status(400).send({
        error: {
          code: ErrorCodes.INVALID_INPUT,
          message: candidate.message ?? humanizeError(ErrorCodes.INVALID_INPUT),
          details: candidate.validation,
          requestId: request.id,
        },
      });
    }

    request.log.error(
      { err: error instanceof Error ? error : new Error(String(error)) },
      "Unhandled request error",
    );
    return reply.status(500).send({
      error: {
        code: ErrorCodes.INTERNAL,
        message: humanizeError(ErrorCodes.INTERNAL),
        details: null,
        requestId: request.id,
      },
    });
  });

  app.setNotFoundHandler((request, reply) => {
    reply.status(404).send({
      error: {
        code: ErrorCodes.NOT_FOUND,
        message: humanizeError(ErrorCodes.NOT_FOUND),
        details: null,
        requestId: request.id,
      },
    });
  });
}
