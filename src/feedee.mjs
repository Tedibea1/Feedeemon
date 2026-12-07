import { statsForLevel } from './class-profiles.mjs';

// Le catalogue définira les espèces indépendamment des six profils de classe.
// Les identifiants de compétence correspondent aux spéciaux historiques.
export function createFeedee({ id, species, level = 1 }) {
  if (typeof id !== 'string' || !id.trim()) throw new TypeError('Identifiant individuel requis');
  if (!species || !['id','name','classId','specialId'].every(key =>
    typeof species[key] === 'string' && species[key].trim())) {
    throw new TypeError('Fiche de personnage incomplète');
  }
  const { maxHp, ...stats } = statsForLevel(species.classId, level);
  return {
    id, speciesId: species.id, name: species.name,
    classId: species.classId, specialId: species.specialId,
    illustration: species.illustration ?? null,
    level, xp: 0, stats, maxHp, hp: maxHp, energy: 100, injuredUntil: 0
  };
}

// Le moteur de BELIMON utilise classId pour choisir le spécial.
// Cette conversion est limitée à la frontière du moteur historique.
export function toCombatant(feedee, combat) {
  if (!combat?.SPECIALS || !Object.hasOwn(combat.SPECIALS, feedee.specialId)) {
    throw new RangeError('Compétence spéciale inconnue du moteur historique');
  }
  return {
    ...feedee,
    classId: feedee.specialId,
    stats: { ...feedee.stats }
  };
}

// Seuls les PV et l'énergie issus du duel sont persistés ici.
// Ni le spécial ni la classe statistique ne peuvent être écrasés par le moteur.
export function applyCombatant(feedee, combatant) {
  if (combatant?.id !== feedee.id) throw new RangeError('Combattante incorrecte');
  if (!Number.isFinite(combatant.hp) || !Number.isFinite(combatant.energy)) {
    throw new RangeError('Résultat de combat invalide');
  }
  return {
    ...feedee,
    hp: Math.max(0, Math.min(feedee.maxHp, Math.round(combatant.hp))),
    energy: Math.max(0, Math.min(100, combatant.energy))
  };
}
