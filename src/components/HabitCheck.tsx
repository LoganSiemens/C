"use client";

export function HabitCheck({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition-all ${
        checked
          ? "border-green-700 bg-green-950/40"
          : "border-red-900/50 bg-red-950/20 hover:border-red-800"
      }`}
    >
      <span className={`font-display text-sm font-bold uppercase tracking-wider ${checked ? "text-green-400" : "text-zinc-300"}`}>
        {label}
      </span>
      <span
        className={`flex h-7 w-7 items-center justify-center rounded-md font-display text-base font-black ${
          checked ? "bg-green-600 text-black" : "bg-blood/90 text-bone"
        }`}
      >
        {checked ? "✓" : "✕"}
      </span>
    </button>
  );
}
