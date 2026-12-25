import { describe, expect, test } from "vitest";
import { QUICK_HELP_ITEMS, TOURISTTALK_JOURNEYS } from "./touristtalk-journeys";

describe("PagCar Guia — TouristTalk Jornadas Guiadas v1", () => {
  test("contém as 7 jornadas guiadas em ordem e o bloco 8 de ajuda rápida", () => {
    expect(TOURISTTALK_JOURNEYS).toHaveLength(7);
    expect(TOURISTTALK_JOURNEYS.map((j) => j.number)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(QUICK_HELP_ITEMS.length).toBeGreaterThanOrEqual(6);
  });

  test("toda etapa possui título, texto e roteiro de voz não vazios", () => {
    for (const journey of TOURISTTALK_JOURNEYS) {
      expect(journey.steps.length).toBeGreaterThan(0);
      for (const step of journey.steps) {
        expect(step.title.trim().length).toBeGreaterThan(3);
        expect(step.body.trim().length).toBeGreaterThan(10);
        expect(step.voiceText.trim().length).toBeGreaterThan(10);
      }
    }
    for (const item of QUICK_HELP_ITEMS) {
      expect(item.question.trim().length).toBeGreaterThan(5);
      expect(item.answer.trim().length).toBeGreaterThan(10);
      expect(item.voiceText.trim().length).toBeGreaterThan(10);
    }
  });
});
