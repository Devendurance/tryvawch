"use client";

import Link from "next/link";
import { useState } from "react";
import { SendIcon } from "./Icons";

type Reply = {
  reply?: string;
  runId?: string;
  error?: { message?: string };
};

export function ChatBox() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Reply | null>(null);

  async function send() {
    const trimmed = message.trim();
    if (!trimmed || loading) return;
    setLoading(true);
    setResult(null);
    try {
      const response = await fetch("/api/vawch/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });
      const data = (await response.json()) as Reply;
      setResult(
        response.ok
          ? data
          : { error: { message: data.error?.message ?? "The crew did not answer." } },
      );
      if (response.ok) setMessage("");
    } catch {
      setResult({ error: { message: "The crew did not answer." } });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="chat-bar">
        <SendIcon size={15} />
        <input
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              void send();
            }
          }}
          placeholder="Ask the crew what happened"
          aria-label="Ask the crew what happened"
        />
        <button
          type="button"
          className="btn primary sm"
          style={{ padding: "8px 14px" }}
          onClick={() => void send()}
          disabled={loading}
        >
          {loading ? "…" : "Send"}
        </button>
      </div>
      {result?.error ? (
        <div className="error-box" style={{ marginTop: 8 }}>
          {result.error.message}
        </div>
      ) : null}
      {result?.reply ? (
        <div
          className="panel"
          style={{ marginTop: 8, padding: "10px 14px", fontSize: 12, lineHeight: "18px" }}
        >
          {result.reply}
          {result.runId ? (
            <>
              {" "}
              <Link href={`/mission-control/${result.runId}`} style={{ color: "var(--clay)" }}>
                Open the run →
              </Link>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
