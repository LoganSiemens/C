import { Quote } from "@/components/Quote";
import { TodayForm } from "@/components/TodayForm";
import { getEntryOrEmpty, currentStreak, getEntry } from "@/lib/repo";
import { todayLocal, yesterdayLocal, formatPretty } from "@/lib/dates";
import { dailyScore, scoreClasses } from "@/lib/scoring";
import { Card } from "@/components/Card";

export const dynamic = "force-dynamic";

export default function TodayPage() {
  const today = todayLocal();
  const yesterday = yesterdayLocal();
  const entry = getEntryOrEmpty(today);
  const ydEntry = getEntry(yesterday);
  const streak = currentStreak();
  const ydScore = ydEntry ? dailyScore(ydEntry) : null;
  const ydCls = ydScore != null ? scoreClasses(ydScore) : null;

  return (
    <main className="space-y-4">
      <Quote date={today} />

      <div className="grid grid-cols-2 gap-3">
        <Card title="Yesterday" className="!p-3">
          {ydScore == null ? (
            <p className="font-display text-sm font-bold uppercase tracking-wider text-zinc-500">
              No entry. Skipped.
            </p>
          ) : (
            <div className="flex items-center justify-between">
              <span className={`font-display text-3xl font-black ${ydCls!.text}`}>{ydScore}%</span>
              <span className="font-display text-[10px] uppercase tracking-widest text-zinc-500">
                {formatPretty(yesterday)}
              </span>
            </div>
          )}
          {ydScore != null && ydScore < 80 && (
            <p className="mt-2 font-display text-[10px] uppercase tracking-widest text-blood">
              Below standard. Don&apos;t do it again.
            </p>
          )}
        </Card>
        <Card title="Streak (80%+)" className="!p-3">
          <div className="flex items-center justify-between">
            <span className="font-display text-3xl font-black text-blood">{streak}</span>
            <span className="font-display text-[10px] uppercase tracking-widest text-zinc-500">
              {streak === 0 ? "Start one." : streak === 1 ? "day" : "days"}
            </span>
          </div>
        </Card>
      </div>

      <TodayForm initial={entry} />
    </main>
  );
}
