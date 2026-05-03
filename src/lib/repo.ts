import { db } from "./db";
import type { DailyEntry, Recruit, Review, Settings, RecruitStatus } from "./types";
import { addDays, todayLocal } from "./dates";

export function emptyEntry(date: string): DailyEntry {
  return {
    date,
    wake_4am: 0,
    bible: 0,
    workout: 0,
    reading: 0,
    product_knowledge: 0,
    contacts: 0,
    appts_set: 0,
    appts_held: 0,
    policies_written: 0,
    premium_written: 0,
    recruits: 0,
    licenses_passed: 0,
    notes: null,
    created_at: "",
    updated_at: "",
  };
}

export function getEntry(date: string): DailyEntry | null {
  const row = db()
    .prepare("SELECT * FROM daily_entries WHERE date = ?")
    .get(date) as DailyEntry | undefined;
  return row ?? null;
}

export function getEntryOrEmpty(date: string): DailyEntry {
  return getEntry(date) ?? emptyEntry(date);
}

export function upsertEntry(e: Partial<DailyEntry> & { date: string }): DailyEntry {
  const existing = getEntry(e.date);
  const merged: DailyEntry = { ...(existing ?? emptyEntry(e.date)), ...e } as DailyEntry;
  db()
    .prepare(
      `INSERT INTO daily_entries
       (date, wake_4am, bible, workout, reading, product_knowledge,
        contacts, appts_set, appts_held, policies_written, premium_written,
        recruits, licenses_passed, notes, updated_at)
       VALUES (@date, @wake_4am, @bible, @workout, @reading, @product_knowledge,
               @contacts, @appts_set, @appts_held, @policies_written, @premium_written,
               @recruits, @licenses_passed, @notes, datetime('now'))
       ON CONFLICT(date) DO UPDATE SET
         wake_4am=excluded.wake_4am,
         bible=excluded.bible,
         workout=excluded.workout,
         reading=excluded.reading,
         product_knowledge=excluded.product_knowledge,
         contacts=excluded.contacts,
         appts_set=excluded.appts_set,
         appts_held=excluded.appts_held,
         policies_written=excluded.policies_written,
         premium_written=excluded.premium_written,
         recruits=excluded.recruits,
         licenses_passed=excluded.licenses_passed,
         notes=excluded.notes,
         updated_at=datetime('now')`,
    )
    .run({
      date: merged.date,
      wake_4am: merged.wake_4am ? 1 : 0,
      bible: merged.bible ? 1 : 0,
      workout: merged.workout ? 1 : 0,
      reading: merged.reading ? 1 : 0,
      product_knowledge: merged.product_knowledge ? 1 : 0,
      contacts: merged.contacts | 0,
      appts_set: merged.appts_set | 0,
      appts_held: merged.appts_held | 0,
      policies_written: merged.policies_written | 0,
      premium_written: Number(merged.premium_written) || 0,
      recruits: merged.recruits | 0,
      licenses_passed: merged.licenses_passed | 0,
      notes: merged.notes ?? null,
    });
  return getEntry(merged.date)!;
}

export function listEntriesBetween(start: string, end: string): DailyEntry[] {
  return db()
    .prepare("SELECT * FROM daily_entries WHERE date >= ? AND date <= ? ORDER BY date ASC")
    .all(start, end) as DailyEntry[];
}

export function listAllEntries(): DailyEntry[] {
  return db().prepare("SELECT * FROM daily_entries ORDER BY date ASC").all() as DailyEntry[];
}

// Streak: consecutive days ending today (or yesterday if today not yet 80) with score >= 80
import { dailyScore } from "./scoring";

export function currentStreak(): number {
  const today = todayLocal();
  let cursor = today;
  let streak = 0;
  // If today exists and is >=80 count it, else start from yesterday so a fresh morning doesn't break the streak.
  const todayEntry = getEntry(today);
  const todayQualifies = todayEntry ? dailyScore(todayEntry) >= 80 : false;
  if (!todayQualifies) cursor = addDays(today, -1);
  while (true) {
    const e = getEntry(cursor);
    if (!e) break;
    if (dailyScore(e) < 80) break;
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

// Recruits

export function listRecruits(): Recruit[] {
  return db()
    .prepare("SELECT * FROM recruits ORDER BY date_recruited DESC, id DESC")
    .all() as Recruit[];
}

export function getRecruit(id: number): Recruit | null {
  const r = db().prepare("SELECT * FROM recruits WHERE id = ?").get(id) as Recruit | undefined;
  return r ?? null;
}

export function createRecruit(input: {
  name: string;
  date_recruited: string;
  warm_market_size?: number;
  status?: RecruitStatus;
}): Recruit {
  const info = db()
    .prepare(
      `INSERT INTO recruits (name, date_recruited, warm_market_size, status)
       VALUES (?, ?, ?, ?)`,
    )
    .run(input.name, input.date_recruited, input.warm_market_size ?? 0, input.status ?? "Active");
  return getRecruit(Number(info.lastInsertRowid))!;
}

export function updateRecruit(id: number, patch: Partial<Recruit>): Recruit | null {
  const existing = getRecruit(id);
  if (!existing) return null;
  const m = { ...existing, ...patch };
  db()
    .prepare(
      `UPDATE recruits SET
        name=@name,
        date_recruited=@date_recruited,
        warm_market_size=@warm_market_size,
        warm_market_contacted=@warm_market_contacted,
        appts_held=@appts_held,
        policies_written=@policies_written,
        recruits_pulled=@recruits_pulled,
        status=@status,
        notes=@notes,
        updated_at=datetime('now')
       WHERE id=@id`,
    )
    .run({
      id,
      name: m.name,
      date_recruited: m.date_recruited,
      warm_market_size: m.warm_market_size | 0,
      warm_market_contacted: m.warm_market_contacted | 0,
      appts_held: m.appts_held | 0,
      policies_written: m.policies_written | 0,
      recruits_pulled: m.recruits_pulled | 0,
      status: m.status,
      notes: m.notes ?? null,
    });
  return getRecruit(id);
}

export function deleteRecruit(id: number): void {
  db().prepare("DELETE FROM recruits WHERE id = ?").run(id);
}

export function marketDepth(r: Recruit): number {
  if (!r.warm_market_size) return 0;
  return Math.round((r.warm_market_contacted / r.warm_market_size) * 100);
}

// Reviews
export function getReview(type: "weekly" | "monthly", period_start: string): Review | null {
  const r = db()
    .prepare("SELECT * FROM reviews WHERE type = ? AND period_start = ?")
    .get(type, period_start) as Review | undefined;
  return r ?? null;
}

export function upsertReview(input: {
  type: "weekly" | "monthly";
  period_start: string;
  period_end: string;
  wins: string;
  misses: string;
  fixes: string;
  recommit: string;
}): Review {
  db()
    .prepare(
      `INSERT INTO reviews (type, period_start, period_end, wins, misses, fixes, recommit)
       VALUES (@type, @period_start, @period_end, @wins, @misses, @fixes, @recommit)
       ON CONFLICT(type, period_start) DO UPDATE SET
         period_end=excluded.period_end,
         wins=excluded.wins,
         misses=excluded.misses,
         fixes=excluded.fixes,
         recommit=excluded.recommit`,
    )
    .run(input);
  return getReview(input.type, input.period_start)!;
}

export function listReviews(type?: "weekly" | "monthly"): Review[] {
  if (type) {
    return db()
      .prepare("SELECT * FROM reviews WHERE type = ? ORDER BY period_start DESC")
      .all(type) as Review[];
  }
  return db().prepare("SELECT * FROM reviews ORDER BY period_start DESC").all() as Review[];
}

// Settings
export function getSettings(): Settings {
  return db().prepare("SELECT * FROM settings WHERE id = 1").get() as Settings;
}

export function updateSettings(patch: Partial<Settings>): Settings {
  const cur = getSettings();
  const m = { ...cur, ...patch };
  db()
    .prepare("UPDATE settings SET rvp_target_date = ?, start_date = ? WHERE id = 1")
    .run(m.rvp_target_date ?? null, m.start_date ?? null);
  return getSettings();
}
