"use client";

import { useEffect, useMemo, useState } from "react";
import type { DailyEntry } from "@/lib/types";
import { ACTIVITY_TARGETS, HABIT_KEYS, HABIT_LABELS, dailyScore, scoreClasses, habitsCompleted, activityTargetsHit } from "@/lib/scoring";
import { Card } from "./Card";
import { HabitCheck } from "./HabitCheck";
import { NumberStepper } from "./NumberStepper";
import { ScoreRing } from "./ScoreRing";
import { formatPretty } from "@/lib/dates";

export function TodayForm({ initial }: { initial: DailyEntry }) {
  const [entry, setEntry] = useState<DailyEntry>(initial);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);

  const score = useMemo(() => dailyScore(entry), [entry]);
  const cls = scoreClasses(score);
  const hCount = habitsCompleted(entry);
  const aCount = activityTargetsHit(entry);

  useEffect(() => {
    if (!entry.created_at && !entry.updated_at) return; // skip first render flash
  }, [entry]);

  function set<K extends keyof DailyEntry>(key: K, val: DailyEntry[K]) {
    setEntry((e) => ({ ...e, [key]: val }));
  }

  async function save() {
    setSaving(true);
    try {
      const res = await fetch("/api/entries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(entry),
      });
      const saved = await res.json();
      setEntry(saved);
      setSavedAt(new Date().toLocaleTimeString());
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="font-display text-[10px] font-bold uppercase tracking-widest text-zinc-500">
              {formatPretty(entry.date)}
            </div>
            <h1 className="mt-1 font-display text-2xl font-black uppercase tracking-tight">
              Today&apos;s Score
            </h1>
            <div className="mt-2 flex items-center gap-3">
              <span className="font-display text-xs uppercase tracking-widest text-zinc-400">
                Habits <span className="text-bone">{hCount}/5</span>
              </span>
              <span className="font-display text-xs uppercase tracking-widest text-zinc-400">
                Targets <span className="text-bone">{aCount}/4</span>
              </span>
            </div>
          </div>
          <ScoreRing pct={score} size={104} label="today" />
        </div>
      </Card>

      <Card title="Non-Negotiables" subtitle="5 habits. No skipping.">
        <div className="grid grid-cols-1 gap-2">
          {HABIT_KEYS.map((k) => (
            <HabitCheck
              key={k}
              label={HABIT_LABELS[k]}
              checked={Boolean(entry[k])}
              onChange={(v) => set(k, (v ? 1 : 0) as 0 | 1)}
            />
          ))}
        </div>
      </Card>

      <Card title="Business Activity" subtitle="Hit targets or feel it tomorrow.">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <NumberStepper
            label="Contacts"
            value={entry.contacts}
            onChange={(n) => set("contacts", n)}
            target={ACTIVITY_TARGETS.contacts}
          />
          <NumberStepper
            label="Appts Set"
            value={entry.appts_set}
            onChange={(n) => set("appts_set", n)}
            target={ACTIVITY_TARGETS.appts_set}
          />
          <NumberStepper
            label="Appts Held"
            value={entry.appts_held}
            onChange={(n) => set("appts_held", n)}
          />
          <NumberStepper
            label="Policies Written"
            value={entry.policies_written}
            onChange={(n) => set("policies_written", n)}
            target={ACTIVITY_TARGETS.policies_written}
          />
          <NumberStepper
            label="Premium Written"
            value={entry.premium_written}
            onChange={(n) => set("premium_written", n)}
            step={50}
            prefix="$"
          />
          <NumberStepper
            label="Recruits"
            value={entry.recruits}
            onChange={(n) => set("recruits", n)}
            target={ACTIVITY_TARGETS.recruits}
          />
          <NumberStepper
            label="Licenses Passed"
            value={entry.licenses_passed}
            onChange={(n) => set("licenses_passed", n)}
          />
        </div>
      </Card>

      <Card title="Notes" subtitle="Lesson, win, or what you ducked.">
        <textarea
          value={entry.notes ?? ""}
          onChange={(e) => set("notes", e.target.value)}
          placeholder="No excuses logged."
          className="h-24 w-full resize-none rounded-xl border border-smoke bg-ink p-3 text-sm text-bone placeholder:text-zinc-600 focus:border-blood focus:outline-none"
        />
      </Card>

      <div className="sticky bottom-20 z-40 -mx-4 border-t border-smoke bg-ink/95 px-4 py-3 backdrop-blur md:static md:mx-0 md:border-none md:bg-transparent md:p-0">
        <button
          onClick={save}
          disabled={saving}
          className={`w-full rounded-xl border px-4 py-4 font-display text-sm font-black uppercase tracking-[0.2em] transition-all ${
            saving
              ? "border-smoke bg-ash text-zinc-500"
              : `${cls.bg} ${cls.text} border-current animate-pulseRed hover:scale-[0.99]`
          }`}
        >
          {saving ? "Saving…" : `Lock in ${score}%`}
        </button>
        {savedAt && (
          <p className="mt-2 text-center font-display text-[10px] uppercase tracking-widest text-zinc-500">
            Saved {savedAt}
          </p>
        )}
      </div>
    </div>
  );
}
