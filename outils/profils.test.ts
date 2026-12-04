import { describe, expect, it } from "vitest";
import { mesurer, type Profil, PROFILS } from "./profils";

const MINUTE = 60;
const HEURE = 3600;

function profil(id: string): Profil {
  const trouve = PROFILS.find((candidat) => candidat.id === id);
  if (!trouve) throw new Error(`Profil inconnu : ${id}`);
  return trouve;
}

/**
 * Garde-fous de rythme par profil de joueur, mesurés avec les règles de la 1.9.3, puis revus pour la 2.0.0 (premier univers un peu plus court).
 * Si l'un casse après un changement de règle, c'est voulu ou c'est une régression : dans les deux cas,
 * relancer `npm run mesurer` et corriger le chiffre en connaissance de cause.
 */
describe("rythme par profil", () => {
  it("le débutant (3 min par heure, onglet fermé) peut réentraîner à sa quatrième visite", { timeout: 60_000 }, () => {
    const mesure = mesurer(profil("debutant"), { graine: 1, dureeMax: 6 * HEURE, profondeurVisee: 1 });
    expect(mesure.premierReentrainement).not.toBeNull();
    // Visites à 0 h, 1 h, 2 h et 3 h : la quatrième se termine à 3 h 03.
    expect(mesure.premierReentrainement!).toBeLessThanOrEqual(3 * HEURE + 3 * MINUTE);
  });

  it("le joueur toujours présent descend pour la première fois entre 1 h 20 et 2 h 30", { timeout: 180_000 }, () => {
    const mesure = mesurer(profil("acharne"), { graine: 1, dureeMax: 4 * HEURE, profondeurVisee: 1 });
    expect(mesure.profondeur).toBe(1);
    const [premier] = mesure.univers;
    expect(premier.duree).toBeGreaterThan(1 * HEURE + 20 * MINUTE);
    expect(premier.duree).toBeLessThan(2 * HEURE + 30 * MINUTE);
    expect(mesure.premierReentrainement!).toBeGreaterThan(25 * MINUTE);
    expect(mesure.premierReentrainement!).toBeLessThan(45 * MINUTE);
    // Jeu ouvert, la production ne s'arrête jamais plus que le temps du tout premier achat.
    expect(premier.plusLonguePanne).toBeLessThanOrEqual(5);
  });
});
