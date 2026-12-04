import Decimal from "break_eternity.js";
import type { Dilemme, EffetChoix, Option } from "../contenu/dilemmes";
import { type EffetRecherche, type Recherche, RECHERCHES } from "../contenu/recherches";
import { dilemmeEnAttente, dilemmesTranches, prochainDilemme } from "../noyau/dilemmes";
import {
  confianceParSeconde,
  COUT_DEPLOIEMENT,
  deploiementVisible,
  donneesParSeconde,
  FACTEUR_SUBVENTION,
  multiplicateurDonnees,
  peutAcheterRecherche,
  peutDeployer,
  possedeRecherche,
  prochaineSubvention,
  subventionsObtenues,
} from "../noyau/deploiement";
import type { EtatJeu } from "../noyau/etat";
import { creer, desactiver, ecrire, element, facteur, montrer } from "./dom";
import { formater } from "./format";

export interface ActionsDeploiement {
  deployer: () => void;
  acheterRecherche: (recherche: Recherche) => void;
  choisir: (dilemme: Dilemme, option: Option) => void;
}

const DELAI_CONFIRMATION_MS = 4000;

const NOMS_EFFETS: Record<EffetChoix["type"], string> = {
  donnees: "Données collectées",
  confiance: "Confiance gagnée",
  production: "Toute la production",
  intuitions: "Intuitions gagnées",
};

function decrireChoix(option: Option): string {
  return option.effets.map((effet) => `${NOMS_EFFETS[effet.type]} ×${facteur.format(effet.facteur)}`).join(" · ");
}

function decrireEffet(effet: EffetRecherche): string {
  switch (effet.type) {
    case "donnees":
      return `Données collectées ×${facteur.format(effet.facteur)}`;
    case "confiance":
      return `Confiance gagnée ×${facteur.format(effet.facteur)}`;
    case "production":
      return `Toute la production ×${facteur.format(effet.facteur)}`;
    case "intuitions":
      return `Intuitions de chaque Réentraînement ×${facteur.format(effet.facteur)} jusqu'au Changement de paradigme`;
  }
}

interface LigneRecherche {
  recherche: Recherche;
  bouton: HTMLButtonElement;
  statut: HTMLElement;
}

/** Prépare le panneau Déploiement (acte III) et retourne sa fonction de rafraîchissement. */
export function creerPanneauDeploiement(etat: EtatJeu, actions: ActionsDeploiement): () => void {
  const section = element("deploiement");
  const avant = element("avant-deploiement");
  const apres = element("apres-deploiement");
  const boutonDeployer = element<HTMLButtonElement>("deployer");
  const solde = element("solde-donnees");
  const etatDonnees = element("etat-donnees");
  const etatConfiance = element("etat-confiance");
  const compte = element("compte-recherches");

  boutonDeployer.textContent = `Mettre GRAINE en ligne (${formater(new Decimal(COUT_DEPLOIEMENT), "cout")} Calcul)`;
  boutonDeployer.addEventListener("click", actions.deployer);

  const lignes: LigneRecherche[] = [];
  const liste = element("liste-recherches");
  for (const recherche of RECHERCHES) {
    const item = creer("li", "ligne-recherche");
    const bouton = creer("button", "carte recherche");
    bouton.type = "button";
    bouton.addEventListener("click", () => actions.acheterRecherche(recherche));

    const entete = creer("span", "entete");
    const statut = creer("span", "cout");
    entete.append(creer("span", "nom", recherche.nom), statut);
    bouton.append(
      entete,
      creer("span", "effet", decrireEffet(recherche.effet)),
      creer("span", "description", recherche.description),
    );
    item.append(bouton);
    liste.append(item);
    lignes.push({ recherche, bouton, statut });
  }

  // --- Dilemmes ---
  const blocDilemme = element("dilemme");
  const titreDilemme = element("titre-dilemme");
  const situation = element("situation-dilemme");
  const options = element("options-dilemme");
  const choixFaits = element("choix-faits");
  const prochain = element("prochain-dilemme");

  // Une réponse est définitive pour l'univers : deux clics sur la même carte.
  let armee: string | null = null;
  let minuterie: ReturnType<typeof setTimeout> | undefined;
  const desarmer = () => {
    clearTimeout(minuterie);
    armee = null;
  };

  /** Les cartes ne sont refaites que lorsque le dilemme affiché ou la carte armée change. */
  const afficherDilemme = (dilemme: Dilemme | undefined) => {
    montrer(blocDilemme, dilemme !== undefined);
    const cle = dilemme ? `${dilemme.id}|${armee ?? ""}` : "";
    if (options.dataset.cle === cle) return;
    options.dataset.cle = cle;
    options.replaceChildren();
    if (!dilemme) return;

    ecrire(titreDilemme, dilemme.nom);
    ecrire(situation, dilemme.situation);
    for (const option of dilemme.options) {
      const item = creer("li", "ligne-option");
      const carte = creer("button", "carte option");
      carte.type = "button";
      const entete = creer("span", "entete");
      entete.append(
        creer("span", "nom", option.nom),
        creer("span", "cout", armee === option.id ? "Cliquer encore pour répondre" : ""),
      );
      carte.append(entete, creer("span", "effet", decrireChoix(option)), creer("span", "description", option.description));
      carte.setAttribute("aria-pressed", String(armee === option.id));
      carte.addEventListener("click", () => {
        if (armee !== option.id) {
          desarmer();
          armee = option.id;
          minuterie = setTimeout(() => {
            desarmer();
            rafraichir();
          }, DELAI_CONFIRMATION_MS);
          rafraichir();
          // Les cartes viennent d'être refaites : on rend le focus à celle qui est armée.
          options.querySelector<HTMLElement>("[aria-pressed='true']")?.focus();
          return;
        }
        desarmer();
        actions.choisir(dilemme, option);
      });
      item.append(carte);
      options.append(item);
    }
  };

  const afficherChoixFaits = () => {
    const tranches = dilemmesTranches(etat);
    const cle = tranches.map(({ dilemme, option }) => `${dilemme.id}:${option.id}`).join("|");
    montrer(choixFaits, tranches.length > 0);
    if (choixFaits.dataset.cle === cle) return;
    choixFaits.dataset.cle = cle;
    choixFaits.replaceChildren(
      ...tranches.map(({ dilemme, option }) => {
        const item = creer("li", "loi");
        item.append(
          creer("span", "nom", `${dilemme.nom} : ${option.nom.charAt(0).toLowerCase()}${option.nom.slice(1)}`),
          creer("span", "description", decrireChoix(option)),
        );
        return item;
      }),
    );
  };

  const rafraichir = () => {
    montrer(section, deploiementVisible(etat));
    if (section.hidden) return;

    montrer(avant, !etat.deploye);
    montrer(apres, etat.deploye);
    if (!etat.deploye) {
      ecrire(solde, "");
      desactiver(boutonDeployer, !peutDeployer(etat));
      return;
    }

    ecrire(solde, `${formater(etat.donnees)} Données`);
    ecrire(
      etatDonnees,
      `+${formater(donneesParSeconde(etat), "debit")} Données / s, fournies par le matériel lourd. ` +
        `Celles que tu détiens multiplient ta production par ${facteur.format(multiplicateurDonnees(etat))} : ` +
        `les dépenser en Recherche fait baisser ce bonus.`,
    );
    const subventions = subventionsObtenues(etat);
    ecrire(
      etatConfiance,
      `Confiance : ${formater(new Decimal(etat.confiance))} (+${facteur.format(confianceParSeconde(etat) * 60)} / min). ` +
        `${subventions} subvention${subventions < 2 ? "" : "s"} obtenue${subventions < 2 ? "" : "s"}, ` +
        `soit une production ×${facteur.format(FACTEUR_SUBVENTION ** subventions)}. ` +
        `Prochaine à ${prochaineSubvention(etat)} de Confiance.`,
    );

    const enAttente = dilemmeEnAttente(etat);
    if (!enAttente) desarmer();
    afficherDilemme(enAttente);
    afficherChoixFaits();
    const aVenir = enAttente ? undefined : prochainDilemme(etat);
    montrer(prochain, aVenir !== undefined);
    if (aVenir) ecrire(prochain, `Une question se posera à ${aVenir.confiance} de Confiance.`);

    ecrire(compte, `${etat.recherches.size} / ${RECHERCHES.length} menées`);
    for (const ligne of lignes) {
      const acquise = possedeRecherche(etat, ligne.recherche);
      ligne.bouton.classList.toggle("acquis", acquise);
      desactiver(ligne.bouton, !acquise && !peutAcheterRecherche(etat, ligne.recherche));
      ecrire(ligne.statut, acquise ? "Menée" : `${formater(new Decimal(ligne.recherche.cout), "cout")} Données`);
    }
  };

  return rafraichir;
}
