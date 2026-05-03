export interface DailyEntry {
  date: string; // YYYY-MM-DD
  wake_4am: 0 | 1;
  bible: 0 | 1;
  workout: 0 | 1;
  reading: 0 | 1;
  product_knowledge: 0 | 1;
  contacts: number;
  appts_set: number;
  appts_held: number;
  policies_written: number;
  premium_written: number;
  recruits: number;
  licenses_passed: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export type RecruitStatus = "Active" | "Stalled" | "Licensed" | "Quit";

export interface Recruit {
  id: number;
  name: string;
  date_recruited: string;
  warm_market_size: number;
  warm_market_contacted: number;
  appts_held: number;
  policies_written: number;
  recruits_pulled: number;
  status: RecruitStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Review {
  id: number;
  type: "weekly" | "monthly";
  period_start: string;
  period_end: string;
  wins: string;
  misses: string;
  fixes: string;
  recommit: string;
  created_at: string;
}

export interface Settings {
  id: number;
  rvp_target_date: string | null;
  start_date: string | null;
}
