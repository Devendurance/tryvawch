"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BrandMark } from "./BrandMark";

export function OnboardingForm({ next }: { next: string }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [timeZone, setTimeZone] = useState("UTC");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (detected) setTimeZone(detected);
    } catch {
      // Stay on UTC.
    }
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) {
      setError("Enter your name to continue.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/auth/name", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, tz: timeZone }),
      });
      const data = (await response.json()) as { error?: { message?: string } };
      if (!response.ok) {
        throw new Error(data.error?.message ?? "Could not start the session.");
      }
      router.push(next);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not start the session.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="start-page">
      <div className="start-cloud" aria-hidden="true" />
      <div className="start-shell">
        <Link href="/" className="start-brand" aria-label="Vawch home">
          <BrandMark size={44} />
          <span>Vawch</span>
        </Link>

        <div className="start-card">
          <div className="meta eyebrow">
            <span className="dot" />
            Accounts payable · QDay Aevum
          </div>
          <h1 className="start-title">Before we open the desk.</h1>
          <p className="start-lede">
            Tell us what to call you. No wallet, no seed phrase, no network switch. You can connect
            a wallet later if you want your own workspace.
          </p>

          <form onSubmit={submit} className="start-form">
            <label htmlFor="start-name" className="start-label">
              Your name
            </label>
            <input
              id="start-name"
              name="name"
              className="start-input"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ada Lovelace"
              maxLength={48}
              autoComplete="name"
              autoFocus
              enterKeyHint="go"
            />
            <button type="submit" className="btn invert start-submit" disabled={loading}>
              {loading ? "Opening the desk…" : "Open the demo"}
            </button>
            {error ? <div className="error-box">{error}</div> : null}
          </form>

          <div className="start-foot">
            <span className="start-dot" />
            Demo mode keeps the shared example invoices. A connected wallet gets its own empty
            workspace.
          </div>
        </div>

        <div className="start-note">
          <span>{timeZone.replace(/_/g, " ")}</span>
          <span className="sep" />
          <span>Testnet 44005</span>
          <span className="sep" />
          <span>No wallet needed</span>
          <span className="sep" />
          <Link href="/judge" style={{ color: "var(--clay)" }}>
            Judge guide
          </Link>
        </div>
      </div>
    </main>
  );
}
