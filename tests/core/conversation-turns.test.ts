import { describe, expect, test } from "vitest";
import { acceptPeerTurn, utteranceTurnBlock, type LatestTurnUtterance } from "@/lib/core/conversation/utterance-machine";
import { ENABLED_LANGUAGES, DEMO_GUEST_LANGUAGES } from "@/lib/languages";
const now = Date.parse("2026-12-15T10:00:00Z");
const latest: LatestTurnUtterance = { seq: 1, mine: true, status: "TRANSLATED", confirmedAt: new Date(now).toISOString(), playbackCompletedAt: null };
describe("Turnos alternados compartilhados", () => {
  test("toques simultâneos convergem para um único gravador", () => {
    expect(acceptPeerTurn("USER_SPEAKING", "host", "USER_SPEAKING")).toBe(false);
    expect(acceptPeerTurn("USER_SPEAKING", "guest", "USER_SPEAKING")).toBe(true);
    expect(acceptPeerTurn("NONE", "host", "USER_SPEAKING")).toBe(true);
    expect(acceptPeerTurn("NONE", "guest", "USER_SPEAKING")).toBe(true);
  });
  test("qualquer pessoa pode iniciar a primeira fala", () => expect(utteranceTurnBlock(null, now)).toBeNull());
  test("quem enviou espera a resposta, mesmo após a reprodução do outro lado", () => {
    expect(utteranceTurnBlock(latest, now)).toBe("reply");
    expect(utteranceTurnBlock({ ...latest, playbackCompletedAt: new Date(now).toISOString() }, now)).toBe("reply");
  });
  test("a outra pessoa aguarda a tradução", () => {
    for (const mine of [true, false]) expect(utteranceTurnBlock({ ...latest, status: "SENT", mine }, now)).toBe("processing");
  });
  test("a outra pessoa só responde após terminar a reprodução", () => {
    expect(utteranceTurnBlock({ ...latest, mine: false }, now)).toBe("playback");
    expect(utteranceTurnBlock({ ...latest, mine: false, playbackCompletedAt: new Date(now).toISOString() }, now)).toBeNull();
  });
  test("uma resposta troca automaticamente quem deve aguardar", () => {
    expect(utteranceTurnBlock({ ...latest, seq: 2, mine: true }, now)).toBe("reply");
    expect(utteranceTurnBlock({ ...latest, seq: 2, mine: false, playbackCompletedAt: new Date(now).toISOString() }, now)).toBeNull();
  });
  test("tradução com falha não mantém a trava", () => {
    for (const mine of [true, false]) expect(utteranceTurnBlock({ ...latest, mine, status: "TRANSLATION_FAILED" }, now)).toBeNull();
  });
  test("envio interrompido é liberado após 60 segundos, não antes", () => {
    expect(utteranceTurnBlock({ ...latest, status: "SENT" }, now + 59_999)).toBe("processing");
    expect(utteranceTurnBlock({ ...latest, status: "SENT" }, now + 60_000)).toBeNull();
  });
  test("os três idiomas da interface não reduzem os 27 idiomas pagos", () => {
    expect(ENABLED_LANGUAGES).toHaveLength(27);
    for (const code of ["fr-FR", "zh-CN", "ja-JP", "ar-SA", "ru-RU"]) expect(ENABLED_LANGUAGES.map(l => l.code)).toContain(code);
    expect([...DEMO_GUEST_LANGUAGES]).toEqual(["en-US", "es-ES"]);
  });
});

import { markPlaybackCompleted, recordUtterance } from "@/lib/core/conversation/utterances.server";

/** In-memory persistence only: never uses the live database or voice provider. */
function fakeDb() {
  const rows: Record<string, any>[] = [];
  return {
    rows,
    from: (_table: string) => {
      let filters: Array<(r: Record<string, any>) => boolean> = [];
      let inserted: Record<string, any> | null = null;
      let descending = false;
      const query: any = {
        select: () => query,
        eq: (key: string, value: unknown) => { filters.push(r => r[key] === value); return query; },
        order: (_key: string, opts: { ascending: boolean }) => { descending = !opts.ascending; return query; },
        limit: () => query,
        insert: (row: Record<string, any>) => { inserted = row; return query; },
        maybeSingle: async () => {
          if (inserted) {
            // Mirror the existing unique indexes (room, sequence) and (room, id).
            if (rows.some(r => r['room_key'] === inserted!['room_key'] && (r['seq'] === inserted!['seq'] || r['utterance_id'] === inserted!['utterance_id']))) return { data: null, error: { code: '23505' } };
            rows.push(inserted);
            return { data: inserted, error: null };
          }
          const matches = rows.filter(r => filters.every(f => f(r)));
          if (descending) matches.sort((a, b) => Number(b['seq']) - Number(a['seq']));
          return { data: matches[0] ?? null, error: null };
        },
      };
      return query;
    },
  };
}
function message(senderIdentity: string, utteranceId: string) {
  return { roomKey: "local-only", sessionId: null, senderIdentity, utteranceId, senderParty: "tourist" as const, fromLanguage: "fr-FR", toLanguage: "ja-JP", original: "", translated: "", status: "SENT" as const, audioMs: 1000 };
}
describe("Proteção de turno no servidor compartilhado", () => {
  test("falha ao confirmar reprodução não é apresentada como conclusão", async () => {
    const query: any = {
      update: () => query, eq: () => query, neq: () => query, is: () => query,
      in: async () => ({ error: { code: "connection_failed" } }),
    };
    await expect(markPlaybackCompleted({ from: () => query }, "local-only", "B", ["a1"]))
      .rejects.toThrow("playback_confirmation_unavailable");
  });
  test("recusa dois envios simultâneos sem registrar a fala perdedora", async () => {
    const db = fakeDb();
    const result = await Promise.allSettled([recordUtterance(db, message("A", "a1")), recordUtterance(db, message("B", "b1"))]);
    expect(result.filter(r => r.status === "fulfilled")).toHaveLength(1);
    expect(db.rows).toHaveLength(1);
  });
  test("reenvio do mesmo identificador é idempotente, mas novo áudio do mesmo lado aguarda", async () => {
    const db = fakeDb();
    await recordUtterance(db, message("A", "a1"));
    expect((await recordUtterance(db, message("A", "a1"))).seq).toBe(1);
    db.rows[0]!['status'] = 'TRANSLATED';
    db.rows[0]!['playback_completed_at'] = new Date().toISOString();
    await expect(recordUtterance(db, message("A", "a2"))).rejects.toThrow('conversation_turn_wait');
    expect((await recordUtterance(db, message("B", "b1"))).seq).toBe(2);
    expect(db.rows).toHaveLength(2);
  });
  test("não aceita resposta enquanto o áudio recebido ainda não terminou", async () => {
    const db = fakeDb();
    await recordUtterance(db, message("A", "a1"));
    db.rows[0]!['status'] = 'TRANSLATED';
    await expect(recordUtterance(db, message("B", "b1"))).rejects.toThrow('conversation_turn_wait');
    expect(db.rows).toHaveLength(1);
  });
});
