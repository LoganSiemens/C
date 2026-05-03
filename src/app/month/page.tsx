import { Card } from "@/components/Card";
import { ProgressBar } from "@/components/ProgressBar";
import { ScoreRing } from "@/components/ScoreRing";
import { TrendChart } from "@/components/TrendChart";
import { MonthlyReviewForm } from "@/components/ReviewForms";
import { formatPretty, isLastDayOfMonth, startOfMonth, todayLocal } from "@/lib/dates";
import { listEntriesBetween, getReview } from "@/lib/repo";
import { ACTIVITY_TARGETS, dailyScore } from "@/lib/scoring";

export const dynamic = "force-dynamic";

export default function MonthPage() {
  const today = todayLocal();
  const start = startOfMonth(today);
  const [y, m] = today.split("-").map(Number);
  const lastDay = new Date(y, m, 0).getDate();
  const end = `${y}-${String(m).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
  const entries = listEntriesBetween(start, end);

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

  const avgScore = entries.length
    ? Math.round(entries.reduce((s, e) => s + dailyScore(e), 0) / entries.length)
    : 0;

  const monthName = new Date(y, m - 1, 1).toLocaleString("en-US", { month: "long", year: "numeric" });
  const monthlyReview = getReview("monthly", start);

  return (
    <main className="space-y-4">
      <Card title={monthName} subtitle={`${formatPretty(start)} → ${formatPretty(end)}`}>
        <div className="flex items-center justify-between">
          <div>
            <div className="font-display text-[10px] font-bold uppercase tracking-widest text-zinc-500">
              Avg Score
            </div>
            <div className="font-display text-4xl font-black text-bone">{avgScore}%</div>
            <div className="mt-1 font-display text-[10px] uppercase tracking-widest text-zinc-500">
              {entries.length}/{lastDay} days logged
            </div>
          </div>
          <ScoreRing pct={avgScore} size={96} label="month" />
        </div>
      </Card>

      <Card title="Score Trend">
        <TrendChart
          data={entries.map((e) => ({ date: e.date.slice(8), score: dailyScore(e) }))}
        />
      </Card>

      <Card title="Monthly Totals">
        <div className="grid grid-cols-2 gap-3">
          <Total label="Contacts" v={totals.contacts} target={ACTIVITY_TARGETS.contacts * lastDay} />
          <Total label="Appts Set" v={totals.appts_set} target={ACTIVITY_TARGETS.appts_set * lastDay} />
          <Total label="Appts Held" v={totals.appts_held} />
          <Total label="Policies" v={totals.policies} target={ACTIVITY_TARGETS.policies_written * lastDay} />
          <Total label="Premium" v={totals.premium} prefix="$" />
          <Total label="Recruits" v={totals.recruits} target={ACTIVITY_TARGETS.recruits * lastDay} />
          <Total label="Licenses" v={totals.licenses} />
        </div>
      </Card>

      {(isLastDayOfMonth(today) || monthlyReview) && (
        <Card title="Monthly Review" subtitle="The bigger picture. Don&apos;t flinch.">
          <MonthlyReviewForm periodStart={start} periodEnd={end} initial={monthlyReview ?? null} />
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
