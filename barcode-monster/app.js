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
const TYPES = ['火', '水', '草', '光', '闇'];
// 相性: キーが値に強い（ダメージ1.5倍）
const STRONG_AGAINST = { '火': '草', '草': '水', '水': '火', '光': '闇', '闇': '光' };
const NAME_HEAD = ['ザン', 'ゴロ', 'ピカ', 'モフ', 'ガル', 'ニャ', 'ブロ', 'テト', 'ルミ', 'カゲ'];
const NAME_MID = ['ド', 'ラ', 'ミ', 'ポ', 'グ', 'シャ', 'ノ', 'キ', ''];
const NAME_TAIL = ['ゴン', '丸', 'スケ', 'リン', 'ドン', '蔵', '姫', '太', 'モン'];
const RARITY_TABLE = [
  { key: 'legend', label: 'レジェンド', rate: 0.01, mult: 1.8 },
  { key: 'ultra', label: 'ウルトラレア', rate: 0.05, mult: 1.5 },
  { key: 'super', label: 'スーパーレア', rate: 0.15, mult: 1.3 },
  { key: 'rare', label: 'レア', rate: 0.40, mult: 1.15 },
  { key: 'normal', label: 'ノーマル', rate: 1.00, mult: 1.0 },
];
const TRAITS = {
  opening: {name:'先陣', power:1.2, description:'最初の技の威力が20%上がる'},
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

  const base = {
    hp: 30 + Math.floor(rng() * 91),          // 30-120
    atk: 5 + Math.floor(rng() * 26),          // 5-30
    def: Math.floor(rng() * 21),              // 0-20
    spd: 1 + Math.floor(rng() * 30),          // 1-30
  };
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

  const type = TYPES[digitSum % TYPES.length];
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
function traitModifiers(att, def, firstTurn) {
  let accuracy = 0;
  let power = 1;
  const active = [];
  if (att.mon.trait === 'opening' && firstTurn) {
    power = TRAITS.opening.power;
    active.push(TRAITS.opening.name);
  }
  if (att.mon.trait === 'resolve' && att.hp * 3 <= att.mon.stats.hp) {
    power = TRAITS.resolve.power;
    active.push(TRAITS.resolve.name);
  }
  if (att.mon.trait === 'focus' && att.lastAttackMissed) {
    accuracy += TRAITS.focus.accuracy;
    active.push(TRAITS.focus.name);
  }
  if (def.mon.trait === 'guard' && firstTurn) {
    accuracy -= TRAITS.guard.accuracy;
    active.push(TRAITS.guard.name);
  }
  return {accuracy, power, feedback:active.length ? ' 特性「' + active.join('・') + '」発動！' : ''};
}
// 1戦分のシミュレーション。ログ（文字列配列）と勝者を返す。
function simulateBattle(a, b, randomFn) {
  const rand = randomFn || Math.random;
  const A = { mon: a, hp: a.stats.hp, lastAttackMissed: false };
  const B = { mon: b, hp: b.stats.hp, lastAttackMissed: false };
  const first = A.mon.stats.spd >= B.mon.stats.spd ? A : B;
  const second = first === A ? B : A;
  const log = [];
  const hpByLine = [];
  const displayByLine = [];
  function addLine(message, names = [], attack = null) {
    log.push(message);
    hpByLine.push([A.hp, B.hp]);
    displayByLine.push({names,attack});
  }
  const matchup = `${a.name}（${a.type}） vs `;
  addLine(matchup + `${b.name}（${b.type}）`, [[0,0],[matchup.length,1]]);
  let turn = 0;
  while (A.hp > 0 && B.hp > 0 && turn < 200) {
    for (const [att, def] of [[first, second], [second, first]]) {
      if (def.hp <= 0) break;
      const moves = att.mon.moves;
      const move = moves?.length ? moves[turn % moves.length] : null;
      const action = `${att.mon.name} の${move?.name ?? '攻撃'}！`;
      const actor = att === A ? 0 : 1;
      const target = 1 - actor;
      const type = move?.type ?? att.mon.type;
      const names = [[0,actor],[action.length + 1,target]];
      const trait = move ? traitModifiers(att, def, turn === 0) : null;
      const hitChance = move ? move.accuracy - def.mon.stats.spd * 0.6 + trait.accuracy : 100;
      att.lastAttackMissed = Boolean(move) && rand() * 100 >= hitChance;
      if (att.lastAttackMissed) {
        addLine(`${action} ${def.mon.name} はかわした！${trait.feedback}`, names, {actor,target,type,hit:false});
        continue;
      }
      const mult = typeMultiplier(type, def.mon.type);
      const critical = Boolean(move) && rand() < CRITICAL_CHANCE;
      const powerMultiplier = critical ? CRITICAL_POWER_MULTIPLIER : 1;
      const variance = 0.85 + rand() * 0.3;
      const damage = move
        ? att.mon.stats.atk * (move.power / 100) * powerMultiplier * trait.power * mult * (30 / (30 + def.mon.stats.def))
        : att.mon.stats.atk * mult - def.mon.stats.def / 2;
      const dmg = Math.max(1, Math.round(damage * variance));
      def.hp = Math.max(0, def.hp - dmg);
      const feedback = (critical ? ' 急所に当たった！' : '') + (mult > 1 ? ' 効果は抜群！' : '') + (trait?.feedback ?? '');
      addLine(`${action} ${def.mon.name} に ${dmg} ダメージ（残りHP ${def.hp}）${feedback}`, names, {actor,target,type,hit:true});
      if (def.hp <= 0) break;
    }
    turn++;
  }
  let winner = A.hp > 0 ? a : b;
  if (A.hp > 0 && B.hp > 0) {
    const difference = A.hp * b.stats.hp - B.hp * a.stats.hp;
    winner = difference === 0 ? first.mon : difference > 0 ? a : b;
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

// ---------- 図鑑（localStorage） ----------
const COLLECTION_KEY = 'barcode-monster-collection-v1';
function loadCollection() {
  try { return JSON.parse(localStorage.getItem(COLLECTION_KEY)) || []; }
  catch { return []; }
}
function registerMonster(monster) {
  const col = loadCollection();
  const found = col.find(c => c.jan === monster.jan);
  if (!found) {
    col.push({ jan: monster.jan, wins: 0, losses: 0, firstSeen: new Date().toISOString() });
    localStorage.setItem(COLLECTION_KEY, JSON.stringify(col));
  }
  return col;
}
function recordResult(jan, won) {
  const col = loadCollection();
  const found = col.find(c => c.jan === jan);
  if (found) {
    if (won) found.wins++; else found.losses++;
    localStorage.setItem(COLLECTION_KEY, JSON.stringify(col));
  }
  return col;
}

if (typeof module !== 'undefined') {
  module.exports = { generateMonster, simulateBattle, encodeForQR, decodeFromQR, hashSeed, mulberry32 };
}
