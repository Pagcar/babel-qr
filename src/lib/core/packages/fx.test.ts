import { describe, expect, test } from "vitest";
import { convertBrlCentsWithFloor } from "./fx.server";

describe("fx automatic pricing with floor", () => {
  test("converte BRL com arredondamento limpo de 50 centavos quando acima do piso", () => {
    // R$ 30,00 (3000) * 0.45 = 1350 -> 1350 > piso 1200
    expect(convertBrlCentsWithFloor(3000, 0.45, 1200)).toBe(1350);
    // R$ 30,00 (3000) * 0.41 = 1230 -> arredonda para cima em 50 = 1250
    expect(convertBrlCentsWithFloor(3000, 0.41, 1200)).toBe(1250);
  });

  test("respeita o piso de margem quando câmbio resulta abaixo do mínimo", () => {
    // R$ 30,00 * 0.17 = 510 -> abaixo do piso de margem US$ 12,00 (1200)
    expect(convertBrlCentsWithFloor(3000, 0.17, 1200)).toBe(1200);
  });

  test("faz fallback seguro para o piso do banco se a taxa estiver indisponível", () => {
    expect(convertBrlCentsWithFloor(3000, undefined, 1200)).toBe(1200);
    expect(convertBrlCentsWithFloor(3000, 0, 1200)).toBe(1200);
  });
});
