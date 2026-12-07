import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { coefficientForLevel, statsForLevel, CLASS_PROFILES } from '../src/class-profiles.mjs';
import { createFeedee, toCombatant, applyCombatant } from '../src/feedee.mjs';

const window = {};
runInNewContext(readFileSync(new URL('../reference/belimon/js/combat.js', import.meta.url), 'utf8'), {window});
const combat = window.TDWCombat;
const make = (specialId, level = 1) => createFeedee({id: specialId, level, species: {
  id: specialId, name: specialId, classId: 'assassin', specialId
}});

test('coefficient linéaire et niveaux invalides', () => {
  for (const [level, expected] of [[1, .6], [2, .8], [3, 1], [100, 20.4], [1000, 200.4]]) {
    assert.equal(coefficientForLevel(level), expected);
  }
  for (const level of [0, -1, 1.5, Infinity, NaN]) assert.throws(() => coefficientForLevel(level));
});
test('six classes et statistiques au niveau 1', () => {
  assert.equal(Object.keys(CLASS_PROFILES).length, 6);
  assert.deepEqual(statsForLevel('assassin', 1), {force:12, rapidite:18, constitution:6, maxHp:66});
});
test('Griffeuse et Spectre : mêmes stats, spéciaux distincts', () => {
  const a = make('griffeuse', 7), b = make('spectre', 7);
  assert.deepEqual(a.stats, b.stats);
  assert.equal(a.maxHp, b.maxHp);
  assert.notEqual(a.specialId, b.specialId);
  assert.equal(toCombatant(a, combat).classId, 'griffeuse');
  assert.equal(toCombatant(b, combat).classId, 'spectre');
  assert.equal(a.illustration, null);
  assert.ok(!('morph' in a) && !('rank' in a));
});
test('spécial historique et retour des PV sans écraser la classe', () => {
  const a = make('spectre'), b = make('griffeuse');
  const turn = combat.resolveTurn(toCombatant(a, combat), toCombatant(b, combat), 'special', {}, () => .5, {turn:1, enemyAction:'defend'});
  assert.equal(turn.player.energy, 95);
  assert.ok(turn.effects.player.intangible);
  const updated = applyCombatant(a, turn.player);
  assert.equal(updated.classId, 'assassin');
  assert.equal(updated.specialId, 'spectre');
  assert.equal(updated.hp, turn.player.hp);
  assert.equal(updated.energy, 95);
  assert.throws(() => applyCombatant(a, turn.enemy));
});
