import { describe, expect, test } from "vitest";
import { normalizeCountry, normalizePagePath, summarizeActivity } from "./activity";

describe("activity metrics", () => {
  test("país inválido vira desconhecido", () => {
    expect(normalizeCountry("br")).toBe("BR");
    expect(normalizeCountry("T1")).toBe("XX");
    expect(normalizeCountry("1.2.3.4")).toBe("XX");
    expect(normalizeCountry(null)).toBe("XX");
  });

  test("normaliza rotas públicas sem expor códigos ou slugs", () => {
    expect(normalizePagePath("/")).toBe("/");
    expect(normalizePagePath("/demo/")).toBe("/demo");
    expect(normalizePagePath("/q/ABC123")).toBe("/q/:code");
    expect(normalizePagePath("/t/hotel-praia")).toBe("/t/:slug");
    expect(normalizePagePath("/demo/XYZ999")).toBe("/demo/:code");
  });

  test("agrega por dia, visitas humanas, funil demo, país e par de idiomas sem direção", () => {
    const now = new Date("2026-10-26T12:00:00Z");
    const s = summarizeActivity(
      [
        { kind: "page_view", country: "BR", from_language: null, to_language: null, action: "/", created_at: "2026-10-26T11:00:00Z" },
        { kind: "page_view", country: "BR", from_language: null, to_language: null, action: "/demo", created_at: "2026-10-25T09:00:00Z" },
        { kind: "demo_start", country: "BR", from_language: "pt-BR", to_language: "en-US", action: null, created_at: "2026-10-26T10:00:00Z" },
        { kind: "demo_join", country: "BR", from_language: "pt-BR", to_language: "en-US", action: "guest", created_at: "2026-10-26T10:01:00Z" },
        { kind: "qr_session", country: "US", from_language: "en-US", to_language: "pt-BR", action: null, created_at: "2026-10-25T10:00:00Z" },
        { kind: "listing_click", country: "US", from_language: null, to_language: null, action: "whatsapp", created_at: "2026-10-26T10:00:00Z" },
      ],
      2,
      now,
    );
    expect(s.daily).toEqual([
      { date: "2026-10-25", page_view: 1, demo_start: 0, demo_join: 0, qr_session: 1, pocket_turn: 0, listing_click: 0 },
      { date: "2026-10-26", page_view: 1, demo_start: 1, demo_join: 1, qr_session: 0, pocket_turn: 0, listing_click: 1 },
    ]);
    expect(s.pairs).toEqual([{ pair: "en-US ↔ pt-BR", count: 3 }]);
    expect(s.countries.find((c) => c.country === "US")?.count).toBe(1);
    expect(s.clicks).toEqual([{ action: "whatsapp", count: 1 }]);
    expect(s.pages).toEqual([
      { path: "/", count: 1, last24h: 1 },
      { path: "/demo", count: 1, last24h: 0 },
    ]);
  });
});
