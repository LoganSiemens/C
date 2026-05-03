"use client";

import { useState } from "react";
import type { Settings } from "@/lib/types";
import { ProgressBar } from "./ProgressBar";
import { addDays, daysBetween, formatPretty, todayLocal } from "@/lib/dates";

const RECRUITS_GOAL = 10;
const PREMIUM_GOAL = 50000;
const LICENSES_GOAL = 5;

export function NinetyClient({
  today,
  settings,
  totalRecruits,
  totalPremium,
  totalLicenses,
  daysDisciplined,
}: {
  today: string;
  settings: Settings;
  totalRecruits: number;
  totalPremium: number;
  totalLicenses: number;
  daysDisciplined: number;
}) {
  const [target, setTarget] = useState<string>(settings.rvp_target_date ?? addDays(todayLocal(), 90));
  const [start, setStart] = useState<string>(settings.start_date ?? todayLocal());
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);

  const daysLeft = Math.max(0, daysBetween(today, target));
  const totalDays = Math.max(1, daysBetween(start, target));
  const elapsed = Math.min(totalDays, Math.max(0, daysBetween(start, today)));
  const progressPct = Math.round((elapsed / totalDays) * 100);

  async function saveSettings() {
    setSaving(true);
    try {
      await fetch("/api/settings", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ rvp_target_date: target, start_date: start }),
      });
    } finally {
      setSaving(false);
    }
  }

  function exportData() {
    setExporting(true);
    window.location.href = "/api/export";
    setTimeout(() => setExporting(false), 1500);
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-blood bg-red-950/30 p-4 text-center">
        <div className="font-display text-[10px] font-bold uppercase tracking-[0.3em] text-blood">
          Days Until RVP
        </div>
        <div className="mt-1 font-display text-6xl font-black text-bone">{daysLeft}</div>
        <div className="mt-1 font-display text-[10px] uppercase tracking-widest text-zinc-400">
          target {formatPretty(target)}
        </div>
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between">
          <span className="font-display text-[10px] font-bold uppercase tracking-widest text-zinc-400">
            Run Progress
          </span>
          <span className="font-display text-sm font-black text-bone">
            {elapsed}/{totalDays} days · {progressPct}%
          </span>
        </div>
        <ProgressBar pct={progressPct} fillClass="bar-fill-blood" height={10} />
      </div>

      <div className="space-y-3">
        <Goal label="Total Recruits" v={totalRecruits} goal={RECRUITS_GOAL} />
        <Goal label="Total Premium" v={totalPremium} goal={PREMIUM_GOAL} prefix="$" />
        <Goal label="Total Licenses" v={totalLicenses} goal={LICENSES_GOAL} />
        <Goal label="Days Disciplined (80%+)" v={daysDisciplined} goal={Math.min(totalDays, 90)} />
      </div>

      <div className="rounded-xl border border-smoke bg-ash/40 p-3">
        <div className="mb-2 font-display text-[10px] font-bold uppercase tracking-widest text-zinc-400">
          Configure
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-display text-[10px] uppercase tracking-widest text-zinc-500">
              Start Date
            </label>
            <input
              type="date"
              value={start}
              onChange={(e) => setStart(e.target.value)}
              className="w-full rounded-md border border-smoke bg-ink px-3 py-2 text-sm text-bone focus:border-blood focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-display text-[10px] uppercase tracking-widest text-zinc-500">
              RVP Target
            </label>
            <input
              type="date"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              className="w-full rounded-md border border-smoke bg-ink px-3 py-2 text-sm text-bone focus:border-blood focus:outline-none"
            />
          </div>
        </div>
        <button
          onClick={saveSettings}
          disabled={saving}
          className="mt-3 w-full rounded-md border border-blood bg-blood px-3 py-2 font-display text-[10px] font-black uppercase tracking-[0.2em] text-bone disabled:opacity-50"
        >
          {saving ? "Saving…" : "Lock Dates"}
        </button>
      </div>

      <div className="flex justify-end">
        <button
          onClick={exportData}
          disabled={exporting}
          className="rounded-md border border-smoke px-3 py-2 font-display text-[10px] font-bold uppercase tracking-widest text-zinc-300 hover:border-blood hover:text-blood"
        >
          {exporting ? "Exporting…" : "Export JSON"}
        </button>
      </div>
    </div>
  );
}

function Goal({
  label,
  v,
  goal,
  prefix,
}: {
  label: string;
  v: number;
  goal: number;
  prefix?: string;
}) {
  const pct = Math.min(100, Math.round((v / goal) * 100));
  const fill = pct >= 80 ? "bar-fill-green" : pct >= 40 ? "bar-fill-yellow" : "bar-fill-red";
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <span className="font-display text-[10px] font-bold uppercase tracking-widest text-zinc-400">
          {label}
        </span>
        <span className="font-display text-sm font-black text-bone">
          {prefix}
          {Number.isInteger(v) ? v : v.toFixed(0)} <span className="text-zinc-500">/ {prefix}{goal}</span>
        </span>
      </div>
      <ProgressBar pct={pct} fillClass={fill} height={8} />
    </div>
  );
}
