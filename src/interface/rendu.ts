import Decimal from "break_eternity.js";
import { AMELIORATIONS, type Amelioration, type Effet } from "../contenu/ameliorations";
import { type Generateur, generateurParId } from "../contenu/generateurs";
import { generateursEnJeu } from "../noyau/catalogue";
import { perte, valeurClic } from "../noyau/actions";
import { estDisponible, peutAcheterAmelioration } from "../noyau/ameliorations";
import { type EtatJeu, quantite } from "../noyau/etat";
import {
  coutLot,
  estVisible,
  maxAchetable,
  peutAcheter,
  prochainPalier,
  productionParSeconde,
  productionUnitaire,
} from "../noyau/materiel";
import { basePaliers } from "../noyau/prestige";
import { creer, desactiver, ecrire, element, facteur, montrer } from "./dom";
import { formater } from "./format";

export interface Actions {
  entrainer: () => void;
  acheter: (gen: Generateur, n: number) => void;
  acheterAmelioration: (amelioration: Amelioration) => void;
}

/** Combien d'exemplaires un clic achète. Réglage d'interface, non sauvegardé. */
type ModeAchat = "1" | "10" | "max";

function decrireEffet(effet: Effet): string {
  switch (effet.type) {
    case "generateur": {
      const cible = generateurParId(effet.cible);
      return `${cible?.nom ?? effet.cible} : production ×${facteur.format(effet.facteur)}`;
    }
    case "clic":
      return `Clic ×${facteur.format(effet.facteur)}`;
    case "clic-production":
      return `Chaque clic rapporte aussi ${facteur.format(effet.part * 100)} % de la production par seconde`;
    case "global":
      return `Toute la production ×${facteur.format(effet.facteur)}`;
  }
}

// --- Matériel ---

interface LigneMateriel {
  gen: Generateur;
  item: HTMLLIElement;
  bouton: HTMLButtonElement;
  quantite: HTMLElement;
  production: HTMLElement;
  cout: HTMLElement;
}

function creerLigneMateriel(gen: Generateur, surAchat: () => void): LigneMateriel {
  const item = creer("li", "ligne-materiel");
  item.hidden = true;

  const bouton = creer("button", "carte generateur");
  bouton.type = "button";
  bouton.addEventListener("click", surAchat);

  const entete = creer("span", "entete");
  const nombre = creer("span", "quantite", "0");
  entete.append(creer("span", "nom", gen.nom), nombre);

  const pied = creer("span", "pied");
  const production = creer("span", "production");
  const cout = creer("span", "cout");
  pied.append(production, cout);

  bouton.append(entete, creer("span", "description", gen.description), pied);
  item.append(bouton);
  return { gen, item, bouton, quantite: nombre, production, cout };
}

// --- Améliorations ---

interface LigneAmelioration {
  amelioration: Amelioration;
  item: HTMLLIElement;
  bouton: HTMLButtonElement;
}

function creerLigneAmelioration(amelioration: Amelioration, surAchat: () => void): LigneAmelioration {
  const item = creer("li", "ligne-amelioration");
  item.hidden = true;

  const bouton = creer("button", "carte amelioration");
  bouton.type = "button";
  bouton.addEventListener("click", surAchat);

  const entete = creer("span", "entete");
  entete.append(
    creer("span", "nom", amelioration.nom),
    creer("span", "cout", `${formater(new Decimal(amelioration.cout), "cout")} Calcul`),
  );

  bouton.append(
    entete,
    creer("span", "effet", decrireEffet(amelioration.effet)),
    creer("span", "description", amelioration.description),
  );
  item.append(bouton);
  return { amelioration, item, bouton };
}

/** Prépare l'affichage et retourne la fonction à appeler pour le rafraîchir. */
export function creerRendu(etat: EtatJeu, actions: Actions): () => void {
  const calcul = element("calcul");
  const ligneDebit = element("ligne-debit");
  const parSeconde = element("par-seconde");
  const affichagePerte = element("perte");
  const gainClic = element("gain-clic");
  const sectionMateriel = element("materiel");
  const sectionAmeliorations = element("ameliorations");
  const compteAmeliorations = element("compte-ameliorations");
  const aucuneAmelioration = element("aucune-amelioration");

  const affichageCycle = element("cycle");
  element("version").textContent = `v${__VERSION__}`;
  const zoneClic = element("zone-clic");
  const mouvementReduit = window.matchMedia("(prefers-reduced-motion: reduce)");

  /** Le « +1 » qui s'envole du bouton. Purement décoratif, limité en nombre. */
  const envol = (texte: string) => {
    if (mouvementReduit.matches || zoneClic.childElementCount > 12) return;
    const el = creer("span", "envol", texte);
    el.setAttribute("aria-hidden", "true");
    el.style.setProperty("--dx", `${Math.round((Math.random() - 0.5) * 120)}px`);
    el.addEventListener("animationend", () => el.remove());
    zoneClic.append(el);
  };

  element("entrainer").addEventListener("click", () => {
    envol(`+${formater(valeurClic(etat), "debit")}`);
    actions.entrainer();
  });

  /** Le titre de l'onglet suit le Calcul, au plus une fois par seconde. */
  let dernierTitre = 0;
  const actualiserTitre = () => {
    const maintenant = Date.now();
    if (maintenant - dernierTitre < 1000) return;
    dernierTitre = maintenant;
    const titre = etat.calculTotal.gt(0) ? `${formater(etat.calcul)} Calcul · ÉPOQUES` : "ÉPOQUES";
    if (document.title !== titre) document.title = titre;
  };

  // --- Mode d'achat ×1 / ×10 / ×max ---
  let mode: ModeAchat = "1";
  const boutonsMode = [...document.querySelectorAll<HTMLButtonElement>("#modes-achat button")];
  /** Nombre d'exemplaires qu'un clic achèterait maintenant (au moins 1, pour afficher un prix). */
  const lot = (gen: Generateur): number => {
    if (mode === "1") return 1;
    if (mode === "10") return 10;
    return Math.max(1, maxAchetable(gen, quantite(etat, gen.id), etat.calcul, etat));
  };

  // Les lignes de matériel se créent à la demande : la liste des substrats n'a pas de fin.
  const listeMateriel = element("liste-materiel");
  const lignesMateriel = new Map<string, LigneMateriel>();
  const ligneMateriel = (gen: Generateur): LigneMateriel => {
    let ligne = lignesMateriel.get(gen.id);
    if (!ligne) {
      ligne = creerLigneMateriel(gen, () => {
        const avant = quantite(etat, gen.id);
        actions.acheter(gen, lot(gen));
        // Bref éclat sur la carte si l'achat a eu lieu. On retire puis on remet la classe pour relancer l'animation.
        const carte = lignesMateriel.get(gen.id)?.bouton;
        if (carte && quantite(etat, gen.id) > avant) {
          carte.classList.remove("eclat");
          void carte.offsetWidth;
          carte.classList.add("eclat");
        }
      });
      lignesMateriel.set(gen.id, ligne);
      listeMateriel.append(ligne.item);
    }
    return ligne;
  };

  const lignesAmeliorations = AMELIORATIONS.map((amelioration) =>
    creerLigneAmelioration(amelioration, () => actions.acheterAmelioration(amelioration)),
  );
  element("liste-ameliorations").append(...lignesAmeliorations.map((ligne) => ligne.item));

  const rafraichir = () => {
    const production = productionParSeconde(etat);
    ecrire(calcul, formater(etat.calcul));
    ecrire(parSeconde, formater(production, "debit"));
    montrer(ligneDebit, production.gt(0));
    ecrire(affichagePerte, perte(etat).toFixed(4));
    ecrire(gainClic, `+${formater(valeurClic(etat), "debit")} par clic`);
    const cycle = `cycle ${etat.reentrainements + 1}`;
    const ere = etat.changements > 0 ? `ère ${etat.changements + 1} · ${cycle}` : cycle;
    ecrire(affichageCycle, etat.profondeur > 0 ? `profondeur ${etat.profondeur} · ${ere}` : ere);
    actualiserTitre();
    const base = basePaliers(etat);

    let materielVisible = false;
    const enJeu = generateursEnJeu(etat);
    const idsEnJeu = new Set(enJeu.map((gen) => gen.id));
    // Après un Réentraînement ou un import, des lignes de substrats peuvent ne plus avoir lieu d'être.
    for (const [id, ligne] of lignesMateriel) {
      if (!idsEnJeu.has(id)) montrer(ligne.item, false);
    }
    for (const gen of enJeu) {
      const visible = estVisible(etat, gen);
      // Une ligne n'est créée que lorsqu'elle doit s'afficher pour la première fois.
      if (!visible && !lignesMateriel.has(gen.id)) continue;
      const ligne = ligneMateriel(gen);
      montrer(ligne.item, visible);
      if (!visible) continue;
      materielVisible = true;

      const possedes = quantite(etat, ligne.gen.id);
      const n = lot(ligne.gen);
      const prix = `${formater(coutLot(ligne.gen, possedes, n, etat), "cout")} Calcul`;
      ecrire(ligne.quantite, String(possedes));
      ecrire(ligne.cout, mode === "1" ? prix : `×${n} : ${prix}`);
      ecrire(
        ligne.production,
        `+${formater(productionUnitaire(etat, ligne.gen), "debit")} / s chacun · ×${base} à ${prochainPalier(possedes)}`,
      );
      desactiver(ligne.bouton, !peutAcheter(etat, ligne.gen, n));
    }
    montrer(sectionMateriel, materielVisible);

    let disponibles = 0;
    for (const ligne of lignesAmeliorations) {
      const disponible = estDisponible(etat, ligne.amelioration);
      montrer(ligne.item, disponible);
      if (!disponible) continue;
      disponibles++;
      desactiver(ligne.bouton, !peutAcheterAmelioration(etat, ligne.amelioration));
    }
    const acquises = etat.ameliorations.size;
    montrer(sectionAmeliorations, disponibles > 0 || acquises > 0);
    montrer(aucuneAmelioration, disponibles === 0);
    ecrire(compteAmeliorations, `${acquises} / ${AMELIORATIONS.length} acquises`);
  };

  for (const bouton of boutonsMode) {
    bouton.addEventListener("click", () => {
      mode = bouton.dataset.mode as ModeAchat;
      for (const autre of boutonsMode) autre.setAttribute("aria-pressed", String(autre === bouton));
      rafraichir();
    });
  }

  return rafraichir;
}
