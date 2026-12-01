const INTERVALLE_MS = 100;

/**
 * Boucle à pas de temps variable : on mesure le temps réel écoulé entre deux ticks
 * au lieu de compter les ticks, car le navigateur ralentit les minuteries
 * des onglets en arrière-plan.
 * Retourne une fonction d'arrêt.
 */
export function demarrerBoucle(surTick: (dtSecondes: number) => void): () => void {
  let dernier = performance.now();
  const id = setInterval(() => {
    const maintenant = performance.now();
    const dt = (maintenant - dernier) / 1000;
    dernier = maintenant;
    surTick(dt);
  }, INTERVALLE_MS);
  return () => clearInterval(id);
}
