"use client";

import { useMemo, useState } from "react";
import type { Recruit, RecruitStatus } from "@/lib/types";
import { Card } from "./Card";
import { ProgressBar } from "./ProgressBar";
import { todayLocal, formatPretty } from "@/lib/dates";

const STATUSES: RecruitStatus[] = ["Active", "Stalled", "Licensed", "Quit"];

function statusBadge(s: RecruitStatus) {
  const map: Record<RecruitStatus, string> = {
    Active: "bg-green-900/40 text-green-400 border-green-700",
    Stalled: "bg-yellow-900/40 text-yellow-400 border-yellow-700",
    Licensed: "bg-blue-900/40 text-blue-400 border-blue-700",
    Quit: "bg-red-900/40 text-blood border-red-800",
  };
  return map[s];
}

function depth(r: Recruit): number {
  if (!r.warm_market_size) return 0;
  return Math.min(100, Math.round((r.warm_market_contacted / r.warm_market_size) * 100));
}

function depthFill(d: number) {
  if (d >= 80) return "bar-fill-green";
  if (d >= 40) return "bar-fill-yellow";
  return "bar-fill-red";
}

type SortKey = "depth" | "status" | "date";

export function RecruitsClient({ initial }: { initial: Recruit[] }) {
  const [recruits, setRecruits] = useState<Recruit[]>(initial);
  const [sort, setSort] = useState<SortKey>("depth");
  const [filter, setFilter] = useState<"all" | RecruitStatus>("all");
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);

  const sorted = useMemo(() => {
    let arr = [...recruits];
    if (filter !== "all") arr = arr.filter((r) => r.status === filter);
    arr.sort((a, b) => {
      if (sort === "depth") return depth(b) - depth(a);
      if (sort === "status") return a.status.localeCompare(b.status);
      return b.date_recruited.localeCompare(a.date_recruited);
    });
    return arr;
  }, [recruits, sort, filter]);

  async function refresh() {
    const r = await fetch("/api/recruits").then((r) => r.json());
    setRecruits(r);
  }

  async function addRecruit(input: {
    name: string;
    date_recruited: string;
    warm_market_size: number;
  }) {
    await fetch("/api/recruits", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    });
    await refresh();
    setAdding(false);
  }

  async function patchRecruit(id: number, patch: Partial<Recruit>) {
    await fetch(`/api/recruits/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(patch),
    });
    await refresh();
  }

  async function removeRecruit(id: number) {
    if (!confirm("Delete this recruit? No undo.")) return;
    await fetch(`/api/recruits/${id}`, { method: "DELETE" });
    await refresh();
  }

  return (
    <div className="space-y-4">
      <Card>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="rounded-md border border-smoke bg-ash px-2 py-1 font-display text-[10px] font-bold uppercase tracking-widest text-bone focus:border-blood focus:outline-none"
          >
            <option value="depth">Sort: Depth</option>
            <option value="date">Sort: Date</option>
            <option value="status">Sort: Status</option>
          </select>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as "all" | RecruitStatus)}
            className="rounded-md border border-smoke bg-ash px-2 py-1 font-display text-[10px] font-bold uppercase tracking-widest text-bone focus:border-blood focus:outline-none"
          >
            <option value="all">All</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <button
            onClick={() => setAdding(true)}
            className="ml-auto rounded-md border border-blood bg-red-950/40 px-3 py-1 font-display text-[10px] font-black uppercase tracking-widest text-blood hover:bg-blood hover:text-bone"
          >
            + Add Recruit
          </button>
        </div>

        {adding && <AddRecruitForm onCancel={() => setAdding(false)} onAdd={addRecruit} />}

        {sorted.length === 0 && !adding && (
          <div className="rounded-xl border border-dashed border-smoke p-6 text-center">
            <p className="font-display text-sm font-bold uppercase tracking-widest text-zinc-500">
              Pipeline empty. Fix that.
            </p>
          </div>
        )}

        <div className="space-y-2">
          {sorted.map((r) => (
            <RecruitRow
              key={r.id}
              r={r}
              editing={editing === r.id}
              onEdit={() => setEditing(r.id)}
              onCloseEdit={() => setEditing(null)}
              onPatch={(p) => patchRecruit(r.id, p)}
              onDelete={() => removeRecruit(r.id)}
            />
          ))}
        </div>
      </Card>
    </div>
  );
}

function AddRecruitForm({
  onCancel,
  onAdd,
}: {
  onCancel: () => void;
  onAdd: (i: { name: string; date_recruited: string; warm_market_size: number }) => void;
}) {
  const [name, setName] = useState("");
  const [date, setDate] = useState(todayLocal());
  const [size, setSize] = useState(50);
  return (
    <div className="mb-3 rounded-xl border border-blood/50 bg-red-950/10 p-3">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name"
          className="rounded-md border border-smoke bg-ink px-3 py-2 text-sm text-bone placeholder:text-zinc-600 focus:border-blood focus:outline-none"
        />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="rounded-md border border-smoke bg-ink px-3 py-2 text-sm text-bone focus:border-blood focus:outline-none"
        />
        <input
          type="number"
          min={0}
          value={size}
          onChange={(e) => setSize(Number(e.target.value))}
          placeholder="Warm market size"
          className="rounded-md border border-smoke bg-ink px-3 py-2 text-sm text-bone focus:border-blood focus:outline-none"
        />
      </div>
      <div className="mt-2 flex justify-end gap-2">
        <button
          onClick={onCancel}
          className="rounded-md border border-smoke px-3 py-1 font-display text-[10px] font-bold uppercase tracking-widest text-zinc-400"
        >
          Cancel
        </button>
        <button
          disabled={!name.trim()}
          onClick={() => onAdd({ name: name.trim(), date_recruited: date, warm_market_size: size })}
          className="rounded-md border border-blood bg-blood px-3 py-1 font-display text-[10px] font-black uppercase tracking-widest text-bone disabled:opacity-50"
        >
          Recruit
        </button>
      </div>
    </div>
  );
}

function RecruitRow({
  r,
  editing,
  onEdit,
  onCloseEdit,
  onPatch,
  onDelete,
}: {
  r: Recruit;
  editing: boolean;
  onEdit: () => void;
  onCloseEdit: () => void;
  onPatch: (p: Partial<Recruit>) => void;
  onDelete: () => void;
}) {
  const d = depth(r);
  const [draft, setDraft] = useState<Recruit>(r);

  function field<K extends keyof Recruit>(key: K, val: Recruit[K]) {
    setDraft((dd) => ({ ...dd, [key]: val }));
  }

  return (
    <div className="rounded-xl border border-smoke bg-ash/40 p-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate font-display text-base font-bold text-bone">{r.name}</h3>
            <span className={`rounded border px-1.5 py-0.5 font-display text-[9px] font-bold uppercase tracking-widest ${statusBadge(r.status)}`}>
              {r.status}
            </span>
          </div>
          <div className="mt-0.5 font-display text-[10px] uppercase tracking-widest text-zinc-500">
            recruited {formatPretty(r.date_recruited)}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={editing ? onCloseEdit : onEdit}
            className="rounded-md border border-smoke px-2 py-1 font-display text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:border-blood hover:text-blood"
          >
            {editing ? "Close" : "Edit"}
          </button>
        </div>
      </div>

      <div className="mt-3">
        <div className="mb-1 flex items-center justify-between">
          <span className="font-display text-[10px] font-bold uppercase tracking-widest text-zinc-400">
            Market Depth
          </span>
          <span className="font-display text-sm font-black text-bone">
            {d}% <span className="text-zinc-500">({r.warm_market_contacted}/{r.warm_market_size})</span>
          </span>
        </div>
        <ProgressBar pct={d} fillClass={depthFill(d)} height={8} />
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        <Stat label="Appts" value={r.appts_held} />
        <Stat label="Policies" value={r.policies_written} />
        <Stat label="Recruits" value={r.recruits_pulled} />
      </div>

      {editing && (
        <div className="mt-3 space-y-2 border-t border-smoke pt-3">
          <div className="grid grid-cols-2 gap-2">
            <FieldNum label="Warm Mkt Size" v={draft.warm_market_size} on={(n) => field("warm_market_size", n)} />
            <FieldNum label="Mkt Contacted" v={draft.warm_market_contacted} on={(n) => field("warm_market_contacted", n)} />
            <FieldNum label="Appts Held" v={draft.appts_held} on={(n) => field("appts_held", n)} />
            <FieldNum label="Policies" v={draft.policies_written} on={(n) => field("policies_written", n)} />
            <FieldNum label="Recruits Pulled" v={draft.recruits_pulled} on={(n) => field("recruits_pulled", n)} />
            <div>
              <label className="mb-1 block font-display text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                Status
              </label>
              <select
                value={draft.status}
                onChange={(e) => field("status", e.target.value as RecruitStatus)}
                className="w-full rounded-md border border-smoke bg-ink px-2 py-1.5 text-sm text-bone focus:border-blood focus:outline-none"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <textarea
            value={draft.notes ?? ""}
            onChange={(e) => field("notes", e.target.value)}
            placeholder="Notes (optional)"
            className="h-16 w-full resize-none rounded-md border border-smoke bg-ink p-2 text-sm text-bone placeholder:text-zinc-600 focus:border-blood focus:outline-none"
          />
          <div className="flex justify-between">
            <button
              onClick={onDelete}
              className="rounded-md border border-red-900 px-3 py-1 font-display text-[10px] font-bold uppercase tracking-widest text-blood hover:bg-blood hover:text-bone"
            >
              Delete
            </button>
            <div className="flex gap-2">
              <button
                onClick={onCloseEdit}
                className="rounded-md border border-smoke px-3 py-1 font-display text-[10px] font-bold uppercase tracking-widest text-zinc-400"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onPatch(draft);
                  onCloseEdit();
                }}
                className="rounded-md border border-blood bg-blood px-3 py-1 font-display text-[10px] font-black uppercase tracking-widest text-bone"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border border-smoke bg-ink/60 px-2 py-1.5">
      <div className="font-display text-base font-black text-bone">{value}</div>
      <div className="font-display text-[9px] uppercase tracking-widest text-zinc-500">{label}</div>
    </div>
  );
}

function FieldNum({
  label,
  v,
  on,
}: {
  label: string;
  v: number;
  on: (n: number) => void;
}) {
  return (
    <div>
      <label className="mb-1 block font-display text-[10px] font-bold uppercase tracking-widest text-zinc-400">
        {label}
      </label>
      <input
        type="number"
        min={0}
        value={v}
        onChange={(e) => on(Number(e.target.value) || 0)}
        className="w-full rounded-md border border-smoke bg-ink px-2 py-1.5 text-sm text-bone focus:border-blood focus:outline-none"
      />
    </div>
  );
}
