"use client";

import { useState } from "react";
import type { Review } from "@/lib/types";

function FieldArea({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (s: string) => void;
  placeholder: string;
}) {
  return (
    <div>
      <label className="mb-1 block font-display text-[10px] font-bold uppercase tracking-widest text-zinc-400">
        {label}
      </label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-20 w-full resize-none rounded-md border border-smoke bg-ink p-2 text-sm text-bone placeholder:text-zinc-600 focus:border-blood focus:outline-none"
      />
    </div>
  );
}

function ReviewForm({
  type,
  periodStart,
  periodEnd,
  initial,
}: {
  type: "weekly" | "monthly";
  periodStart: string;
  periodEnd: string;
  initial: Review | null;
}) {
  const [wins, setWins] = useState(initial?.wins ?? "");
  const [misses, setMisses] = useState(initial?.misses ?? "");
  const [fixes, setFixes] = useState(initial?.fixes ?? "");
  const [recommit, setRecommit] = useState(initial?.recommit ?? "");
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);

  async function save() {
    setSaving(true);
    try {
      await fetch("/api/reviews", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          type,
          period_start: periodStart,
          period_end: periodEnd,
          wins,
          misses,
          fixes,
          recommit,
        }),
      });
      setSavedAt(new Date().toLocaleTimeString());
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-3">
      <FieldArea label="Wins" value={wins} onChange={setWins} placeholder="What worked. Be specific." />
      <FieldArea label="Misses" value={misses} onChange={setMisses} placeholder="What you ducked. No softening." />
      <FieldArea label="Fix" value={fixes} onChange={setFixes} placeholder="The one thing you change next." />
      <FieldArea label="Recommit" value={recommit} onChange={setRecommit} placeholder="Lock in. Sign your name." />
      <button
        onClick={save}
        disabled={saving}
        className="w-full rounded-xl border border-blood bg-red-950/40 px-3 py-3 font-display text-xs font-black uppercase tracking-[0.2em] text-blood hover:bg-blood hover:text-bone disabled:opacity-50"
      >
        {saving ? "Saving…" : "Save Review"}
      </button>
      {savedAt && (
        <p className="text-center font-display text-[10px] uppercase tracking-widest text-zinc-500">
          Saved {savedAt}
        </p>
      )}
    </div>
  );
}

export function WeeklyReviewForm(props: {
  periodStart: string;
  periodEnd: string;
  initial: Review | null;
}) {
  return <ReviewForm type="weekly" {...props} />;
}

export function MonthlyReviewForm(props: {
  periodStart: string;
  periodEnd: string;
  initial: Review | null;
}) {
  return <ReviewForm type="monthly" {...props} />;
}
