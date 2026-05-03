import { Card } from "@/components/Card";
import { RecruitsClient } from "@/components/RecruitsClient";
import { listRecruits } from "@/lib/repo";

export const dynamic = "force-dynamic";

export default function RecruitsPage() {
  const recruits = listRecruits();
  return (
    <main className="space-y-4">
      <Card title="The Override Game" subtitle="How deep into each market have you gone?">
        <p className="text-sm text-zinc-400">
          Track every recruit&apos;s warm market. Names, contacts, appts, policies, recruits pulled.
          Depth = % of their list you&apos;ve worked.
        </p>
      </Card>
      <RecruitsClient initial={recruits} />
    </main>
  );
}
