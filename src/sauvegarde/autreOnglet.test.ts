import { describe, expect, it } from "vitest";
import { type Canal, surveillerAutresOnglets } from "./autreOnglet";

/** Des canaux reliés entre eux comme des BroadcastChannel : un message va à tous les autres, pas à l'émetteur. */
function creerReseau() {
  const canaux: Canal[] = [];
  return (): Canal => {
    const canal: Canal = {
      onmessage: null,
      postMessage(message) {
        for (const autre of canaux) if (autre !== canal) autre.onmessage?.({ data: message });
      },
    };
    canaux.push(canal);
    return canal;
  };
}

describe("deux onglets sur la même partie", () => {
  it("un onglet seul n'est jamais remplacé", () => {
    const brancher = creerReseau();
    let remplacements = 0;
    surveillerAutresOnglets(() => remplacements++, brancher());
    expect(remplacements).toBe(0);
  });

  it("le plus récent garde la main, le plus ancien est prévenu", () => {
    const brancher = creerReseau();
    const prevenus: string[] = [];
    surveillerAutresOnglets(() => prevenus.push("ancien"), brancher());
    surveillerAutresOnglets(() => prevenus.push("recent"), brancher());
    expect(prevenus).toEqual(["ancien"]);
  });

  it("un onglet n'est prévenu qu'une fois, même si d'autres s'ouvrent ensuite", () => {
    const brancher = creerReseau();
    const prevenus: string[] = [];
    surveillerAutresOnglets(() => prevenus.push("premier"), brancher());
    surveillerAutresOnglets(() => prevenus.push("deuxieme"), brancher());
    surveillerAutresOnglets(() => prevenus.push("troisieme"), brancher());
    expect(prevenus).toEqual(["premier", "deuxieme"]);
  });

  it("ignore les messages qui ne sont pas une ouverture", () => {
    const brancher = creerReseau();
    let remplacements = 0;
    surveillerAutresOnglets(() => remplacements++, brancher());
    brancher().postMessage("autre chose");
    expect(remplacements).toBe(0);
  });

  it("ne fait rien sans canal", () => {
    expect(() => surveillerAutresOnglets(() => undefined, null)).not.toThrow();
  });
});
