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
const TYPES = ['火', '水', '木', '光', '闇'];
// 相性: キーが値に強い（ダメージ1.25倍）
const STRONG_AGAINST = { '火': '木', '木': '水', '水': '火', '光': '闇', '闇': '光' };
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

  return { jan: code, name, type, rarity: rarity.key, rarityLabel: rarity.label, stats, look };
}

// ---------- バトル ----------
function typeMultiplier(attackerType, defenderType) {
  return STRONG_AGAINST[attackerType] === defenderType ? 1.25 : 1.0;
}
// 1戦分のシミュレーション。ログ（文字列配列）と勝者を返す。
function simulateBattle(a, b, randomFn) {
  const rand = randomFn || Math.random;
  const A = { mon: a, hp: a.stats.hp };
  const B = { mon: b, hp: b.stats.hp };
  const first = A.mon.stats.spd >= B.mon.stats.spd ? A : B;
  const second = first === A ? B : A;
  const log = [`${a.name}（${a.type}） vs ${b.name}（${b.type}）`];
  let turn = 0;
  while (A.hp > 0 && B.hp > 0 && turn < 200) {
    for (const [att, def] of [[first, second], [second, first]]) {
      if (def.hp <= 0) break;
      const mult = typeMultiplier(att.mon.type, def.mon.type);
      const variance = 0.85 + rand() * 0.3;
      const dmg = Math.max(1, Math.round((att.mon.stats.atk * mult - def.mon.stats.def / 2) * variance));
      def.hp = Math.max(0, def.hp - dmg);
      log.push(`${att.mon.name} の攻撃！ ${def.mon.name} に ${dmg} ダメージ（残りHP ${def.hp}）${mult > 1 ? ' 効果は抜群！' : ''}`);
      if (def.hp <= 0) break;
    }
    turn++;
  }
  const winner = A.hp > 0 ? a : b;
  log.push(`${winner.name} の勝ち！`);
  return { winner, log };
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
