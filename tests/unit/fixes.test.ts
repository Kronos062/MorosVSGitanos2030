import assert from 'node:assert/strict';

// localStorage simulado (en memoria) para ejecutar en Node
const store = new Map<string, string>();
let quotaFull = false;
(globalThis as any).localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => { if (quotaFull) throw new Error('QuotaExceededError'); store.set(k, v); },
  removeItem: (k: string) => { store.delete(k); },
};
import { runRandom } from '../../src/game/random';
import { getMaxAscensionLevel } from '../../src/content/ascension';
import { MONUMENTS } from '../../src/content/monuments';
import { SECRET_DISCOVERIES } from '../../src/content/secretDiscoveries';
import { hasCompleteChronicle, HISPANIA_CHAPTERS } from '../../src/content/hispaniaHistory';
import { distanceToMonument, monumentFootprint, movePastMonument, placeMemoryMonuments } from '../../src/game/memoryRooms';
import { getRoomDoors, mergeRoomDoor } from '../../src/game/sprites/roomDoors';
import { APPROVED_NPC_ART } from '../../src/game/sprites/approvedNpcArt';
import { NARRATIVE_ACHIEVEMENTS } from '../../src/content/narrativeAchievements';
import { ABYSS_DIALOGUE, ABYSS_REVEAL_LINE, ABYSS_WEAPON_REMARKS, getAbyssAudience } from '../../src/content/abyss';
import { MYTHIC_MIN_MAP, MYTHIC_WEAPONS } from '../../src/content/mythicWeapons';
import { generateWeapon, getWeapon } from '../../src/content/weapons';
import { gardenPedestals, isGardenSequenceCorrect, toggleGardenSeal, updateCleanMapStreak, type GardenSeal } from '../../src/game/quietGarden';
import { planVoidCorruption } from '../../src/game/voidCorruption';
import { planSunkenPortal } from '../../src/game/sunkenPortal';
import type { PlayerState, RoomNode } from '../../src/game/types';
import { RunDirector } from '../../src/game/runDirector';
import { pickWorldEvent, WORLD_EVENTS } from '../../src/content/worldEvents';
import { EnemyDirector, EncounterMemory, type DirectorContext } from '../../src/game/enemyDirector';
import { EventDirector, EVENT_DEFS } from '../../src/game/eventDirector';
import { CHESTS, getChest } from '../../src/content/chests';
import { CHARACTERS, getPlayableCharacters } from '../../src/content/characters';
import { ABYSS_WEAPON, KRONOS_ID } from '../../src/content/kronos';
import { BOSSES, ENEMIES, getEnemy, SUNKEN_WARDEN } from '../../src/content/enemies';
import { getBossPhases } from '../../src/content/bosses';
import { beginGroundSlam, groundSlamContains } from '../../src/game/groundSlam';
import { beginTentacleStrike } from '../../src/game/tentacleStrike';
import { beginEyeSweep, eyeSweepAngle, eyeSweepHits } from '../../src/game/eyeSweep';
import { advanceEnemyEvade, EVADE_MOVE, EVADE_TELL, planEnemyEvade } from '../../src/game/enemyEvade';
import { ACHIEVEMENTS, hasCompleteLegacyBuild, trackFiredLegacy } from '../../src/game/achievements';
import { GARDEN_PET_ID, getPet } from '../../src/content/pets';
import { availableAncestralResonances } from '../../src/content/ancestralResonances';
import { ARCHIVE_RELIC, CHANGED_RELICS, DIMENSION_RELICS, ECHO_RELIC, FORGE_RELIC, HOLLOW_SUN_RELIC, ITEMS, LEGACY_RELICS, SUNKEN_RELIC, getItem, getLegacyRelic } from '../../src/content/items';
import { getRelicFamily } from '../../src/content/relicFamilies';
import { dimensionBiome, DIMENSION_ENEMIES, DIMENSION_WARDEN } from '../../src/content/lostDimension';
import { changedWorldBiome, HOLLOW_SUN } from '../../src/content/changedWorld';
import { getLootTable, LootMemory, pickDirectedEquipment, pickDirectedItem, pickDirectedWeapon, rollDirectedQuality, rollLootCategory } from '../../src/game/lootDirector';
import { pickSkillChoices, skillWeight, SKILLS } from '../../src/content/skills';
import { buyUpgrade, changeWallet, discoverRelic, discoverWeapon, drawPet, drawPets, equipPet, exportSaveToJson, importSaveFromJson, loadSave, recordAbyssPassage, recordAbyssAudience, recordAbyssHomecoming, recordMonument, recordRunResult, recordWorldEvent, rescuePet, setActiveAscension, setBinding, switchFaction, writeSave, recordKills } from '../../src/game/persistence';
import { LEGACY_KINDS, LEGACY_LEVEL_MS, newRunProgress, type RunSnapshot } from '../../src/game/runProgress';
import { advanceRangedAim, beginRangedAim, bossVolleyAngles, isRangedAimLocked, neonBeatAngles, plasmaFanAngles, rangedStep } from '../../src/game/rangedCombat';
import { SECRET_PET_ART } from '../../src/game/sprites/secretPets';
import { blackjackPayout, blackjackResult, finishDealer, handScore, roulettePayout, shuffledDeck } from '../../src/game/casino';
import { PET_BATCH_SIZE, PET_DUPLICATE_REFUND, PET_GACHA_POOL, PET_GACHA_TOTAL, PET_ROLL_PRICE, UPGRADES, upgradeCost } from '../../src/game/lobbyEconomy';

{
  const start = importSaveFromJson('{"gold":45}')!;
  const ordinary = discoverRelic(start, 'item_vital_amplifier');
  assert.equal(ordinary.progress.achievements.secret_first_find, undefined);
  const first = discoverRelic(ordinary, SECRET_DISCOVERIES[0].relic.id);
  assert.equal(first.progress.achievements.secret_first_find, true);
  assert.equal(first.progress.achievements.secret_collection, undefined);
  assert.equal(discoverRelic(first, SECRET_DISCOVERIES[0].relic.id), first);
  const full = SECRET_DISCOVERIES.reduce((save, { relic }) => discoverRelic(save, relic.id), first);
  assert.equal(full.progress.achievements.secret_collection, true);
  const older = importSaveFromJson(JSON.stringify({ gold: 45, relics: full.relics }))!;
  assert.equal(older.progress.achievements.secret_first_find, true);
  assert.equal(older.progress.achievements.secret_collection, true);
  store.clear();
}

{
  const profile = importSaveFromJson('{"gold":0}')!;
  const discovered = discoverRelic(discoverRelic(profile, ECHO_RELIC.id), ARCHIVE_RELIC.id);
  const loaded = importSaveFromJson(exportSaveToJson(discovered))!;
  assert.equal(loaded.relics[ECHO_RELIC.id], true);
  assert.equal(loaded.relics[ARCHIVE_RELIC.id], true);
  assert.equal(loaded.progress.achievements.secret_first_find, true);
  assert.equal(discoverRelic(loaded, ECHO_RELIC.id), loaded);
  assert.equal(discoverRelic(loaded, ARCHIVE_RELIC.id), loaded);
  store.clear();
}

{
  const room = { x: 100, y: 200, w: 400, h: 300 };
  const straight = { x: 500, y: 320, w: 160, h: 60 };
  const elbow = { x: 100, y: 320, w: 560, h: 60 };
  const open = getRoomDoors(straight, room, true);
  assert.deepEqual(open, [{ vertical: false, center: 350, edge: 500, width: 60, open: true }]);
  assert.deepEqual(getRoomDoors(elbow, room, true), open);
  const [closed] = getRoomDoors({ ...elbow, y: 310, h: 80 }, room, false);
  assert.equal(mergeRoomDoor(closed, open[0]), open[0]);
  assert.equal(mergeRoomDoor(open[0], closed), open[0]);
  assert.deepEqual(getRoomDoors({ x: 270, y: 70, w: 60, h: 430 }, room, true),
    [{ vertical: true, center: 300, edge: 200, width: 60, open: true }]);
}

{
  const context = {
    asKronos: false, revealed: false, lastNotableWeapon: null, clearedOcasoFinal: false,
    allMonumentsRead: false, gold: 0, unsuccessfulRuns: 0,
  };
  assert.deepEqual(getAbyssAudience(context), { kind: 'revelation', lines: ABYSS_DIALOGUE, revealAt: ABYSS_REVEAL_LINE });
  const weapon = getAbyssAudience({ ...context, lastNotableWeapon: 'myth_moski', allMonumentsRead: true, clearedOcasoFinal: true });
  assert.equal(weapon.revealAt, ABYSS_REVEAL_LINE);
  assert.deepEqual(weapon.lines.slice(0, weapon.revealAt + 1), ABYSS_DIALOGUE.slice(0, ABYSS_REVEAL_LINE + 1));
  assert.equal(weapon.lines[weapon.revealAt + 1], ABYSS_WEAPON_REMARKS.myth_moski);
  assert.deepEqual(weapon.lines.slice(weapon.revealAt + 2), ABYSS_DIALOGUE.slice(ABYSS_REVEAL_LINE + 1));
  const reunite = (facts: Partial<Parameters<typeof getAbyssAudience>[0]> = {}) =>
    getAbyssAudience({ ...context, revealed: true, ...facts });
  assert.equal(reunite().kind, 'reunion');
  assert.equal(reunite().revealAt, 0);
  assert.equal(reunite().lines.length, 1);
  assert.match(reunite({ allMonumentsRead: true }).lines[1], /nuestra historia/);
  assert.match(reunite({ clearedOcasoFinal: true }).lines[1], /recordaré tu nombre/);
  assert.equal(reunite({ gold: 4_999, unsuccessfulRuns: 9, lastNotableWeapon: 'myth_kyenz' }).lines.length, 1);
  assert.match(reunite({ gold: 5_000 }).lines[1], /Kyenz/);
  assert.match(reunite({ unsuccessfulRuns: 10 }).lines[1], /visto caer/);
  assert.deepEqual(reunite({ asKronos: true, lastNotableWeapon: 'myth_moski' }), {
    kind: 'homecoming', lines: ['Siempre es agradable volver a casa.'], revealAt: 0,
  });
}

{
  const previous = importSaveFromJson('{"gold":45}')!;
  assert.equal(previous.abyss, 'unseen');
  assert.equal(recordAbyssAudience(previous), previous);
  const checkpoint = recordAbyssPassage(previous);
  assert.equal(loadSave().abyss, 'open');
  assert.equal(checkpoint.progress.achievements.abyss_open, true);
  assert.equal(checkpoint.progress.achievements.abyss_revealed, undefined);
  const complete = recordAbyssAudience(loadSave());
  assert.equal(recordAbyssAudience(complete), complete);
  assert.equal(recordAbyssPassage(complete), complete);
  assert.equal(complete.progress.achievements.abyss_revealed, true);
  assert.equal(complete.gold, 45);
  assert.equal(importSaveFromJson(exportSaveToJson(complete))?.abyss, 'revealed');
  assert.ok(ABYSS_DIALOGUE.slice(0, ABYSS_REVEAL_LINE).every(line => !line.includes('Kronos')));
  assert.match(ABYSS_DIALOGUE[ABYSS_REVEAL_LINE], /^Soy Kronos/);
  assert.equal(CHARACTERS.length, 10);
  assert.equal(getPlayableCharacters('bando_moros', 'open').some(character => character.id === KRONOS_ID), false);
  for (const faction of ['bando_moros', 'bando_gitanos'] as const) {
    assert.equal(getPlayableCharacters(faction, 'revealed').at(-1)?.id, KRONOS_ID);
  }
  assert.equal(getWeapon(ABYSS_WEAPON.id).quality, 'mythic');
  assert.ok(MYTHIC_WEAPONS.every(weapon => weapon.id !== ABYSS_WEAPON.id));
  const score = { characterId: KRONOS_ID, date: 'test-abyss-record', score: 300, kills: 12, wave: 5 };
  const snapshot = { playedMs: 2000, kills: 12, bosses: 0, gold: 12, cycle: 1, won: true, legacyMs: {} };
  assert.equal(recordRunResult(previous, score, snapshot), previous);
  const result = recordRunResult(complete, score, snapshot);
  assert.deepEqual(result.highScores, complete.highScores);
  assert.deepEqual(result.abyssScores, [score]);
  assert.equal(result.highestAscension, complete.highestAscension);
  assert.equal(result.progress.achievements.abyss_first_win, true);
  assert.equal(recordAbyssHomecoming(previous), previous);
  const homecoming = recordAbyssHomecoming(result);
  assert.equal(recordAbyssHomecoming(homecoming), homecoming);
  assert.equal(importSaveFromJson(exportSaveToJson(homecoming))?.progress.achievements.abyss_homecoming, true);
  assert.deepEqual(importSaveFromJson(exportSaveToJson(result))?.abyssScores, [score]);
  assert.equal(recordRunResult(result, score, snapshot).gold, result.gold);
  store.clear();
}

{
  const obstacle = monumentFootprint({ x: 0, y: 0 });
  const blocked = movePastMonument({ x: 0, y: 110 }, { x: 0, y: -120 }, obstacle, 14);
  assert.ok(blocked.y > obstacle.h + 14 && blocked.y < 49);
  const lateral = movePastMonument({ x: -180, y: 15 }, { x: 180, y: 15 }, obstacle, 14);
  assert.ok(lateral.x < obstacle.x - 14 && lateral.x > -83);
  const slide = movePastMonument(blocked, { x: 120, y: -36 }, obstacle, 14);
  assert.ok(slide.y >= 48);
  assert.equal(slide.x, 120);
  const around = { x: 120, y: -80 };
  assert.deepEqual(movePastMonument(slide, around, obstacle, 14), around);
  assert.ok(distanceToMonument(blocked, obstacle) < 58);
}

{
  assert.equal(new Set(MONUMENTS.map(entry => entry.id)).size, 22);
  assert.ok(MONUMENTS.every(entry => !/kronos/i.test(entry.inscription)));
  const sampleRoom = (id: number, kind: RoomNode['kind'], label: string): RoomNode => ({
    id, kind, label, status: 'locked', discovered: false, bounds: { x: 0, y: 0, w: 900, h: 700 }, connections: [0],
  });
  const rooms = [
    sampleRoom(1, 'combat', 'Calle'), sampleRoom(2, 'portal', 'Sala vacía'), sampleRoom(3, 'portal', 'Sala vacía'),
  ];
  placeMemoryMonuments(rooms, 2, new Set(['mon-001']), new Set([1, 2, 3]));
  assert.equal(rooms[0].monumentId, undefined);
  assert.equal(rooms[1].monumentId, 'mon-002');
  assert.equal(rooms[2].monumentId, undefined);
  assert.equal(rooms[1].kind, 'portal');
  const entrance = sampleRoom(0, 'start', 'Entrada');
  const unreachable = sampleRoom(4, 'portal', 'Sala vacía');
  const fallbackRooms = [entrance, unreachable];
  placeMemoryMonuments(fallbackRooms, 2, new Set(['mon-001']), new Set([0]));
  assert.equal(entrance.monumentId, 'mon-002');
  assert.equal(entrance.label, 'Entrada');
  assert.equal(unreachable.monumentId, undefined);
  const completeEntrance = sampleRoom(0, 'start', 'Entrada');
  placeMemoryMonuments([completeEntrance], 2, new Set(['mon-001', 'mon-002']), new Set([0]));
  assert.equal(completeEntrance.monumentId, undefined);
  const previous = importSaveFromJson('{"gold":45}')!;
  assert.deepEqual(previous.monuments, {});
  const one = recordMonument(previous, 'mon-001');
  assert.equal(one.progress.achievements.memory_first, true);
  assert.equal(one.progress.achievements.memory_complete, undefined);
  assert.equal(recordMonument(one, 'mon-001'), one);
  const all = MONUMENTS.reduce((save, entry) => recordMonument(save, entry.id), one);
  const reread = importSaveFromJson(exportSaveToJson(all))!;
  assert.deepEqual(reread.monuments, all.monuments);
  assert.equal(reread.progress.achievements.memory_complete, true);
  assert.equal(reread.gold, 45);
  store.clear();

  for (const id of ['merchant_bot', 'altar_sangre']) {
    const { rows, colors } = APPROVED_NPC_ART[id];
    assert.ok(rows.length > rows[0].length);
    assert.ok(rows.every(row => row.length === rows[0].length));
    assert.ok(rows.every(row => [...row].every(pixel => pixel === '.' || colors[pixel])));
  }
}

{
  const start = importSaveFromJson('{"gold":45}')!;
  const allRead = MONUMENTS.reduce((save, entry) => recordMonument(save, entry.id), start);
  const revealed = recordAbyssAudience(recordAbyssPassage(start));
  assert.equal(hasCompleteChronicle(allRead.monuments, allRead.abyss), false);
  assert.equal(hasCompleteChronicle(allRead.monuments, 'open'), false);
  assert.equal(hasCompleteChronicle(revealed.monuments, revealed.abyss), false);
  const almost = MONUMENTS.slice(0, -1).reduce((save, entry) => recordMonument(save, entry.id), revealed);
  assert.equal(hasCompleteChronicle(almost.monuments, almost.abyss), false);
  const readLast = recordMonument(almost, MONUMENTS.at(-1)!.id);
  const endLast = recordAbyssAudience(recordAbyssPassage(allRead));
  for (const complete of [readLast, endLast]) {
    const restored = importSaveFromJson(exportSaveToJson(complete))!;
    assert.equal(hasCompleteChronicle(restored.monuments, restored.abyss), true);
    assert.equal(restored.gold, 45);
  }
  assert.equal(HISPANIA_CHAPTERS.length, 10);
  assert.ok(HISPANIA_CHAPTERS.every(chapter =>
    chapter.paragraphs.length >= 3 && MONUMENTS.some(monument => monument.id === chapter.illustration)));
  store.clear();
}

{
  assert.equal(MYTHIC_WEAPONS.length, 10);
  assert.equal(new Set(MYTHIC_WEAPONS.map(weapon => weapon.mythic?.power)).size, 10);
  for (const weapon of MYTHIC_WEAPONS) {
    const generated = generateWeapon(weapon.id, 'common', weapon.id, 'heavy');
    assert.equal(generated.quality, 'mythic');
    assert.equal(generated.damage, weapon.damage);
    assert.equal(generated.affixId, undefined);
    assert.equal(getWeapon(weapon.id).mythic, weapon.mythic);
  }
  const context = { mapNumber: MYTHIC_MIN_MAP, totalMaps: 10, setCounts: {}, weaponTags: [] };
  const found = new Set<string>();
  const chest = getLootTable('chest_legendary');
  const memory = new LootMemory();
  for (let seed = 1; seed <= 4500; seed++) {
    runRandom.setSeed(seed);
    const drop = pickDirectedWeapon(chest, context, memory);
    if (drop.quality === 'mythic') found.add(drop.baseId);
  }
  assert.deepEqual(found, new Set(MYTHIC_WEAPONS.map(weapon => weapon.id)));
  for (const [table, mapNumber] of [[chest, MYTHIC_MIN_MAP - 1], [getLootTable('enemy_boss'), MYTHIC_MIN_MAP]] as const) {
    for (let i = 0; i < 80; i++) {
      assert.notEqual(pickDirectedWeapon(table, { ...context, mapNumber }, memory).quality, 'mythic');
    }
  }
}

{
  assert.equal(updateCleanMapStreak(1, 5, 6), 0);
  assert.equal(updateCleanMapStreak(1, 5, 5), 2);
  const seals = gardenPedestals({ x: 0, y: 0, w: 680, h: 480 }).map(entry => entry.seal);
  const permutations = (items: GardenSeal[]): GardenSeal[][] => items.length
    ? items.flatMap((seal, index) => permutations(items.filter((_, j) => index !== j)).map(rest => [seal, ...rest]))
    : [[]];
  assert.deepEqual(permutations(seals).filter(isGardenSequenceCorrect), [['triángulo', 'círculo', 'rombo', 'luna', 'cuadrado']]);
  const sequence = toggleGardenSeal(['círculo', 'luna'], 'luna');
  assert.deepEqual(sequence, ['círculo']);
  assert.deepEqual(toggleGardenSeal(sequence, 'rombo'), ['círculo', 'rombo']);
  assert.equal(isGardenSequenceCorrect(['triángulo', 'círculo', 'rombo', 'luna', 'luna']), false);
}

{
  const pet = getPet(GARDEN_PET_ID)!;
  assert.equal(pet.rarity, 'secret');
  assert.equal(pet.source, 'exploration');
  assert.equal(PET_GACHA_POOL.some(group => group.pets.includes(pet)), false);
  const art = SECRET_PET_ART[pet.id];
  const rows = art.rows.trim().split(/\s+/);
  assert.equal(new Set(rows.map(row => row.length)).size, 1);
  assert.ok(rows.every(row => [...row].every(pixel => pixel === '.' || art.palette[pixel])));
  const original = loadSave();
  assert.equal(equipPet(original, pet.id), original);
  assert.equal(rescuePet(original, 'pet_scout_eye'), original);
  const rescued = rescuePet(original, pet.id);
  assert.equal(rescued.gold, original.gold);
  assert.equal(rescued.equippedPet, original.equippedPet);
  assert.equal(rescuePet(rescued, pet.id), rescued);
  assert.equal(loadSave().pets[pet.id], true);
  const equipped = equipPet(rescued, pet.id);
  assert.equal(importSaveFromJson(exportSaveToJson(equipped))?.equippedPet, pet.id);
  store.clear();
}

{
  const draw = (rarity: number, entry = 0) => {
    const values = [rarity, entry];
    return pickWorldEvent(() => values.shift()!);
  };
  assert.equal(draw(.749), undefined);
  assert.equal(draw(.75)?.id, 'blood_moon');
  assert.equal(draw(.949, .3)?.id, 'arcane_storm');
  assert.equal(draw(.949, .5)?.id, 'solar_blessing');
  assert.equal(draw(.949, .7)?.id, 'merchant_festival');
  assert.equal(draw(.949, .99)?.id, 'ghost_fog');
  assert.equal(draw(.95)?.id, 'eclipse');
  assert.equal(draw(.989, .35)?.id, 'royal_hunt');
  assert.equal(draw(.989, .6)?.id, 'void_corruption');
  assert.equal(draw(.989, .99)?.id, 'ancestral_invasion');
  assert.equal(draw(.99)?.id, 'grand_hunt');
  assert.equal(draw(.9999, .5)?.id, 'lost_dimension');
  assert.equal(draw(.9999, .99)?.id, 'world_changed');

  runRandom.setSeed(247);
  const ordinaryLoot = runRandom.next('loot');
  runRandom.setSeed(247);
  const selected = pickWorldEvent(() => runRandom.next('worldEvent'));
  assert.equal(runRandom.next('loot'), ordinaryLoot);
  runRandom.setSeed(247);
  assert.equal(pickWorldEvent(() => runRandom.next('worldEvent'))?.id, selected?.id);

  const director = new RunDirector();
  director.setAscensionLevel(0);
  const [bloodMoon, arcaneStorm, eclipse] = WORLD_EVENTS;
  director.setWorldEvent(bloodMoon);
  director.onNextMap();
  assert.equal(director.getWorldEvent(), bloodMoon);
  assert.equal(director.getEnemyEliteWeightMult(), 1.35);
  director.setWorldEvent(arcaneStorm);
  assert.equal(director.getLootCategoryWeightMult('relic', 'enemy_normal'), 1.4);
  assert.equal(director.getLootCategoryWeightMult('heal', 'enemy_normal'), 1);
  director.setWorldEvent(eclipse);
  assert.equal(director.getLootQualityWeightMult('legendary', 'enemy_boss', true), 1.45);
  assert.equal(director.getLootQualityWeightMult('legendary', 'enemy_boss'), 1);
  director.resetRun();
  assert.equal(director.getWorldEvent(), undefined);
  assert.equal(director.getEnemyEliteWeightMult(), 1);
}

{
  const wave = new EnemyDirector().generateArchiveWave(3);
  assert.deepEqual(wave.map(enemy => enemy.role), ['ranged', 'assassin', 'tank']);
  const discovered = discoverRelic(loadSave(), ARCHIVE_RELIC.id);
  assert.equal(importSaveFromJson(exportSaveToJson(discovered))?.relics[ARCHIVE_RELIC.id], true);
  assert.equal(getItem(ARCHIVE_RELIC.id), ARCHIVE_RELIC);
  store.clear();
}

{
  const director = new EnemyDirector();
  for (const [legacy, role] of [
    ['dragon', 'burst'], ['void', 'assassin'], ['hunter', 'ranged'],
    ['berserker', 'fodder'], ['arcane', 'support'], ['colossus', 'tank'],
  ] as const) {
    assert.deepEqual(director.generateForgeWave(1, legacy, 1).map(enemy => enemy.role),
      [role, role, 'fodder', 'fodder']);
    assert.deepEqual(director.generateForgeWave(5, legacy, 2).map(enemy => enemy.role),
      [role, role, role, 'ranged', 'ranged']);
  }
  assert.equal(getItem(FORGE_RELIC.id), FORGE_RELIC);
  const discovered = discoverRelic(loadSave(), FORGE_RELIC.id);
  assert.equal(importSaveFromJson(exportSaveToJson(discovered))?.relics[FORGE_RELIC.id], true);
  store.clear();
}

{
  const director = new EnemyDirector();
  for (const [family, itemId, roles] of [
    ['offense', 'item_power_cell', ['tank', 'tank', 'support', 'ranged']],
    ['defense', 'item_blood_pact', ['burst', 'burst', 'assassin', 'ranged']],
    ['technique', 'item_phase_conduit', ['ranged', 'ranged', 'support', 'assassin']],
  ] as const) {
    assert.equal(getRelicFamily(getItem(itemId)), family);
    assert.ok(ITEMS.filter(item => getRelicFamily(item) === family).length >= 3);
    assert.deepEqual(director.generateEchoWave(4, family).map(enemy => enemy.role), roles);
  }
  assert.equal(getItem(ECHO_RELIC.id), ECHO_RELIC);
  const discovered = discoverRelic(loadSave(), ECHO_RELIC.id);
  assert.equal(importSaveFromJson(exportSaveToJson(discovered))?.relics[ECHO_RELIC.id], true);
  store.clear();
}

{
  const bounds = { x: 0, y: 0, w: 900, h: 700 };
  const rooms: RoomNode[] = [
    { id: 1, kind: 'combat', label: 'Calle', bounds, status: 'locked', connections: [0, 3], discovered: false },
    { id: 3, kind: 'treasure', label: 'Tesoro', bounds, status: 'locked', connections: [1], discovered: false },
  ];
  let occurrences = 0;
  for (let seed = 1; seed <= 1200; seed++) {
    runRandom.setSeed(seed);
    const loot = runRandom.next('loot');
    runRandom.setSeed(seed);
    const scheduled = Array.from({ length: 10 }, (_, map) => planSunkenPortal(rooms, 1, map + 1)).filter(Boolean);
    assert.ok(scheduled.length <= 1);
    if (scheduled.length) {
      occurrences++;
      assert.equal(scheduled[0], rooms[1]);
    }
    assert.equal(runRandom.next('loot'), loot);
    for (let map = 5; map <= 9; map++) assert.equal(planSunkenPortal(rooms, 2, map), undefined);
  }
  assert.ok(occurrences > 10 && occurrences < 45);
  assert.equal(getEnemy(SUNKEN_WARDEN.id), SUNKEN_WARDEN);
  assert.equal(getBossPhases(SUNKEN_WARDEN.id).length, 2);
  assert.equal(new EnemyDirector().generateSunkenWave(7)[0].id, SUNKEN_WARDEN.id);
  assert.equal(getItem(SUNKEN_RELIC.id), SUNKEN_RELIC);
  const discovered = discoverRelic(loadSave(), SUNKEN_RELIC.id);
  assert.equal(importSaveFromJson(exportSaveToJson(discovered))?.relics[SUNKEN_RELIC.id], true);
  store.clear();
}

{
  const changed = WORLD_EVENTS.find(event => event.id === 'world_changed')!;
  const director = new RunDirector();
  director.setWorldEvent(changed);
  const memory = new LootMemory();
  const table = getLootTable('chest_legendary');
  const context = { mapNumber: 10, totalMaps: 10, setCounts: {}, weaponTags: [] };
  const possibleRelics = new Set(CHANGED_RELICS.map(relic => relic.id));
  assert.equal(new Set(Array.from({ length: 10 }, (_, index) => changedWorldBiome(index + 1).name)).size, 10);
  assert.equal(getEnemy(HOLLOW_SUN.id), HOLLOW_SUN);
  assert.equal(getBossPhases(HOLLOW_SUN.id).length, 3);
  assert.equal(getItem(HOLLOW_SUN_RELIC.id), HOLLOW_SUN_RELIC);
  for (let i = 0; i < 40; i++) {
    assert.match(pickDirectedWeapon(table, context, memory, director).baseId, /^changed_/);
    assert.ok(possibleRelics.has(pickDirectedItem(table, context, memory, director).itemId));
  }
}

{
  const dimension = WORLD_EVENTS.find(event => event.id === 'lost_dimension')!;
  const director = new RunDirector();
  const memory = new LootMemory();
  const table = getLootTable('chest_legendary');
  const context = { mapNumber: 8, totalMaps: 10, setCounts: {}, weaponTags: [] };
  const relicIds = new Set(DIMENSION_RELICS.map(relic => relic.id));
  const maps = Array.from({ length: 10 }, (_, index) => dimensionBiome(index + 1));
  assert.equal(new Set(maps.map(map => map.name)).size, 10);
  assert.ok(getBossPhases(DIMENSION_WARDEN.id).length > 1);
  assert.equal(getEnemy(DIMENSION_WARDEN.id), DIMENSION_WARDEN);
  const enemies = new EnemyDirector().generateDimensionWave(10, 3);
  assert.ok(enemies.every(enemy => DIMENSION_ENEMIES.some(def => def.id === enemy.id)));
  for (const inDimension of [false, true]) {
    director.setWorldEvent(inDimension ? dimension : undefined);
    for (let i = 0; i < 30; i++) {
      assert.equal(pickDirectedWeapon(table, context, memory, director).baseId.startsWith('dimension_'), inDimension);
      assert.equal(pickDirectedEquipment(table, context, memory, director).baseId.startsWith('set_dimension_'), inDimension);
      assert.equal(relicIds.has(pickDirectedItem(table, context, memory, director).itemId), inDimension);
    }
  }
}

{
  const invasion = WORLD_EVENTS.find(event => event.id === 'ancestral_invasion')!;
  const director = new RunDirector();
  const player = {} as PlayerState; // The wave director uses its context for player statistics.
  const ctx: DirectorContext = {
    mapNumber: 1, roomId: 1, roomKind: 'combat', totalRunTime: 0, roomTime: 0,
    playerHpRatio: 1, playerShield: 0, playerLevel: 1, playerWeaponId: 'pulse_pistol',
    weaponRarity: 'common', equippedSets: [], totalKills: 0, recentKills: 0, killRate: 0,
    recentDamageTaken: 0, nearDeathCount: 0, gold: 0, chestsOpened: 0, bossesDefeated: 0, roomCleared: false,
  };
  const countChampionWaves = (mapNumber: number) => {
    runRandom.setSeed(42);
    const enemies = new EnemyDirector();
    return Array.from({ length: 240 }, () => {
      const champions = enemies.generateWave({ ...ctx, mapNumber }, player, 1 / 60, director).filter(def => def.champion);
      assert.ok(champions.length < 2);
      assert.ok(champions.every(def => def.role !== 'miniboss' && def.aiProfile !== 'bomber_rush'));
      return champions.length;
    }).reduce((sum, count) => sum + count, 0);
  };
  assert.equal(countChampionWaves(1), 0);
  const ordinaryLate = countChampionWaves(10);
  assert.ok(ordinaryLate > 0);
  director.setWorldEvent(invasion);
  assert.ok(countChampionWaves(1) > ordinaryLate * 2);
  assert.ok(countChampionWaves(10) > ordinaryLate * 2);

  const table = getLootTable('enemy_champion');
  const lootContext = { mapNumber: 1, totalMaps: 10, setCounts: {}, weaponTags: [] };
  for (let i = 0; i < 100; i++) {
    assert.ok(['weapon', 'equipment', 'relic'].includes(rollLootCategory(table, director)));
    assert.ok(['rare', 'epic', 'legendary'].includes(rollDirectedQuality(table, lootContext, director)));
  }
  assert.equal(getLootTable('unknown').id, 'enemy_normal');
  const normal = getLootTable('enemy_normal');
  const elite = getLootTable(invasion.mods.eliteLootTable!);
  assert.ok((['weapon', 'equipment', 'relic'] as const).every(cat =>
    elite.categories[cat]! > normal.categories[cat]!,
  ));
}

{
  const rooms: RoomNode[] = (['start', 'boss', 'combat', 'combat', 'combat', 'treasure'] as const)
    .map((kind, id) => ({ id, kind, bounds: { x: 0, y: 0, w: 1, h: 1 }, status: 'locked', discovered: false, connections: [], label: kind }));
  runRandom.setSeed(472);
  const expectedLoot = runRandom.next('loot');
  runRandom.setSeed(472);
  const plans = rooms.map((_, index) => planVoidCorruption(rooms, 1, index + 1, rooms.length, 1));
  assert.equal(plans.filter(plan => plan.origin).length, 1);
  assert.ok(plans.every(plan => plan.corrupted.length === 1 && plan.corrupted[0].kind === 'combat'));
  const secretMap = plans.findIndex(plan => plan.origin) + 1;
  assert.deepEqual(planVoidCorruption(rooms, 1, secretMap, rooms.length, 1), plans[secretMap - 1]);
  assert.ok(plans[secretMap - 1].corrupted.includes(plans[secretMap - 1].origin!));
  assert.equal(runRandom.next('loot'), expectedLoot);
}

{
  const fog = WORLD_EVENTS.find(event => event.id === 'ghost_fog')!;
  const director = new RunDirector();
  const mystery = EVENT_DEFS.find(event => event.type === 'mystery')!;
  const merchant = EVENT_DEFS.find(event => event.type === 'merchant')!;
  const countMysteryRolls = () => Array.from({ length: 100 }, (_, i) =>
    new EventDirector().pickEvent(2, () => (i + 0.5) / 100, director),
  ).filter(id => id === mystery.id).length;
  const ordinaryRolls = countMysteryRolls();
  director.setWorldEvent(fog);
  assert.equal(director.getEventWeightMult(mystery, []), 2.4);
  assert.equal(director.getEventWeightMult(merchant, []), 1);
  assert.ok(countMysteryRolls() > ordinaryRolls);
}

{
  const festival = WORLD_EVENTS.find(event => event.id === 'merchant_festival')!;
  const director = new RunDirector();
  const merchant = EVENT_DEFS.find(event => event.type === 'merchant')!;
  const shrine = EVENT_DEFS.find(event => event.type === 'shrine')!;
  assert.equal(new EventDirector().pickEvent(1, () => .6, director), shrine.id);
  director.setWorldEvent(festival);
  assert.equal(director.getEventWeightMult(merchant, []), 2.3);
  assert.equal(director.getEventWeightMult(shrine, []), 1);
  assert.equal(new EventDirector().pickEvent(1, () => .6, director), merchant.id);

  const eventDirector = new EventDirector();
  const ctx = {
    mapNumber: 2,
    directedWeapon: () => ({ name: 'Arma', genId: 'w', baseId: 'pulse_pistol', color: '#aaa' }),
    directedEquipment: () => ({ name: 'Equipo', genId: 'eq', color: '#fff' }),
  };
  const normal = eventDirector.generateInstance(merchant.id, ctx, () => .5).options!;
  const discounted = eventDirector.generateInstance(merchant.id, { ...ctx, merchantPriceMult: festival.mods.merchantPrices }, () => .5).options!;
  assert.deepEqual(normal.map(option => option.costGold), [190, 150, 60]);
  assert.deepEqual(discounted.map(option => option.costGold), [143, 113, 45]);
  discounted.forEach(option => assert.ok(option.actions.some(action => action.kind === 'lose_gold' && action.value === option.costGold)));
  const mystery = eventDirector.generateInstance('mystery_roulette', { ...ctx, merchantPriceMult: .75 }, () => .5);
  assert.ok(mystery.options?.some(option => option.costGold === 60));
  for (const id of [merchant.id, shrine.id, 'altar_sangre']) {
    const regular = eventDirector.generateInstance(id, ctx, () => .5);
    const asKronos = eventDirector.generateInstance(id, { ...ctx, characterId: KRONOS_ID }, () => .5);
    assert.equal(asKronos.id, regular.id);
    assert.notEqual(asKronos.description, regular.description);
    assert.deepEqual(asKronos.options, regular.options);
    assert.equal(asKronos.presentation, id === merchant.id ? 'kronos-stock' : undefined);
    assert.deepEqual(eventDirector.generateInstance(id, ctx, () => .5), regular);
  }
  assert.deepEqual(eventDirector.generateInstance(mystery.id, { ...ctx, characterId: KRONOS_ID }, () => .5), mystery);
}

{
  const firstSeen = '2026-12-03T08:30:00.000Z';
  const lastSeen = '2026-12-04T10:00:00.000Z';
  const old = importSaveFromJson(JSON.stringify({ gold: 70 }))!;
  assert.deepEqual(old.worldEvents, {});
  const first = recordWorldEvent(old, 'solar_blessing', firstSeen);
  assert.equal(recordWorldEvent(first, 'solar_blessing', firstSeen), first);
  assert.equal(recordWorldEvent(first, 'nonexistent', lastSeen), first);
  const second = recordWorldEvent(loadSave(), 'solar_blessing', lastSeen);
  assert.deepEqual(second.worldEvents.solar_blessing, { count: 2, firstSeen, lastSeen });
  assert.deepEqual(loadSave().worldEvents, second.worldEvents);
  assert.deepEqual(importSaveFromJson(exportSaveToJson(second))?.worldEvents, second.worldEvents);
  assert.deepEqual(switchFaction(second, 'bando_gitanos').worldEvents, {});
  store.clear();
}

{
  const agile = ENEMIES.filter(enemy => enemy.evadePattern);
  assert.deepEqual(agile.map(enemy => enemy.id), ['assassin', 'cyber_hound', 'warp_stalker']);
  const profile = agile[0].evadePattern!;
  const room = { x: 0, y: 0, w: 600, h: 400 };
  const player = { x: 100, y: 200 };
  const enemy = { id: 2, x: 250, y: 200, size: 12 };
  const shot = { owner: 'player' as const, x: 100, y: 200, vx: 600, vy: 0, life: .9, size: 4, pierced: new Set<number>() };
  const evade = planEnemyEvade(enemy, player, [shot], room, profile)!;
  assert.equal(evade.dy, profile.distance);
  assert.equal(advanceEnemyEvade(evade, EVADE_TELL).y, 0);
  const moving = advanceEnemyEvade(evade, EVADE_MOVE / 2);
  assert.ok(moving.y > 0 && moving.y < profile.distance);
  assert.ok(Math.abs(moving.y + advanceEnemyEvade(evade, EVADE_MOVE).y - profile.distance) < 1e-8);
  assert.equal(planEnemyEvade({ ...enemy, y: 373 }, player, [{ ...shot, y: 373 }], room, profile)?.dy, -profile.distance);
  assert.equal(planEnemyEvade(enemy, player, [{ ...shot, y: 250 }], room, profile), undefined);
  assert.equal(planEnemyEvade(enemy, player, [{ ...shot, vx: -600 }], room, profile), undefined);
  assert.equal(planEnemyEvade(enemy, player, [{ ...shot, life: .2 }], room, profile), undefined);
  assert.equal(planEnemyEvade(enemy, player, [{ ...shot, owner: 'enemy' }], room, profile), undefined);
  assert.equal(planEnemyEvade(enemy, player, [{ ...shot, pierced: new Set([enemy.id]) }], room, profile), undefined);
}

{
  const phases = getBossPhases('boss_ojo_zoco');
  const patterns = phases.map(phase => phase.eyeSweep!);
  assert.deepEqual(phases.slice(3).map(phase => phase.minAscensionLevel), [3, 6]);
  assert.ok(patterns.every((pattern, i) => i === 0 || (pattern.arc > patterns[i - 1].arc &&
    pattern.windup < patterns[i - 1].windup && pattern.halfWidth > patterns[i - 1].halfWidth)));
  const pattern = patterns[0];
  const forward = beginEyeSweep({ x: 0, y: 0 }, { x: -250, y: 0 }, pattern, 30, 450, false);
  const reverse = beginEyeSweep({ x: 0, y: 0 }, { x: -250, y: 0 }, pattern, 30, 450, true);
  const end = pattern.windup + pattern.duration;
  const middle = pattern.windup + pattern.duration / 2;
  assert.equal(eyeSweepAngle(reverse, 0), eyeSweepAngle(forward, end));
  assert.equal(eyeSweepAngle(reverse, end), eyeSweepAngle(forward, 0));
  assert.equal(eyeSweepHits(forward, { x: -250, y: 0 }, 0, .8, 12), false);
  assert.equal(eyeSweepHits(forward, { x: -250, y: 0 }, middle - .15, middle + .15, 12), true);
  assert.equal(eyeSweepHits(forward, { x: -250, y: 150 }, 0, end, 12), true);
  assert.equal(eyeSweepHits(forward, { x: 0, y: 250 }, 0, end, 12), false);
  assert.equal(eyeSweepHits(forward, { x: -500, y: 0 }, 0, end, 12), false);
  assert.equal(eyeSweepHits(forward, { x: 0, y: 0 }, 0, end, 12), false);
  assert.equal(eyeSweepHits(forward, { x: -250, y: 0 }, end, end + .1, 12), false);
}

{
  const phases = getBossPhases('boss_duende_neon');
  assert.deepEqual(phases.map(phase => phase.neonBeat?.rays), [6, 8, 10, 10, 12]);
  for (const { neonBeat } of phases) {
    const pattern = neonBeat!;
    const straight = neonBeatAngles(pattern, false);
    const offset = bossVolleyAngles({ neonBeat: pattern, neonOffbeat: true }, .8);
    assert.equal(straight.length, pattern.rays);
    assert.equal(offset.length, pattern.rays);
    assert.ok(offset.every((angle, index) => Math.abs(angle - straight[index] - Math.PI / pattern.rays) < 1e-10));
  }
}

{
  const phases = getBossPhases('boss_cyber_kraken');
  const patterns = phases.map(phase => phase.tentacles!);
  assert.deepEqual(patterns.map(pattern => pattern.count), [2, 3, 4, 5, 6]);
  assert.deepEqual(phases.slice(3).map(phase => phase.minAscensionLevel), [3, 6]);
  const bounds = { x: 100, y: 200, w: 900, h: 700 };
  for (const [index, pattern] of patterns.entries()) {
    if (index > 0) {
      assert.ok(pattern.radius > patterns[index - 1].radius);
      assert.ok(pattern.windup < patterns[index - 1].windup);
      assert.ok(pattern.interval < patterns[index - 1].interval);
    }
    for (const x of [100, 150, 550, 940, 1000]) {
      for (const y of [200, 235, 550, 865, 900]) {
        const target = { x, y };
        const strike = beginTentacleStrike(target, bounds, pattern);
        assert.equal(strike.spots.length, pattern.count);
        assert.deepEqual(strike.spots[0], { x, y, strikesAt: pattern.windup });
        target.x += 40;
        strike.spots.forEach((spot, spotIndex) => {
          assert.equal(spot.strikesAt, pattern.windup + spotIndex * pattern.interval);
          assert.ok(spot.x >= 100 && spot.x <= 1000 && spot.y >= 200 && spot.y <= 900);
          for (const prior of strike.spots.slice(0, spotIndex)) {
            assert.ok(Math.hypot(prior.x - spot.x, prior.y - spot.y) >= pattern.radius * 2);
          }
        });
      }
    }
  }
}

{
  const phases = getBossPhases('boss_dragon_2030');
  const patterns = phases.map(phase => phase.plasmaFan!);
  assert.deepEqual(patterns.map(pattern => pattern.pellets), [3, 5, 7, 7, 9]);
  assert.deepEqual(phases.slice(3).map(phase => phase.minAscensionLevel), [3, 6]);
  for (const [index, pattern] of patterns.entries()) {
    if (index > 0) {
      assert.ok(pattern.spread > patterns[index - 1].spread);
      assert.ok(pattern.windup < patterns[index - 1].windup);
      assert.ok(pattern.recovery < patterns[index - 1].recovery);
    }
    const heading = Math.PI / 3;
    const angles = plasmaFanAngles(heading, pattern);
    assert.equal(angles.length, pattern.pellets);
    assert.equal(angles[Math.floor(angles.length / 2)], heading);
    assert.ok(Math.abs((angles.at(-1)! - angles[0]) - pattern.spread) < .000001);
  }
  assert.ok(BOSSES.filter(boss => boss.id !== 'boss_dragon_2030').every(boss => getBossPhases(boss.id).every(phase => !phase.plasmaFan)));
}

{
  const phases = getBossPhases('boss_golem_prime');
  const patterns = phases.map(phase => phase.groundSlam!);
  assert.equal(patterns.length, 5);
  assert.ok(patterns.every((pattern, i) => pattern.radius > 0 && pattern.windup > .5 && pattern.recovery > 1 &&
    (i === 0 || (pattern.radius > patterns[i - 1].radius && pattern.windup < patterns[i - 1].windup))));
  assert.deepEqual(phases.slice(3).map(phase => phase.minAscensionLevel), [3, 6]);
  const boss = { x: 100, y: 180 };
  const slam = beginGroundSlam(boss, patterns[0]);
  boss.x = 130;
  assert.equal(slam.x, 100);
  assert.equal(groundSlamContains(slam, { x: 220, y: 180 }), true);
  assert.equal(groundSlamContains(slam, { x: 221, y: 180 }), false);
  assert.equal(groundSlamContains(slam, { x: 215, y: 230 }), false);
  assert.ok(BOSSES.filter(boss => boss.id !== 'boss_golem_prime').every(boss => getBossPhases(boss.id).every(phase => !phase.groundSlam)));
}

{
  const sniper = getEnemy('sniper')!;
  const aim = beginRangedAim(0, sniper.attackCooldown, sniper.aimSeconds);
  assert.equal(sniper.attackRange, 560);
  assert.equal(advanceRangedAim(aim, .25, .6), false);
  assert.equal(aim.angle, .6);
  assert.equal(advanceRangedAim(aim, .13, 1.2), false);
  assert.equal(isRangedAimLocked(aim), true);
  assert.equal(advanceRangedAim(aim, .3, -1), true);
  assert.equal(aim.angle, .6);
  for (const def of [...ENEMIES, ...BOSSES].filter(enemy => enemy.aiProfile === 'ranged_kiter')) {
    assert.ok(def.projectile && def.attackRange < def.projectile.speed * 3);
    assert.ok(beginRangedAim(0, def.attackCooldown, def.aimSeconds).duration < def.attackCooldown);
  }
  const enemy = { x: 16, y: 120, size: 16, attackRange: 360, id: 2 };
  const room = { x: 0, y: 0, w: 600, h: 400 };
  assert.deepEqual(rangedStep(enemy, { x: 1, y: 0 }, 400, 10, room), { x: 26, y: 120 });
  assert.deepEqual(rangedStep(enemy, { x: 1, y: 0 }, 363, 10, room), { x: 20, y: 120 });
  const inRange = rangedStep(enemy, { x: 1, y: 0 }, 350, 10, room);
  assert.equal(inRange.x, enemy.x);
  assert.ok(inRange.y > enemy.y);
  assert.deepEqual(rangedStep({ ...enemy, x: 40 }, { x: 1, y: 0 }, 110, 10, room), { x: 30, y: 120 });
  const lateral = rangedStep(enemy, { x: 1, y: 0 }, 110, 10, room);
  assert.equal(lateral.x, enemy.x);
  assert.ok(lateral.y > enemy.y);
  const opposite = rangedStep({ ...enemy, y: 384 }, { x: 1, y: 0 }, 110, 10, room);
  assert.equal(opposite.x, enemy.x);
  assert.ok(opposite.y < 384);
}

{
  const max = getMaxAscensionLevel();
  const old = importSaveFromJson('{"faction":"bando_moros","gold":31,"highestAscension":4,"activeAscension":5,"abyss":"revealed","pets":{"pet_lantern_moth":true}}')!;
  assert.equal(old.highestAscension, 4);
  assert.equal(old.activeAscension, 4);
  assert.equal(old.gold, 31);
  assert.equal(old.abyss, 'revealed');
  assert.equal(old.pets.pet_lantern_moth, true);
  assert.deepEqual(importSaveFromJson(exportSaveToJson(old)), old);
  assert.equal(importSaveFromJson('{"gold":1,"highestAscension":4,"activeAscension":99}')!.activeAscension, 4);
  const invalid = importSaveFromJson('{"gold":1,"highestAscension":99,"activeAscension":99}')!;
  assert.equal(invalid.highestAscension, 0);
  assert.equal(invalid.activeAscension, 0);

  const fresh = importSaveFromJson('{"gold":0}')!;
  assert.equal(setActiveAscension(fresh, 1), fresh);
  const result: RunSnapshot = { playedMs: 1, kills: 0, bosses: 0, gold: 0, cycle: 1, won: true, legacyMs: {} };
  const entry = { date: '2026-12-03T15:00:00.000Z', characterId: CHARACTERS[0].id, score: 0, wave: 0, kills: 0 };
  let unlocked = fresh;
  for (let level = 0; level <= max; level++) {
    assert.equal(unlocked.highestAscension, level);
    assert.equal(setActiveAscension(unlocked, level + 1), unlocked);
    assert.equal(setActiveAscension(unlocked, -1), unlocked);
    assert.equal(setActiveAscension(unlocked, .5), unlocked);
    const selected = setActiveAscension(unlocked, level);
    assert.equal(selected.activeAscension, level);
    const run = { ...entry, date: new Date(Date.parse(entry.date) + level * 1000).toISOString() };
    assert.equal(recordRunResult(selected, run, { ...result, won: false }).highestAscension, level);
    unlocked = recordRunResult(selected, run, result);
    assert.equal(unlocked.highestAscension, Math.min(max, level + 1));
  }
  const lower = setActiveAscension(unlocked, 0);
  assert.equal(recordRunResult(lower, entry, result).highestAscension, max);
  assert.equal(loadSave().activeAscension, 0);
  store.clear();
}

{
  const [first, second] = CHARACTERS;
  const entry = { date: '2026-12-03T13:00:00.000Z', characterId: first.id, score: 1200, wave: 5, kills: 16 };
  const original = importSaveFromJson(JSON.stringify({ gold: 500, highScores: [{ ...entry, date: '2026-11-29T13:00:00.000Z' }] }))!;
  assert.deepEqual(original.progress, newRunProgress());
  const victory: RunSnapshot = {
    cycle: 1, won: true, playedMs: 380_000, kills: 16, bosses: 2, gold: 180, legacyMs: { dragon: LEGACY_LEVEL_MS },
  };
  for (const origin of ['manual-seed', 'debug'] as const) {
    const before = loadSave();
    assert.equal(recordRunResult(original, entry, { ...victory, origin }), original);
    assert.deepEqual(loadSave(), before);
  }
  const afterVictory = recordRunResult(original, entry, { ...victory, origin: 'public' });
  assert.equal(afterVictory.highestAscension, 1);
  assert.equal(afterVictory.gold, 680);
  assert.equal(afterVictory.progress.runs, 1);
  assert.equal(afterVictory.progress.wins, 1);
  const ended = { ...victory, cycle: 2, won: false, playedMs: 450_000, kills: 31, bosses: 3, gold: 210, legacyMs: { ...victory.legacyMs, arcane: 70_000 } };
  const endlessEntry = { ...entry, score: 1800, kills: 31 };
  const afterEndless = recordRunResult(loadSave(), endlessEntry, ended);
  assert.equal(afterEndless.gold, 710);
  assert.equal(afterEndless.highScores.length, 2);
  assert.equal(afterEndless.highScores[0].score, 1800);
  assert.deepEqual(
    { ...afterEndless.progress, latest: null },
    { runs: 1, wins: 1, playedMs: 450_000, kills: 31, bosses: 3, gold: 210, bestCycle: 2,
      legacyMs: { dragon: LEGACY_LEVEL_MS, arcane: 70_000 }, characterRuns: { [first.id]: 1 },
      achievements: { first_victory: true, endless_cycle: true }, latest: null },
  );
  assert.deepEqual(recordRunResult(loadSave(), endlessEntry, ended), afterEndless);
  assert.equal(recordRunResult(loadSave(), endlessEntry, victory).gold, afterEndless.gold);
  const otherEntry = { ...entry, date: '2026-12-03T14:00:00.000Z', characterId: second.id };
  const other = recordRunResult(afterEndless, otherEntry, { ...victory, won: false });
  assert.equal(other.progress.runs, 2);
  assert.equal(other.progress.wins, 1);
  assert.deepEqual(other.progress.characterRuns, { [first.id]: 1, [second.id]: 1 });
  assert.deepEqual(other.progress.legacyMs, { dragon: LEGACY_LEVEL_MS * 2, arcane: 70_000 });
  assert.deepEqual(importSaveFromJson(exportSaveToJson(other))?.progress, other.progress);
  assert.deepEqual(switchFaction(other, 'bando_gitanos').progress, newRunProgress());
  store.clear();
}

{
  assert.equal(ACHIEVEMENTS.length, new Set(ACHIEVEMENTS.map(achievement => achievement.id)).size);
  const firstFire = trackFiredLegacy(null, 'rattler45');
  assert.equal(firstFire, 'dragon');
  assert.equal(trackFiredLegacy(firstFire, 'street_sawed'), 'dragon');
  assert.equal(trackFiredLegacy(firstFire, 'pulse_pistol'), false);
  assert.equal(trackFiredLegacy(firstFire, 'unknown'), false);
  assert.equal(trackFiredLegacy(false, 'rattler45'), false);

  const dragonHeart = new Set(['relic_dragon_heart']);
  const fiveDragonWeapons = (kind: string) => kind === 'dragon' ? 5 : 0;
  assert.equal(hasCompleteLegacyBuild('rattler45', fiveDragonWeapons, dragonHeart), true);
  assert.equal(hasCompleteLegacyBuild('pulse_pistol', fiveDragonWeapons, dragonHeart), false);
  assert.equal(hasCompleteLegacyBuild('rattler45', () => 4, dragonHeart), false);
  assert.equal(hasCompleteLegacyBuild('rattler45', fiveDragonWeapons, new Set(['relic_void_shard'])), false);

  let save = importSaveFromJson(JSON.stringify({
    gold: 50, progress: { runs: 4, wins: 1, bestCycle: 2, achievements: { unknown: true } },
  }))!;
  assert.deepEqual(save.progress.achievements, { first_victory: true, endless_cycle: true });
  const characterId = CHARACTERS[0].id;
  for (const [index, kind] of LEGACY_KINDS.entries()) {
    save = recordRunResult(save, { date: `legacy-${kind}`, characterId, score: 50, wave: 1, kills: 1 }, {
      playedMs: 2000, kills: 1, bosses: 0, gold: 0, cycle: 1, won: false, legacyMs: {},
      milestones: { completedLegacies: [kind], monoLegacyVictory: false, finalBossWithCompleteBuild: false },
    });
    assert.equal(save.progress.achievements[`legacy_${kind}`], true);
    assert.equal(!!save.progress.achievements.all_legacies, index === LEGACY_KINDS.length - 1);
  }
  const finalEntry = { date: 'final', characterId, score: 3000, wave: 10, kills: 99 };
  const won: RunSnapshot = {
    playedMs: 300_000, kills: 99, bosses: 10, gold: 70, cycle: 1, won: true, legacyMs: {},
    milestones: { completedLegacies: ['dragon'], monoLegacyVictory: true, finalBossWithCompleteBuild: true },
  };
  const all = recordRunResult(save, finalEntry, won);
  assert.equal(all.progress.achievements.quiet_sun, undefined);
  const mainRunAchievements = ACHIEVEMENTS.filter(({ id }) =>
    id !== 'quiet_sun' && !id.startsWith('abyss_') && !id.startsWith('secret_') &&
    !NARRATIVE_ACHIEVEMENTS.some(entry => entry.id === id));
  assert.ok(mainRunAchievements.every(({ id }) => all.progress.achievements[id]));
  assert.equal(Object.keys(all.progress.achievements).length, mainRunAchievements.length);
  assert.deepEqual(recordRunResult(loadSave(), finalEntry, won), all);
  assert.deepEqual(importSaveFromJson(exportSaveToJson(all))?.progress.achievements, all.progress.achievements);
  const secret = recordRunResult(all, finalEntry, {
    ...won, milestones: { ...won.milestones!, secretSunDefeated: true },
  });
  assert.equal(importSaveFromJson(exportSaveToJson(secret))?.progress.achievements.quiet_sun, true);
  store.clear();
}

{
  const old = importSaveFromJson(JSON.stringify({ gold: 920, bestiary: { boss_dragon_2030: 2 } }))!;
  assert.deepEqual(old.relics, {});
  const withLegacy = discoverRelic(old, 'relic_dragon_heart');
  const withRelics = discoverRelic(withLegacy, 'item_eternal_ward');
  assert.deepEqual(loadSave().relics, { relic_dragon_heart: true, item_eternal_ward: true });
  assert.equal(loadSave().bestiary.boss_dragon_2030, 2);
  assert.equal(loadSave().gold, 920);
  assert.equal(discoverRelic(withRelics, 'relic_dragon_heart'), withRelics);
  assert.equal(discoverRelic(withRelics, 'unknown'), withRelics);
  const imported = importSaveFromJson(exportSaveToJson({
    ...withRelics, relics: { ...withRelics.relics, unknown: true },
  }))!;
  assert.deepEqual(imported.relics, withRelics.relics);
  assert.deepEqual(switchFaction(imported, 'bando_gitanos').relics, {});
  store.clear();
}

{
  const cost = PET_ROLL_PRICE * PET_BATCH_SIZE;
  const initial = { ...loadSave(), gold: cost, pets: { pet_medic_bot: true } };
  writeSave(initial);
  assert.equal(drawPets({ ...initial, gold: cost - 1 }, PET_BATCH_SIZE, () => {
    throw new Error('No debe sortear mascotas sin saldo suficiente');
  }), null);

  const numbers = [0, 0.4, ...Array.from({ length: PET_BATCH_SIZE - 1 }, () => [0, 0]).flat()];
  const draw = drawPets(initial, PET_BATCH_SIZE, () => numbers.shift()!)!;
  assert.equal(numbers.length, 0);
  assert.equal(draw.results.length, PET_BATCH_SIZE);
  assert.equal(draw.results[0].pet.id, 'pet_medic_bot');
  assert.equal(draw.results[0].refund, PET_DUPLICATE_REFUND);
  assert.equal(draw.results[1].pet.id, 'pet_coin_sprite');
  assert.equal(draw.results[1].refund, 0);
  assert.equal(draw.results[2].refund, PET_DUPLICATE_REFUND);
  assert.equal(draw.next.gold, PET_DUPLICATE_REFUND * (PET_BATCH_SIZE - 1));
  assert.deepEqual(loadSave().pets, { pet_medic_bot: true, pet_coin_sprite: true });

  const invalidNumbers = [0, 0, NaN];
  assert.equal(drawPets(initial, PET_BATCH_SIZE, () => invalidNumbers.shift()!), null);
  assert.equal(loadSave().gold, draw.next.gold);
  store.clear();
}

{
  const original = { ...loadSave(), gold: 100_000 };
  const fresh = drawPet(original, () => 0)!;
  assert.equal(fresh.next.gold, original.gold - PET_ROLL_PRICE);
  assert.ok(fresh.next.pets[fresh.pet.id]);
  const repeat = drawPet(fresh.next, () => 0)!;
  assert.equal(repeat.refund, PET_DUPLICATE_REFUND);
  assert.equal(repeat.next.gold, fresh.next.gold - PET_ROLL_PRICE / 2);
  assert.deepEqual(repeat.next.pets, fresh.next.pets);
  assert.equal(drawPet({ ...original, gold: PET_ROLL_PRICE - 1 }), null);
  assert.equal(PET_GACHA_TOTAL, 100);
  assert.equal(new Set(PET_GACHA_POOL.flatMap(group => group.pets.map(pet => pet.id))).size, 19);
  const secret = PET_GACHA_POOL.find(group => group.rarity === 'secret')!;
  assert.equal(secret.odds, 0.5);
  assert.deepEqual(secret.pets.map(pet => pet.id), ['pet_fentanily', 'pet_al_la_chibi', 'pet_navajin', 'pet_cigalita']);
  const drawSecret = (index: number) => {
    const values = [0.997, (index + 0.5) / secret.pets.length];
    return () => values.shift()!;
  };
  secret.pets.forEach((pet, index) => {
    const unlock = drawPet({ ...original, pets: {} }, drawSecret(index))!;
    assert.equal(unlock.pet, pet);
    assert.equal(unlock.refund, 0);
    const equipped = equipPet(loadSave(), pet.id);
    assert.equal(loadSave().equippedPet, pet.id);
    assert.equal(getPet(pet.id), pet);
    const duplicate = drawPet(equipped, drawSecret(index))!;
    assert.equal(duplicate.refund, PET_DUPLICATE_REFUND);
    assert.equal(duplicate.next.gold, original.gold - PET_ROLL_PRICE * 2 + PET_DUPLICATE_REFUND);
    const art = SECRET_PET_ART[pet.id];
    assert.ok(art.rows.trim().split(/\s+/).length >= 24);
    for (const pixel of art.rows.replace(/[.\s]/g, '')) assert.ok(art.palette[pixel]);
  });
  assert.equal(changeWallet({ ...original, gold: 10 }, -11), null);
  for (const kind of ['hp', 'damage', 'armor', 'dash', 'crit', 'energy'] as const) {
    const { field, cap } = UPGRADES[kind];
    let account = { ...original, upgrades: { ...original.upgrades, [field]: 0 } };
    for (let level = 0; level < cap; level++) {
      const next = buyUpgrade(account, kind)!;
      assert.equal(next.gold, account.gold - upgradeCost(kind, level));
      assert.equal(next.upgrades[field], level + 1);
      account = next;
    }
    assert.equal(buyUpgrade(account, kind), null);
  }
  assert.deepEqual(Array.from({ length: 5 }, (_, i) => upgradeCost('hp', i)), [140, 560, 1540, 3360, 6020]);
  const legacy = importSaveFromJson('{"upgrades":{"permHpLevel":8,"permDamageLevel":7,"permCritLevel":30,"permEnergyLevel":-5}}')!;
  assert.equal(legacy.upgrades.permHpLevel, 8);
  assert.equal(legacy.upgrades.permDamageLevel, 7);
  assert.equal(legacy.upgrades.permCritLevel, UPGRADES.crit.cap);
  assert.equal(legacy.upgrades.permEnergyLevel, 0);
  store.clear();
}

{
  const cards = (...ranks: number[]) => ranks.map(rank => ({ rank, suit: 0 }));
  assert.equal(handScore(cards(1, 1, 9)), 21);
  assert.equal(handScore(cards(1, 6, 12)), 17);
  assert.equal(blackjackResult(cards(1, 11), cards(10, 5, 6)), 'blackjack');
  assert.equal(blackjackResult(cards(1, 11), cards(1, 13)), 'tie');
  assert.equal(blackjackResult(cards(8, 7, 8), cards(10, 10, 6)), 'lose');
  assert.equal(blackjackPayout('blackjack', 20), 50);
  assert.equal(roulettePayout(0, 'green', 10), 360);
  assert.equal(roulettePayout(0, 'red', 10), 0);
  assert.equal(roulettePayout(36, 'red', 10), 20);
  assert.equal(roulettePayout(17, 17, 10), 360);
  assert.equal(roulettePayout(0, 'even', 10), 0);
  assert.equal(roulettePayout(19, 'odd', 10), 20);
  assert.equal(roulettePayout(12, 'first', 10), 30);
  assert.equal(roulettePayout(13, 'first', 10), 0);
  assert.equal(roulettePayout(24, 'second', 10), 30);
  assert.equal(roulettePayout(36, 'third', 10), 30);
  assert.equal(handScore(finishDealer(cards(10, 6), cards(5))), 21);
  assert.equal(handScore(finishDealer(cards(10, 6), cards(9))), 25);
  assert.deepEqual(finishDealer(cards(1, 6), cards(9)), cards(1, 6));
  assert.equal(new Set(shuffledDeck().map(card => card.suit * 13 + card.rank)).size, 52);
}

{
  const context = { mapNumber: 4, totalMaps: 10, weaponTags: [], setCounts: {} };
  const boss = getLootTable('enemy_boss');
  const basic = getLootTable('chest_common');
  const memory = new LootMemory();
  const [dragon, ...otherRelics] = LEGACY_RELICS;
  assert.equal(new Set(LEGACY_RELICS.map(item => item.legacy)).size, 6);
  assert.equal(getItem(dragon.id), dragon);
  const next = runRandom.next;
  try {
    runRandom.next = () => 0;
    assert.equal(getLegacyRelic(pickDirectedItem(boss, context, memory).itemId), undefined);
    assert.equal(getLegacyRelic(pickDirectedItem(basic, context, memory, undefined, otherRelics).itemId), undefined);
    assert.equal(pickDirectedItem(boss, context, memory, undefined, [dragon]).itemId, dragon.id);
    runRandom.next = () => boss.legacyRelicChance ?? 1;
    assert.equal(getLegacyRelic(pickDirectedItem(boss, context, memory, undefined, [dragon]).itemId), undefined);
  } finally {
    runRandom.next = next;
  }
}

{
  const weaponCount = () => 5;
  const ids = (...values: string[]) => new Set(values);
  const shard = 'relic_void_shard';
  const heart = 'relic_dragon_heart';
  const core = 'pet_quantum_core';
  const dragon = 'pet_ember_dragon';
  const kraken = 'boss_cyber_kraken';
  const mecha = 'boss_dragon_2030';
  assert.equal(availableAncestralResonances(weaponCount, ids(shard), ids(core), ids(mecha)).length, 0);
  assert.equal(availableAncestralResonances(weaponCount, ids(heart), ids(core), ids(kraken)).length, 0);
  assert.equal(availableAncestralResonances(weaponCount, ids(shard), ids(dragon), ids(kraken)).length, 0);
  assert.equal(availableAncestralResonances(() => 4, ids(shard), ids(core), ids(kraken)).length, 0);
  assert.deepEqual(availableAncestralResonances(weaponCount, ids(shard, heart), ids(core, dragon), ids(kraken, mecha))
    .map(r => r.id), ['ancestral_dragon', 'ancestral_void']);
  const seal = 'relic_hunter_seal';
  const owl = 'pet_savant_owl';
  const eye = 'boss_ojo_zoco';
  assert.equal(availableAncestralResonances(weaponCount, ids(seal), ids(owl), ids(kraken)).length, 0);
  assert.deepEqual(availableAncestralResonances(weaponCount, ids(heart, shard, seal), ids(dragon, core, owl), ids(mecha, kraken, eye))
    .map(r => r.id), ['ancestral_dragon', 'ancestral_void', 'ancestral_hunter']);
  const fang = 'relic_berserker_fang';
  const phoenix = 'pet_phoenix_chick';
  const goblin = 'boss_duende_neon';
  assert.equal(availableAncestralResonances(weaponCount, ids(fang), ids(phoenix), ids(eye)).length, 0);
  assert.equal(availableAncestralResonances(weaponCount, ids(fang), ids(phoenix), ids(goblin))[0]?.id, 'ancestral_berserker');
  const prism = 'relic_arcane_prism';
  const djinn = 'pet_storm_djinn';
  assert.equal(availableAncestralResonances(weaponCount, ids(prism), ids(owl), ids(eye)).length, 0);
  assert.deepEqual(availableAncestralResonances(weaponCount, ids(seal, prism), ids(owl, djinn), ids(eye))
    .map(r => r.id), ['ancestral_hunter', 'ancestral_arcane']);
  const nucleus = 'relic_colossus_core';
  const shell = 'pet_guardian_shell';
  const titan = 'boss_golem_prime';
  assert.equal(availableAncestralResonances(() => 4, ids(nucleus), ids(shell), ids(titan)).length, 0);
  assert.equal(availableAncestralResonances(weaponCount, ids(nucleus), ids(shell), ids(titan))[0]?.id, 'ancestral_colossus');
}

// 1) Semilla: el número mostrado y el mismo número escrito como texto dan la misma partida
runRandom.setSeed(123456789);
const a = [runRandom.next('map'), runRandom.next('loot')];
runRandom.setSeed('123456789');
const b = [runRandom.next('map'), runRandom.next('loot')];
assert.deepEqual(a, b, 'semilla numérica = semilla escrita');
runRandom.setSeed('hola');
const c1 = runRandom.next('map');
runRandom.setSeed('hola');
assert.equal(runRandom.next('map'), c1, 'semilla de texto determinista');

// 2) Director de enemigos: los contadores "recientes" decaen con el tiempo real
{
  const d = new EnemyDirector();
  for (let i = 0; i < 12; i++) d.onKill();
  d.onDamageTaken(60);
  d.onNearDeath();
  const before = d.getTelemetrySnapshot();
  assert.ok(before.recentKills >= 12 && before.recentDamageTaken >= 60 && before.nearDeathCount >= 1);
  for (let t = 0; t < 60 * 60; t++) d.tick(1 / 60); // 60 s
  const after = d.getTelemetrySnapshot();
  assert.equal(after.recentKills, 0, 'recentKills decae');
  assert.equal(after.recentDamageTaken, 0, 'recentDamageTaken decae');
  assert.equal(after.nearDeathCount, 0, 'nearDeathCount decae');
}

// 3) Memoria anti-repetición: pesos entre 0 y 1; lo más reciente pesa menos que lo antiguo
{
  const m = new EncounterMemory();
  for (let i = 0; i < 30; i++) m.rememberEnemy(i % 2 ? 'a' : 'b');
  m.rememberEnemy('a');
  assert.ok(m.enemyWeight('a') <= 1 && m.enemyWeight('b') <= 1);
  assert.ok(m.enemyWeight('a') < m.enemyWeight('b'), 'el último visto pesa menos');
  assert.equal(m.enemyWeight('nunca'), 1);
}

// 4) Cofres: los alias del manifiesto resuelven al cofre real y todos los cofres de eventos existen
assert.equal(getChest('chest_legendary').id, 'chest_boss');
assert.equal(getChest('chest_rare').id, 'chest_armory');
assert.equal(getChest('chest_common').id, 'chest_street');
assert.ok(CHESTS.every((ch) => ch.weaponChance > 0 && ch.weaponChance <= 1));
assert.ok(getChest('chest_street').weaponChance < 1, 'el cofre de calle no siempre da arma');

// 5) Eventos: cancelar una elección devuelve los contadores
{
  const ed = new EventDirector();
  let seed = 7;
  const rng = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const id = ed.pickEvent(3, rng);
  assert.ok(id && EVENT_DEFS.some((e) => e.id === id));
  ed.cancelEvent(id!);
  // Tras cancelar, el mismo evento puede volver a salir hasta su límite por mapa
  let got = 0;
  for (let i = 0; i < 40; i++) {
    const x = ed.pickEvent(3, rng);
    if (x === id) got++;
    if (x) ed.cancelEvent(x);
  }
  assert.ok(got > 0, 'los eventos cancelados no consumen límites');
}

// 6) Persistencia
assert.equal(importSaveFromJson('{}'), null, '{} no es una partida');
assert.equal(importSaveFromJson('123'), null, 'un número no es una partida');
assert.equal(importSaveFromJson('no json'), null);
const imp = importSaveFromJson(JSON.stringify({ faction: 'bando_moros', gold: -5, volume: 9, highScores: 'x', bestiary: { a: 'z', b: 3 } }));
assert.ok(imp);
assert.equal(imp!.gold, 0);
assert.equal(imp!.volume, 1);
assert.deepEqual(imp!.highScores, []);
assert.deepEqual(imp!.bestiary, { b: 3 });
quotaFull = true;
const origWarn = console.warn; console.warn = () => {};
assert.doesNotThrow(() => writeSave(loadSave()), 'writeSave no lanza con la cuota llena');
assert.equal(writeSave(loadSave()), false);
console.warn = origWarn; quotaFull = false;
assert.equal(writeSave(loadSave()), true);
const base = loadSave();
const swapped = setBinding(base, 'dash', base.bindings.interact);
assert.equal(swapped.bindings.dash, base.bindings.interact);
assert.equal(swapped.bindings.interact, base.bindings.dash, 'se intercambian las teclas duplicadas');
assert.equal(new Set(Object.values(swapped.bindings)).size, Object.values(swapped.bindings).length, 'sin teclas repetidas');
assert.equal(recordKills(base, { x: 2 }).bestiary.x, 2);
assert.equal(discoverWeapon(base, 'pulse_pistol'), base, 'arma ya descubierta: mismo objeto (sin escritura)');

// 7) Semillas por mapa: reseed vuelve al mismo estado aunque se hayan consumido números antes
{
  runRandom.setSeed(42); runRandom.reseed('map', 'layout:1:2');
  const clean = [runRandom.next('map'), runRandom.next('map')];
  runRandom.setSeed(42); for (let i = 0; i < 17; i++) runRandom.next('map'); runRandom.reseed('map', 'layout:1:2');
  assert.deepEqual([runRandom.next('map'), runRandom.next('map')], clean, 'el mapa no depende de lo consumido antes');
  runRandom.reseed('map', 'layout:1:3');
  assert.notEqual(runRandom.next('map'), clean[0], 'otro mapa, otro resultado');
}

// 8) Habilidades: ponderadas por rareza, sin repetir las únicas, más raras al avanzar
{
  runRandom.setSeed(5);
  const count = (mapNumber: number, acquiredIds: string[] = []) => {
    const c: Record<string, number> = { common: 0, uncommon: 0, rare: 0, epic: 0, legendary: 0 };
    for (let i = 0; i < 3000; i++) for (const sk of pickSkillChoices(3, { weaponTags: ['kinetic'], equippedSetIds: [], mapNumber, acquiredIds })) c[sk.rarity]++;
    return c;
  };
  const early = count(1), late = count(10);
  const perSkill = (c: Record<string, number>, r: string) => c[r] / SKILLS.filter((x) => x.rarity === r).length;
  assert.ok(perSkill(early, 'common') > perSkill(early, 'legendary') * 8, 'al inicio las legendarias salen mucho menos que las comunes');
  assert.ok(late.legendary > early.legendary * 1.5 && late.epic > early.epic, 'más raras al avanzar de mapa');
  const legendary = SKILLS.find((x) => x.rarity === 'legendary')!;
  assert.equal(skillWeight(legendary, { weaponTags: [], equippedSetIds: [], acquiredIds: [legendary.id] }), 0, 'una legendaria ya adquirida no se vuelve a ofrecer');
  const common = SKILLS.find((x) => x.rarity === 'common')!;
  const w0 = skillWeight(common, { weaponTags: [], equippedSetIds: [] });
  assert.equal(skillWeight(common, { weaponTags: [], equippedSetIds: [], acquiredIds: [common.id] }), w0 / 2, 'las comunes acumulables pesan la mitad por copia');
  for (let i = 0; i < 200; i++) {
    const ch = pickSkillChoices(3, { weaponTags: [], equippedSetIds: [], mapNumber: 5 });
    assert.equal(new Set(ch.map((x) => x.id)).size, ch.length, 'sin duplicados en una oferta');
    assert.equal(ch.length, 3);
  }
  // Si casi todo está adquirido, aún se ofrecen 3 opciones
  const ownedUnique = SKILLS.filter((x) => x.rarity !== 'common' && x.rarity !== 'uncommon').map((x) => x.id);
  assert.equal(pickSkillChoices(3, { weaponTags: [], equippedSetIds: [], acquiredIds: ownedUnique }).length, 3);
}

console.log('fixes.test.ts: OK');
