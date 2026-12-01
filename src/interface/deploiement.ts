import Decimal from "break_eternity.js";
import { type EffetRecherche, type Recherche, RECHERCHES } from "../contenu/recherches";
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
      return `Intuitions du prochain Réentraînement ×${facteur.format(effet.facteur)}`;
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

  return () => {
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

    ecrire(compte, `${etat.recherches.size} / ${RECHERCHES.length} menées`);
    for (const ligne of lignes) {
      const acquise = possedeRecherche(etat, ligne.recherche);
      ligne.bouton.classList.toggle("acquis", acquise);
      desactiver(ligne.bouton, !acquise && !peutAcheterRecherche(etat, ligne.recherche));
      ecrire(ligne.statut, acquise ? "Menée" : `${formater(new Decimal(ligne.recherche.cout), "cout")} Données`);
    }
  };
}
