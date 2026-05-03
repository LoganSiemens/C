import { Card } from "@/components/Card";
import { NinetyClient } from "@/components/NinetyClient";
import { listAllEntries, listRecruits, getSettings } from "@/lib/repo";
import { dailyScore } from "@/lib/scoring";
import { todayLocal } from "@/lib/dates";

export const dynamic = "force-dynamic";

export default function NinetyPage() {
  const settings = getSettings();
  const entries = listAllEntries();
  const recruits = listRecruits();
  const today = todayLocal();

  const totals = entries.reduce(
    (acc, e) => {
      acc.premium += e.premium_written;
      acc.recruits += e.recruits;
      acc.licenses += e.licenses_passed;
      acc.daysDisciplined += dailyScore(e) >= 80 ? 1 : 0;
      acc.daysLogged += 1;
      return acc;
    },
    { premium: 0, recruits: 0, licenses: 0, daysDisciplined: 0, daysLogged: 0 },
  );

  return (
    <main className="space-y-4">
      <Card title="The 90-Day Run" subtitle="Set the date. Beat it.">
        <NinetyClient
          today={today}
          settings={settings}
          totalRecruits={Math.max(totals.recruits, recruits.length)}
          totalPremium={totals.premium}
          totalLicenses={totals.licenses}
          daysDisciplined={totals.daysDisciplined}
        />
      </Card>
    </main>
  );
}
