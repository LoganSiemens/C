"use client";

export function NumberStepper({
  label,
  value,
  onChange,
  target,
  step = 1,
  prefix,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  target?: number;
  step?: number;
  prefix?: string;
}) {
  const hit = target != null && value >= target;
  return (
    <div
      className={`flex items-center justify-between rounded-xl border px-3 py-2 ${
        hit ? "border-green-700 bg-green-950/30" : "border-smoke bg-ash/40"
      }`}
    >
      <div className="min-w-0">
        <div className="font-display text-[10px] font-bold uppercase tracking-widest text-zinc-400">{label}</div>
        {target != null && (
          <div className="text-[10px] text-zinc-500">target {target}</div>
        )}
      </div>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onChange(Math.max(0, value - step))}
          className="h-8 w-8 rounded-md border border-smoke bg-ash font-display text-base font-bold text-bone hover:border-blood hover:text-blood"
          aria-label="decrement"
        >
          −
        </button>
        <div className="min-w-[64px] text-center">
          <span className={`font-display text-lg font-bold ${hit ? "text-green-400" : "text-bone"}`}>
            {prefix}
            {Number.isInteger(value) ? value : value.toFixed(2)}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onChange(value + step)}
          className="h-8 w-8 rounded-md border border-smoke bg-ash font-display text-base font-bold text-bone hover:border-blood hover:text-blood"
          aria-label="increment"
        >
          +
        </button>
      </div>
    </div>
  );
}
