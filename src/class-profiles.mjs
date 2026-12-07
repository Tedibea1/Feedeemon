// Profils bruts des six premiers personnages de BELIMON (js/game.js, HERO_CLASSES).
// La correspondance archétype/personnage est à confirmer avant l'intégration finale.
// Progression linéaire validée : 0,60 au niveau 1, +0,20 par niveau.
export const CLASS_PROFILES = Object.freeze(Object.fromEntries([
  ['assassin', 'griffeuse', 20, 30, 10, 110],
  ['guerrier', 'epeiste', 30, 10, 20, 120],
  ['tank', 'bagarreuse', 20, 10, 30, 160],
  ['mage', 'archere_arcanique', 40, 10, 10, 100],
  ['sorciere', 'occultiste', 10, 30, 20, 100],
  ['soigneuse', 'pretresse', 20, 20, 20, 130]
].map(([id, sourceId, force, rapidite, constitution, maxHp]) =>
  [id, Object.freeze({sourceId, force, rapidite, constitution, maxHp})])));

export function statsForCoefficient(classId, coefficient) {
  if (!Object.hasOwn(CLASS_PROFILES, classId)) throw new RangeError('Classe inconnue');
  if (!Number.isFinite(coefficient) || coefficient <= 0) throw new RangeError('Coefficient invalide');
  const profile = CLASS_PROFILES[classId];
  const stats = Object.fromEntries(['force','rapidite','constitution','maxHp'].map(
    key => [key, Math.max(1, Math.round(profile[key] * coefficient))]
  ));
  if (!Object.values(stats).every(Number.isSafeInteger)) throw new RangeError('Limite numérique JavaScript');
  return stats;
}

export function coefficientForLevel(level) {
  if (!Number.isSafeInteger(level) || level < 1) throw new RangeError('Niveau invalide');
  return (level + 2) / 5;
}

export function statsForLevel(classId, level) {
  return statsForCoefficient(classId, coefficientForLevel(level));
}
