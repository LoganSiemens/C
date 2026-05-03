import type { DailyEntry } from "./types";

export const HABIT_KEYS = [
  "wake_4am",
  "bible",
  "workout",
  "reading",
  "product_knowledge",
] as const;

export type HabitKey = (typeof HABIT_KEYS)[number];

export const HABIT_LABELS: Record<HabitKey, string> = {
  wake_4am: "4AM Wake Up",
  bible: "Bible Reading",
  workout: "Workout",
  reading: "Reading",
  product_knowledge: "Product Knowledge",
};

export const ACTIVITY_TARGETS = {
  contacts: 10,
  appts_set: 3,
  policies_written: 1,
  recruits: 1,
} as const;

export function habitsCompleted(e: DailyEntry): number {
  return HABIT_KEYS.reduce((acc, k) => acc + (e[k] ? 1 : 0), 0);
}

export function activityTargetsHit(e: DailyEntry): number {
  let n = 0;
  if (e.contacts >= ACTIVITY_TARGETS.contacts) n++;
  if (e.appts_set >= ACTIVITY_TARGETS.appts_set) n++;
  if (e.policies_written >= ACTIVITY_TARGETS.policies_written) n++;
  if (e.recruits >= ACTIVITY_TARGETS.recruits) n++;
  return n;
}

export function dailyScore(e: DailyEntry): number {
  const h = habitsCompleted(e) / 5;
  const a = activityTargetsHit(e) / 4;
  return Math.round((h * 0.5 + a * 0.5) * 100);
}

export function scoreColor(pct: number): "red" | "yellow" | "green" {
  if (pct < 60) return "red";
  if (pct < 80) return "yellow";
  return "green";
}

export function scoreClasses(pct: number): { text: string; bar: string; bg: string; ring: string } {
  const c = scoreColor(pct);
  if (c === "green") return { text: "text-green-400", bar: "bar-fill-green", bg: "bg-green-900/30", ring: "ring-green-500/40" };
  if (c === "yellow") return { text: "text-yellow-400", bar: "bar-fill-yellow", bg: "bg-yellow-900/30", ring: "ring-yellow-500/40" };
  return { text: "text-blood", bar: "bar-fill-red", bg: "bg-red-900/30", ring: "ring-red-500/40" };
}
