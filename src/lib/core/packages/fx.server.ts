/**
 * CORE / Câmbio automático (BRL -> USD, EUR, GBP) com piso de margem.
 * Fonte oficial gratuita: Frankfurter (BCE). Cache em memória de 6h + timeout curto.
 * Falha de rede nunca quebra o checkout: mantém o valor-piso do banco (plan_prices).
 */

export type FxRates = Record<string, number>;

const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
let cached: { rates: FxRates; expiresAt: number } | null = null;

/** Converte centavos em BRL para outra moeda, arredonda para cima em múltiplos de 50 centavos e respeita o piso de margem. */
export function convertBrlCentsWithFloor(brlCents: number, rate: number | undefined, floorCents: number): number {
  const safeFloor = Math.max(0, Math.round(floorCents));
  if (!rate || !Number.isFinite(rate) || rate <= 0 || brlCents <= 0) return safeFloor;
  const converted = brlCents * rate;
  const roundedUp50 = Math.ceil(converted / 50) * 50;
  return Math.max(roundedUp50, safeFloor);
}

/** Busca taxas BRL -> USD/EUR/GBP com cache de 6h e fallback seguro. */
export async function getBrlFxRates(): Promise<FxRates | null> {
  const now = Date.now();
  if (cached && cached.expiresAt > now) return cached.rates;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const res = await fetch("https://api.frankfurter.dev/v1/latest?base=BRL&symbols=USD,EUR,GBP", {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    clearTimeout(timer);
    if (!res.ok) return cached?.rates ?? null;
    const json = (await res.json()) as { rates?: Record<string, unknown> };
    const raw = json?.rates ?? {};
    const rates: FxRates = {};
    for (const code of ["USD", "EUR", "GBP"]) {
      const val = Number(raw[code]);
      if (Number.isFinite(val) && val > 0) rates[code] = val;
    }
    if (Object.keys(rates).length > 0) {
      cached = { rates, expiresAt: now + CACHE_TTL_MS };
      return rates;
    }
    return cached?.rates ?? null;
  } catch {
    return cached?.rates ?? null;
  }
}
