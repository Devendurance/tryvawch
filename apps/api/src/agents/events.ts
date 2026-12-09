import { EventEmitter } from "node:events";
import type { AgentEvent } from "@vawch/shared";

const emitter = new EventEmitter();
emitter.setMaxListeners(200);

export type RunEvent = AgentEvent;

export function publish(event: RunEvent): void {
  emitter.emit(event.runId, event);
}

export function subscribe(runId: string, listener: (event: RunEvent) => void): () => void {
  emitter.on(runId, listener);
  return () => emitter.off(runId, listener);
}
