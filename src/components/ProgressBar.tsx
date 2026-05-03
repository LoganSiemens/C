export function ProgressBar({
  pct,
  fillClass = "bar-fill-red",
  height = 10,
}: {
  pct: number;
  fillClass?: string;
  height?: number;
}) {
  const w = Math.max(0, Math.min(100, pct));
  return (
    <div className="bar-track w-full overflow-hidden rounded-full" style={{ height }}>
      <div className={`${fillClass} h-full rounded-full transition-all`} style={{ width: `${w}%` }} />
    </div>
  );
}
