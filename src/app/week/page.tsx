import { Card } from "@/components/Card";
import { ProgressBar } from "@/components/ProgressBar";
import { ScoreRing } from "@/components/ScoreRing";
import { TrendChart } from "@/components/TrendChart";
import { WeeklyReviewForm } from "@/components/ReviewForms";
import { addDays, formatPretty, isSunday, startOfWeek, todayLocal } from "@/lib/dates";
import { listEntriesBetween, getReview } from "@/lib/repo";
import { ACTIVITY_TARGETS, HABIT_KEYS, dailyScore, habitsCompleted } from "@/lib/scoring";

export const dynamic = "force-dynamic";

export default function WeekPage() {
  const today = todayLocal();
  const start = startOfWeek(today);
  const end = addDays(start, 6);
  const entries = listEntriesBetween(start, end);

  // Build 7-day spine
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(start, i);
    const e = entries.find((x) => x.date === d) ?? null;
    return {
      date: d,
      score: e ? dailyScore(e) : 0,
      hasEntry: !!e,
      habits: e ? habitsCompleted(e) : 0,
    };
  });

  const totals = entries.reduce(
    (acc, e) => {
      acc.contacts += e.contacts;
      acc.appts_set += e.appts_set;
      acc.appts_held += e.appts_held;
      acc.policies += e.policies_written;
      acc.premium += e.premium_written;
      acc.recruits += e.recruits;
      acc.licenses += e.licenses_passed;
      return acc;
    },
    { contacts: 0, appts_set: 0, appts_held: 0, policies: 0, premium: 0, recruits: 0, licenses: 0 },
  );

  const habitConsistency = HABIT_KEYS.map((k) => {
    const hit = entries.filter((e) => Boolean(e[k])).length;
    return { key: k, hit, pct: entries.length ? Math.round((hit / 7) * 100) : 0 };
  });

  const avgScore = entries.length
    ? Math.round(entries.reduce((s, e) => s + dailyScore(e), 0) / entries.length)
    : 0;

  const sundayReview = getReview("weekly", start);

  return (
    <main className="space-y-4">
      <Card title="This Week" subtitle={`${formatPretty(start)} → ${formatPretty(end)}`}>
        <div className="flex items-center justify-between">
          <div>
            <div className="font-display text-[10px] font-bold uppercase tracking-widest text-zinc-500">
              Avg Score
            </div>
            <div className="font-display text-4xl font-black text-bone">{avgScore}%</div>
            <div className="mt-1 font-display text-[10px] uppercase tracking-widest text-zinc-500">
              {entries.length}/7 days logged
            </div>
          </div>
          <ScoreRing pct={avgScore} size={96} label="avg" />
        </div>
      </Card>

      <Card title="Daily Spine">
        <div className="grid grid-cols-7 gap-1">
          {days.map((d) => {
            const dow = ["S", "M", "T", "W", "T", "F", "S"];
            const idx = (new Date(d.date).getDay() + 6) % 7;
            const color =
              !d.hasEntry ? "bg-ash text-zinc-600" :
              d.score >= 80 ? "bg-green-700 text-bone" :
              d.score >= 60 ? "bg-yellow-700 text-bone" :
              "bg-red-800 text-bone";
            return (
              <div key={d.date} className="flex flex-col items-center gap-1">
                <span className="font-display text-[10px] font-bold uppercase text-zinc-500">
                  {dow[idx]}
                </span>
                <div className={`flex h-12 w-full items-center justify-center rounded-md font-display text-xs font-black ${color}`}>
                  {d.hasEntry ? `${d.score}` : "—"}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <Card title="Trend">
        <TrendChart
          data={days.map((d) => ({ date: d.date.slice(5), score: d.score, habits: d.habits * 20 }))}
        />
      </Card>

      <Card title="Activity Totals">
        <div className="grid grid-cols-2 gap-3">
          <Total label="Contacts" v={totals.contacts} target={ACTIVITY_TARGETS.contacts * 7} />
          <Total label="Appts Set" v={totals.appts_set} target={ACTIVITY_TARGETS.appts_set * 7} />
          <Total label="Appts Held" v={totals.appts_held} />
          <Total label="Policies" v={totals.policies} target={ACTIVITY_TARGETS.policies_written * 7} />
          <Total label="Premium" v={totals.premium} prefix="$" />
          <Total label="Recruits" v={totals.recruits} target={ACTIVITY_TARGETS.recruits * 7} />
          <Total label="Licenses" v={totals.licenses} />
        </div>
      </Card>

      <Card title="Habit Consistency">
        <div className="space-y-2">
          {habitConsistency.map((h) => (
            <div key={h.key}>
              <div className="mb-1 flex items-center justify-between">
                <span className="font-display text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                  {h.key.replace(/_/g, " ")}
                </span>
                <span className="font-display text-sm font-black text-bone">{h.hit}/7 · {h.pct}%</span>
              </div>
              <ProgressBar
                pct={h.pct}
                fillClass={h.pct >= 80 ? "bar-fill-green" : h.pct >= 60 ? "bar-fill-yellow" : "bar-fill-red"}
                height={6}
              />
            </div>
          ))}
        </div>
      </Card>

      {(isSunday(today) || sundayReview) && (
        <Card title="Weekly Review" subtitle="Honest. Specific. No softening.">
          <WeeklyReviewForm
            periodStart={start}
            periodEnd={end}
            initial={sundayReview ?? null}
          />
        </Card>
      )}
    </main>
  );
}

function Total({
  label,
  v,
  target,
  prefix,
}: {
  label: string;
  v: number;
  target?: number;
  prefix?: string;
}) {
  const pct = target ? Math.min(100, Math.round((v / target) * 100)) : null;
  return (
    <div className="rounded-xl border border-smoke bg-ash/40 p-3">
      <div className="font-display text-[10px] font-bold uppercase tracking-widest text-zinc-400">
        {label}
      </div>
      <div className="font-display text-2xl font-black text-bone">
        {prefix}
        {Number.isInteger(v) ? v : v.toFixed(2)}
      </div>
      {target != null && (
        <>
          <div className="mt-1 font-display text-[10px] uppercase tracking-widest text-zinc-500">
            target {prefix}{target} · {pct}%
          </div>
          <ProgressBar
            pct={pct ?? 0}
            fillClass={(pct ?? 0) >= 80 ? "bar-fill-green" : (pct ?? 0) >= 60 ? "bar-fill-yellow" : "bar-fill-red"}
            height={4}
          />
        </>
      )}
    </div>
  );
}
