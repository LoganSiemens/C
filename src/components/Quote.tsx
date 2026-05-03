import { quoteOfTheDay } from "@/lib/quotes";

export function Quote({ date }: { date: string }) {
  const q = quoteOfTheDay(date);
  return (
    <div className="mb-4 rounded-xl border-l-4 border-blood bg-ash/40 px-4 py-3">
      <div className="font-display text-[10px] font-bold uppercase tracking-widest text-blood">
        Today
      </div>
      <p className="mt-1 text-sm font-medium italic text-bone">&ldquo;{q}&rdquo;</p>
    </div>
  );
}
