/** Náhodný prvek pole (nebo null). Mimo komponenty, ať render zůstane „čistý“. */
export function pickRandom<T>(items: T[]): T | null {
  return items.length ? items[Math.floor(Math.random() * items.length)] : null;
}
