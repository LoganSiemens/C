export const QUOTES: string[] = [
  "Pray like it's up to God, work like it's up to you.",
  "Production is the result of doing everything else right.",
  "Don't mistake income with building a business.",
  "3 Machines = Freedom.",
  "Put your goals and dreams in front of your distractions.",
  "You can never do outside the base more than what you did in the base.",
];

export function quoteOfTheDay(dateStr: string): string {
  // Stable index based on date string YYYY-MM-DD
  const n = dateStr.split("-").reduce((a, b) => a + parseInt(b, 10), 0);
  return QUOTES[n % QUOTES.length];
}
