import { scoreClasses } from "@/lib/scoring";

export function ScoreRing({ pct, size = 96, label }: { pct: number; size?: number; label?: string }) {
  const r = (size - 12) / 2;
  const c = 2 * Math.PI * r;
  const dash = (pct / 100) * c;
  const cls = scoreClasses(pct);
  const stroke = pct >= 80 ? "#22c55e" : pct >= 60 ? "#eab308" : "#dc2626";
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#27272a" strokeWidth={8} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={stroke}
          strokeWidth={8}
          fill="none"
          strokeDasharray={`${dash} ${c - dash}`}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`font-display text-2xl font-bold ${cls.text}`}>{pct}%</span>
        {label && <span className="font-display text-[9px] uppercase tracking-widest text-zinc-500">{label}</span>}
      </div>
    </div>
  );
}
