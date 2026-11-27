import { describe, expect, it } from "vitest";
import { FINAL_LETTER, JARS, PLAY_GOAL, SWARM_PER_JAR, allOpened, canReadFinal, pointerForce, type JarId } from "@/components/days/day19-luciernagas";

describe("día 19 frascos de luciérnagas", () => {
  it("hay cinco frascos con frase romántica propia", () => {
    expect(JARS).toHaveLength(5);
    expect(new Set(JARS.map((j) => j.phrase)).size).toBe(5);
  });
  it("cientos de luciérnagas al abrir los cinco", () => {
    expect(SWARM_PER_JAR * JARS.length).toBeGreaterThanOrEqual(300);
  });
  it("el mensaje final solo aparece con todos abiertos y tras jugar con el enjambre", () => {
    const four = new Set<JarId>(["dorado", "ambar", "turquesa", "lavanda"]);
    expect(canReadFinal(four, PLAY_GOAL * 2)).toBe(false);
    const all = new Set<JarId>(JARS.map((j) => j.id));
    expect(allOpened(all)).toBe(true);
    expect(canReadFinal(all, PLAY_GOAL - 1)).toBe(false);
    expect(canReadFinal(all, PLAY_GOAL)).toBe(true);
  });
  it("las luciérnagas lejanas no reaccionan y las cercanas se atraen", () => {
    expect(pointerForce(300, 0, 200).fx).toBe(0);
    expect(pointerForce(100, 0, 200).fx).toBeGreaterThan(0);
  });
  it("carta final exacta y sin emojis", () => {
    expect(FINAL_LETTER).toBe("Hay personas que pasan por la vida y otras que, como las luciérnagas en medio de la noche, logran que hasta la oscuridad más profunda se vea hermosa. Gracias por ser esa luz en mis días.");
    for (const t of [FINAL_LETTER, ...JARS.map((j) => j.phrase)]) expect(/\p{Extended_Pictographic}/u.test(t)).toBe(false);
  });
});
