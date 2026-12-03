'use strict';
/* バーコードモンスター - コアロジック
   バーコード（JAN）の数字から、決定的にモンスターを生成する。
   同じバーコードからは必ず同じモンスターが出る（乱数はシード固定）。 */

// ---------- シード付き乱数 ----------
function hashSeed(str) {
  // FNV-1a
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- マスタデータ ----------
const ELEMENTAL_TYPES = ['火', '水', '草', '光', '闇'];
const TYPES = [...ELEMENTAL_TYPES, '無'];
// 相性: キーが値に強い（ダメージ1.5倍）
const STRONG_AGAINST = { '火': '草', '草': '水', '水': '火', '光': '闇', '闇': '光' };
const NAME_HEAD = ['ザン', 'ゴロ', 'ピカ', 'モフ', 'ガル', 'ニャ', 'ブロ', 'テト', 'ルミ', 'カゲ'];
const NAME_MID = ['ド', 'ラ', 'ミ', 'ポ', 'グ', 'シャ', 'ノ', 'キ', ''];
const NAME_TAIL = ['ゴン', '丸', 'スケ', 'リン', 'ドン', '蔵', '姫', '太', 'モン'];
const BASE_STAT_RANGES = {
  hp: [50, 100],
  atk: [10, 30],
  def: [10, 30],
  spd: [10, 30]
};
const RARITY_TABLE = [
  { key: 'legend', label: 'レジェンド', rate: 0.01, mult: 2 },
  { key: 'ultra', label: 'ウルトラレア', rate: 0.05, mult: 1.5 },
  { key: 'super', label: 'スーパーレア', rate: 0.15, mult: 1.3 },
  { key: 'rare', label: 'レア', rate: 0.40, mult: 1.15 },
  { key: 'normal', label: 'ノーマル', rate: 1.00, mult: 1.0 },
];
const TRAITS = {
  opening: {name:'先陣', power:1.2, description:'最初の攻撃技の威力が20%上がる'},
  guard: {name:'見切り', accuracy:15, description:'最初に受ける技の命中率を15ポイント下げる'},
  resolve: {name:'底力', power:1.25, description:'残りHPが最大HPの1/3以下なら技の威力が25%上がる'},
  focus: {name:'集中', accuracy:15, description:'技を外した直後の自分の技の命中率が15ポイント上がる'}
};
const TRAIT_KEYS = Object.keys(TRAITS);
const NATURE_BONUS_PERCENT = 10;
const NATURES = [
  {name:'普通'},
  {name:'勇敢', raises:'atk', lowers:'hp'},
  {name:'我慢強い', raises:'hp', lowers:'spd'},
  {name:'慎重', raises:'def', lowers:'atk'},
  {name:'せっかち', raises:'spd', lowers:'def'}
];

// ---------- モンスター生成 ----------
function generateMonster(jan) {
  const code = String(jan).replace(/\D/g, '');
  if (code.length !== 8 && code.length !== 13) {
    throw new Error('JANコード（8桁または13桁）ではありません');
  }
  const rng = mulberry32(hashSeed(code));
  const digits = code.split('').map(Number);
  const digitSum = digits.reduce((a, b) => a + b, 0);

  // レア度（乱数で抽選し、ステータス倍率をかける）
  const roll = rng();
  const rarity = RARITY_TABLE.find(r => roll < r.rate) || RARITY_TABLE[RARITY_TABLE.length - 1];

  const base = Object.fromEntries(Object.entries(BASE_STAT_RANGES).map(([stat,[min,max]])=>
    [stat, min + Math.floor(rng() * (max - min + 1))]
  ));
  const stats = {
    hp: Math.round(base.hp * rarity.mult),
    atk: Math.round(base.atk * rarity.mult),
    def: Math.round(base.def * rarity.mult),
    spd: base.spd,
  };
  const traitRoll = mulberry32(hashSeed('trait-v1:' + code));
  const natureRoll = mulberry32(hashSeed('nature-v1:' + code));
  const trait = TRAIT_KEYS[Math.floor(traitRoll() * TRAIT_KEYS.length)];
  const nature = NATURES[Math.floor(natureRoll() * NATURES.length)];
  if (nature.raises) {
    stats[nature.raises] = Math.round(stats[nature.raises] * (100 + NATURE_BONUS_PERCENT) / 100);
    stats[nature.lowers] = Math.round(stats[nature.lowers] * (100 - NATURE_BONUS_PERCENT) / 100);
  }

  const neutralRoll = mulberry32(hashSeed('neutral-type-v1:' + code));
  const type = neutralRoll() < 1 / TYPES.length ? '無' : ELEMENTAL_TYPES[digitSum % ELEMENTAL_TYPES.length];
  const name =
    NAME_HEAD[Math.floor(rng() * NAME_HEAD.length)] +
    NAME_MID[Math.floor(rng() * NAME_MID.length)] +
    NAME_TAIL[Math.floor(rng() * NAME_TAIL.length)];

  // 見た目パラメータ（UI側がSVG描画に使う）
  const look = {
    body: Math.floor(rng() * 3),              // 0:丸 1:角 2:縦長
    hue: Math.floor(rng() * 360),
    eyes: 1 + Math.floor(rng() * 3),          // 1-3
    horn: rng() < 0.4,
    wings: rng() < 0.3,
    tail: rng() < 0.5,
  };

  return { jan: code, name, type, rarity: rarity.key, rarityLabel: rarity.label, stats, look, trait, nature };
}

// ---------- バトル ----------
function typeMultiplier(attackerType, defenderType) {
  return STRONG_AGAINST[attackerType] === defenderType ? 1.5 : 1.0;
}
const CRITICAL_CHANCE = 1 / 16;
const CRITICAL_POWER_MULTIPLIER = 1.5;
const BATTLE_STAT_LABELS = {atk:'攻撃',def:'防御',spd:'すばやさ'};
const STAT_STAGE_LIMIT = 3;
const STAT_STAGE_PERCENT = 20;
function statStage(effects) {
  return effects.reduce((stage,effect)=>stage + effect.change,0);
}
function battleStat(fighter,stat) {
  return fighter.mon.stats[stat] * (100 + STAT_STAGE_PERCENT * statStage(fighter.statEffects[stat])) / 100;
}
function traitModifiers(att, def, damaging) {
  let accuracy = 0;
  let power = 1;
  const active = [];
  if (damaging && att.mon.trait === 'opening' && !att.hasAttacked) {
    power = TRAITS.opening.power;
    active.push(TRAITS.opening.name);
  }
  if (damaging && att.mon.trait === 'resolve' && att.hp * 3 <= att.mon.stats.hp) {
    power = TRAITS.resolve.power;
    active.push(TRAITS.resolve.name);
  }
  if (att.mon.trait === 'focus' && att.lastAttackMissed) {
    accuracy += TRAITS.focus.accuracy;
    active.push(TRAITS.focus.name);
  }
  if (def.mon.trait === 'guard' && !def.hasBeenTargeted) {
    accuracy -= TRAITS.guard.accuracy;
    active.push(TRAITS.guard.name);
  }
  return {accuracy, power, feedback:active.length ? ' 特性「' + active.join('・') + '」発動！' : ''};
}
// 1戦分のシミュレーション。ログ（文字列配列）と勝者を返す。
function simulateBattle(a, b, randomFn) {
  const rand = randomFn || Math.random;
  const [A,B] = [a,b].map(mon=>({
    mon, hp:mon.stats.hp, lastAttackMissed:false, hasAttacked:false, hasBeenTargeted:false,
    statEffects:{atk:[],def:[],spd:[]}
  }));
  const initialFirst = a.stats.spd >= b.stats.spd ? a : b;
  const log = [];
  const hpByLine = [];
  const displayByLine = [];
  function addLine(message, names = [], attack = null) {
    log.push(message);
    hpByLine.push([A.hp, B.hp]);
    const stages = [A,B].map(fighter=>Object.fromEntries(
      Object.entries(fighter.statEffects).map(([stat,effects])=>[stat,statStage(effects)])
    ));
    displayByLine.push({names,attack,stages});
  }
  function expireSupportEffects(turn) {
    for (const [side,fighter] of [A,B].entries()) {
      for (const [stat,effects] of Object.entries(fighter.statEffects)) {
        const remaining = effects.filter(effect=>effect.lastTurn > turn);
        if (remaining.length === effects.length) continue;
        fighter.statEffects[stat] = remaining;
        const stage = statStage(remaining);
        if (stage === statStage(effects)) continue;
        const label = BATTLE_STAT_LABELS[stat];
        const result = stage === 0 ? '元に戻った！' : `${stage > 0 ? '+' : ''}${stage}段階になった！`;
        addLine(`${fighter.mon.name} の補助効果が切れ、${label}が${result}`, [[0,side]]);
      }
    }
  }
  const matchup = `${a.name}（${a.type}） vs `;
  addLine(matchup + `${b.name}（${b.type}）`, [[0,0],[matchup.length,1]]);
  let turn = 0;
  while (A.hp > 0 && B.hp > 0 && turn < 200) {
    const order = battleStat(A,'spd') >= battleStat(B,'spd') ? [[A,B],[B,A]] : [[B,A],[A,B]];
    for (const [att, def] of order) {
      if (def.hp <= 0) break;
      const moves = att.mon.moves;
      const move = moves?.length > 1 ? moves[Math.floor(rand()*moves.length)] : moves?.[0];
      const support = move?.kind === 'support';
      const buff = support && move.change > 0;
      const receiver = buff ? att : def;
      const action = `${att.mon.name} の${move?.name ?? '攻撃'}！`;
      const actor = att === A ? 0 : 1;
      const target = buff ? actor : 1 - actor;
      const type = move?.type ?? att.mon.type;
      const visual = {actor,target,type,support,style:move?.style};
      const names = [[0,actor],[action.length + 1,target]];
      const trait = move && !buff ? traitModifiers(att, def, !support) : null;
      if (trait) {
        def.hasBeenTargeted = true;
        if (!support) att.hasAttacked = true;
      }
      const hitChance = trait ? move.accuracy - battleStat(def,'spd') * 0.6 + trait.accuracy : 100;
      att.lastAttackMissed = Boolean(trait) && rand() * 100 >= hitChance;
      if (att.lastAttackMissed) {
        addLine(`${action} ${def.mon.name} はかわした！${trait.feedback}`, names, {...visual,hit:false});
        continue;
      }
      if (support) {
        const effects = receiver.statEffects[move.stat];
        const label = BATTLE_STAT_LABELS[move.stat];
        const stacks = effects.filter(effect=>effect.change === move.change).length;
        let change;
        if (stacks >= STAT_STAGE_LIMIT) {
          change = buff ? 'はこれ以上上がらない！' : 'はこれ以上下がらない！';
        } else {
          const duration = 2 + Math.floor(rand() * 4);
          effects.push({change:move.change,lastTurn:turn + duration});
          change = `が1段階${buff ? '上がった' : '下がった'}！（次の${duration}ターンまで）`;
        }
        addLine(`${action} ${receiver.mon.name} の${label}${change}${trait?.feedback ?? ''}`,
          names, {...visual,hit:true});
        continue;
      }
      const mult = typeMultiplier(type, def.mon.type);
      const critical = Boolean(move) && rand() < CRITICAL_CHANCE;
      const powerMultiplier = critical ? CRITICAL_POWER_MULTIPLIER : 1;
      const variance = 0.85 + rand() * 0.3;
      const damage = move
        ? battleStat(att,'atk') * (move.power / 100) * powerMultiplier * trait.power * mult * (30 / (30 + battleStat(def,'def')))
        : battleStat(att,'atk') * mult - battleStat(def,'def') / 2;
      const dmg = Math.max(1, Math.round(damage * variance));
      def.hp = Math.max(0, def.hp - dmg);
      const feedback = (critical ? ' 急所に当たった！' : '') + (mult > 1 ? ' 効果は抜群！' : '') + (trait?.feedback ?? '');
      addLine(`${action} ${def.mon.name} に ${dmg} ダメージ（残りHP ${def.hp}）${feedback}`, names, {...visual,hit:true});
      if (def.hp <= 0) break;
    }
    if (A.hp > 0 && B.hp > 0) expireSupportEffects(turn);
    turn++;
  }
  let winner = A.hp > 0 ? a : b;
  if (A.hp > 0 && B.hp > 0) {
    const difference = A.hp * b.stats.hp - B.hp * a.stats.hp;
    winner = difference === 0 ? initialFirst : difference > 0 ? a : b;
    addLine('ターン上限に到達。残りHPの割合で判定（同率なら先攻が勝利）。');
  }
  addLine(`${winner.name} の勝ち！`, [[0,winner === a ? 0 : 1]]);
  return { winner, log, hpByLine, displayByLine };
}

// ---------- QR対戦用 ----------
// モンスターはバーコードから完全に再生成できるので、QRにはJANだけを入れる。
function encodeForQR(monster) { return 'BBMON:' + monster.jan; }
function decodeFromQR(text) {
  const m = /^BBMON:(\d{8}|\d{13})$/.exec(String(text).trim());
  return m ? generateMonster(m[1]) : null;
}

// ---------- 牧場・実績（localStorage） ----------
const LEGACY_COLLECTION_KEY = 'barcode-monster-collection-v1';
const PLAYER_RECORDS_KEY = 'barcode-monster-player-records-v2';

function loadPlayerRecords() {
  try {
    const saved = JSON.parse(localStorage.getItem(PLAYER_RECORDS_KEY));
    if (saved) {
      saved.activeTitle = migrateSpeciesTitle(saved.activeTitle);
      const division = saved.tournament?.division;
      if (division?.kind === 'species' && Object.hasOwn(legacySpeciesIds, division.value)) {
        const species = speciesFor({ jan: saved.tournament.player });
        if (legacySpeciesIds[division.value] === species.id) {
          division.value = species.id;
          division.label = `${species.name}統一戦`;
        }
      }
      return saved;
    }
    const collection = JSON.parse(localStorage.getItem(LEGACY_COLLECTION_KEY)) || [];
    const totals = collection.reduce(({ wins, losses }, row) => ({
      wins: wins + (row.wins ?? 0),
      losses: losses + (row.losses ?? 0)
    }), { wins: 0, losses: 0 });
    // 旧データの仲間同士の対戦は勝敗の両方に含まれる。
    return { collection, battleCount: Math.max(totals.wins, totals.losses), summonedLegend: false, activeTitle: '' };
  } catch {
    return { collection: [], battleCount: 0, summonedLegend: false, activeTitle: '' };
  }
}

function savePlayerRecords(records) {
  localStorage.setItem(PLAYER_RECORDS_KEY, JSON.stringify(records));
}

function loadCollection() {
  return loadPlayerRecords().collection;
}

function selectTitle(key) {
  const records = loadPlayerRecords();
  if (key !== '' && !achievementProgress(records).some(achievement => achievement.key === key && achievement.earned)) return;
  records.activeTitle = key;
  savePlayerRecords(records);
}

function newlyEarnedTitles(previous, records, sections) {
  return achievementProgress(records, sections)
    .filter((achievement, i) => achievement.earned && !previous[i].earned)
    .map(achievement => achievement.title);
}

function newCollectionEntry(jan, firstSeen = new Date().toISOString()) {
  return { jan, wins: 0, losses: 0, bestStreak: 0, firstSeen };
}
function registerMonster(monster) {
  const records = loadPlayerRecords();
  const entry = records.collection.find(row => row.jan === monster.jan);
  const firstLegend = monster.rarity === 'legend' && !records.summonedLegend;
  if (entry && !entry.imported && !firstLegend) return [];
  const previous = achievementProgress(records, COLLECTION_SECTIONS);
  if (!entry) records.collection.push(newCollectionEntry(monster.jan));
  else delete entry.imported;
  if (firstLegend) records.summonedLegend = true;
  savePlayerRecords(records);
  return newlyEarnedTitles(previous, records, COLLECTION_SECTIONS);
}
function recordResult(jan, won, { streak, opponentJan } = {}) {
  const records = loadPlayerRecords();
  const sections = streak === undefined ? ['battle'] : ['battle', 'streak'];
  const previous = achievementProgress(records, sections);
  const ally = records.collection.find(row => row.jan === jan);
  const opponent = opponentJan && records.collection.find(row => row.jan === opponentJan);
  if (!ally || (opponentJan && !opponent)) throw new Error('対戦した仲間が見つかりません。');
  if (won) {
    ally.wins++;
    if ((streak ?? 0) > (ally.bestStreak ?? 0)) ally.bestStreak = streak;
    if (opponent) opponent.losses++;
  } else {
    ally.losses++;
    if (opponent) opponent.wins++;
  }
  records.battleCount++;
  records.battleWins = (records.battleWins ?? 0) + Number(won);
  records.battleLosses = (records.battleLosses ?? 0) + Number(!won);
  if (streak !== undefined) {
    records.streakBattles = (records.streakBattles ?? 0) + 1;
    records.streakWins = (records.streakWins ?? 0) + Number(won);
  }
  savePlayerRecords(records);
  return { bestStreak: ally.bestStreak ?? 0, earnedTitles: newlyEarnedTitles(previous, records, sections) };
}

// ---------- 牧場のQR転送 ----------
const BOOK_QR_PREFIX = 'BBBOOK2:';
const BOOK_QR_CHUNK_SIZE = 480;
function bookTransferId(payload) {
  return hashSeed(payload).toString(16).padStart(8, '0');
}
function encodeBookTransfer(rows) {
  if (!rows.length) return [];
  const payload = rows.map(({jan}) => jan).join(';');
  const id = bookTransferId(payload);
  const parts = payload.match(new RegExp('.{1,' + BOOK_QR_CHUNK_SIZE + '}', 'g'));
  return parts.map((part, i) => `${BOOK_QR_PREFIX}${id}:${i + 1}/${parts.length}:${part}`);
}
function readBookTransferPart(code) {
  const match = /^BBBOOK([12]):([a-f0-9]{8}):([1-9]\d{0,4})\/([1-9]\d{0,4}):([0-9,;]+)$/.exec(code);
  if (!match) throw new Error('牧場の共有コードを確認してください。');
  const [, version, id, index, total, data] = match;
  if (+index > +total || data.length > BOOK_QR_CHUNK_SIZE || (+index < +total && data.length !== BOOK_QR_CHUNK_SIZE)) {
    throw new Error('牧場の共有コードを確認してください。');
  }
  return {version, id, index: +index, total: +total, data};
}
function decodeBookTransfer(version, id, payload) {
  if (bookTransferId(payload) !== id) throw new Error('共有データが一致しません。最初から読み取ってください。');
  // 古いQRコードも読み取れるようにし、JAN以外の項目は読み捨てる。
  const entryPattern = version === '1' ? /^(\d{8}|\d{13}),\d+,\d+,\d+,\d*$/ : /^(\d{8}|\d{13})$/;
  const seen = new Set();
  return payload.split(';').map(entry => {
    const match = entryPattern.exec(entry);
    if (!match || seen.has(match[1])) throw new Error('牧場データの形式が正しくありません。');
    seen.add(match[1]);
    return match[1];
  });
}
function mergeBookTransfer(jans) {
  const records = loadPlayerRecords();
  const existing = new Set(records.collection.map(row => row.jan));
  const added = jans.filter(jan => !existing.has(jan));
  if (added.length) {
    const sections = ['collection'];
    const previous = achievementProgress(records, sections);
    const firstSeen = new Date().toISOString();
    records.collection = records.collection.concat(added.map(jan => ({ ...newCollectionEntry(jan, firstSeen), imported: true })));
    savePlayerRecords(records);
    return { added: added.length, earnedTitles: newlyEarnedTitles(previous, records, sections) };
  }
  return { added: 0, earnedTitles: [] };
}

if (typeof module !== 'undefined') {
  module.exports = { generateMonster, simulateBattle, encodeForQR, decodeFromQR, hashSeed, mulberry32 };
}
