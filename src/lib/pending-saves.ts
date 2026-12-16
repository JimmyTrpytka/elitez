/**
 * Rozpracované (ještě neodeslané) změny na stránce – např. napsaná úprava auta
 * bez kliknutí na „Přidat“. Tlačítko „Uložit“ je všechny odešle najednou.
 */
type Flush = () => Promise<boolean>;

const flushers = new Set<Flush>();

export function registerPendingSave(flush: Flush): () => void {
  flushers.add(flush);
  return () => {
    flushers.delete(flush);
  };
}

/** Odešle všechny rozpracované změny; true = vše se uložilo. */
export async function flushPendingSaves(): Promise<boolean> {
  const results = await Promise.all([...flushers].map((f) => f()));
  return results.every(Boolean);
}
