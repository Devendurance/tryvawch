"use client";

import { useEffect, useState } from "react";

export function RunLive({ runId, initialStatus }: { runId: string; initialStatus: string }) {
  const [status, setStatus] = useState(initialStatus);
  const [events, setEvents] = useState(0);

  useEffect(() => {
    const source = new EventSource(`/api/vawch/agent-runs/${runId}/events`);
    source.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data) as {
          type?: string;
          status?: string;
        };
        setEvents((count) => count + 1);
        if (data.status) setStatus(data.status);
        if (data.type === "run.completed" || data.type === "run.failed") {
          source.close();
        }
      } catch {
        // Ignore keepalive frames.
      }
    };
    source.onerror = () => source.close();
    return () => source.close();
  }, [runId]);

  const tone = status === "COMPLETED" ? "sage" : status === "FAILED" ? "clay" : "blue";

  return (
    <span className={`pill ${tone}`}>
      <span className="dot" />
      {status.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase())}
      {events > 0 ? ` · ${events} events` : ""}
    </span>
  );
}
