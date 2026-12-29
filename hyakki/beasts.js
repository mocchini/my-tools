// Who walks in the parade, what the talismans do, and how the night unfolds.
window.LORE = (() => {
  // names by rank, foe stats, what they do as a friend
  const YOKAI = {
    chochin: { n: ['提灯お化け', '大提灯'], hp: 9, v: 1.5, d: 7, xp: 1, act: ['いちばん近い敵に火を吐く', '火の玉を扇のように五つ吐く'], tag: '火' },
    karakasa: { n: ['唐傘お化け', '大唐傘'], hp: 13, v: 1.7, d: 8, xp: 1, act: ['跳びかかって踏みつける', '大きく跳んで一帯を踏みつぶす'], tag: '跳' },
    hitotsu: { n: ['一つ目小僧', '三つ目入道'], hp: 18, v: 1.35, d: 9, xp: 1, act: ['眼の光で貫き、足を遅くする', '三本の光で貫き、足を遅くする'], tag: '眼' },
    onibi: { n: ['鬼火', '髑髏火'], hp: 9, v: 1.65, d: 7, xp: 1, fly: 1, act: ['あなたのまわりを回って燃やす', '大きく回り、触れた敵を焼きつくす'], tag: '火' },
    fox: { n: ['化け狐', '九尾の狐'], hp: 16, v: 2.15, d: 9, xp: 2, act: ['敵を追う狐火を放つ', '九つの狐火で追いつめる'], tag: '火' },
    kappa: { n: ['河童', '大河童'], hp: 27, v: 1.4, d: 11, xp: 2, act: ['水を飛ばし、敵を貫いて押す', '大波で敵の群れを押し流す'], tag: '水' },
    itachi: { n: ['鎌鼬', '旋風鼬'], hp: 17, v: 1.95, d: 12, xp: 2, act: ['駆け抜けて斬りつける', '竜巻を呼び、敵を吸い寄せて刻む'], tag: '風' },
    tanuki: { n: ['豆狸', '隠神刑部'], hp: 42, v: 1.1, d: 14, xp: 3, act: ['腹鼓で敵を止め、あなたを少し癒す', '地鳴りの腹鼓で敵を止め、よく癒す'], tag: '鼓' },
    azuki: { n: ['小豆洗い', '小豆婆'], hp: 9, v: 1.45, d: 7, xp: 1, act: ['小豆を休みなく投げつける', '両手で小豆をばらまき続ける'], tag: '豆' },
    kotsu: { n: ['狂骨', '大狂骨'], hp: 13, v: 1.6, d: 8, xp: 1, act: ['敵から敵へ跳ね返る骨を投げる', 'よく跳ねる骨を三本投げる'], tag: '骨' },
    rokuro: { n: ['ろくろ首', '大ろくろ'], hp: 18, v: 1.4, d: 9, xp: 1, act: ['先頭に立ち、伸びる首で前をなぎ払う', '先頭に立ち、長い首でぐるりとなぎ払う'], tag: '首', front: 1 },
    tsurube: { n: ['釣瓶落とし', '大釣瓶'], hp: 10, v: 1.6, d: 8, xp: 1, fly: 1, act: ['敵の頭上に落ちて爆ぜる', '群れの真ん中に落ち、大爆発を起こす'], tag: '爆' },
    raiju: { n: ['雷獣', '鵺'], hp: 16, v: 2.2, d: 9, xp: 2, act: ['近くの敵二体に、気まぐれな雷を落とす', '五体の敵へ気まぐれに雷を落とす'], tag: '雷' },
    yukion: { n: ['雪女', '吹雪御前'], hp: 25, v: 1.4, d: 11, xp: 2, act: ['冷たい息で、敵を一瞬凍らせる', '吹雪で群れをまとめて凍らせる'], tag: '氷' },
    kumo: { n: ['絡新婦', '女郎大蜘蛛'], hp: 18, v: 1.85, d: 11, xp: 2, act: ['糸の罠を張り、敵の足をからめ取る', '大きな巣を張り、毒でじわじわ削る'], tag: '糸' },
    nuri: { n: ['塗壁', '大塗壁'], hp: 50, v: 1.0, d: 14, xp: 3, act: ['先頭に立ち、壁を走らせて敵を押しのける', '先頭に立ち、幅の広い壁で群れごと押し返す'], tag: '壁', front: 1 },
    koma: { n: ['狛犬', '大獅子'], hp: 15, v: 1.75, d: 9, xp: 1, act: ['先頭に立ち、前へ突進して敵を左右へ跳ね飛ばす', '先頭に立ち、太い突進で道をこじ開ける'], tag: '牙', front: 1 },
    oni: { n: ['赤鬼', '酒呑童子'], hp: 31, v: 1.3, d: 13, xp: 2, act: ['先頭に立ち、金棒で前へ地割れを走らせる', '先頭に立ち、大きな地割れで行く手を砕く'], tag: '鬼', front: 1 },
  }
  const RANK = ['', '', '極', '王', '神'], name = (k, t) => (t > 1 ? RANK[t] + '・' : '') + YOKAI[k].n[Math.min(1, t)]
  // past rank two a yokai grows by taking in its own kind. small = 1, great = 3
  const WORTH = [1, 3, 9], KING = 5, GOD = 12, STEP = 6
  const grade = (e) => (e >= GOD ? 4 : e >= KING ? 3 : 2), nextAt = (e) => (e < KING ? KING : e < GOD ? GOD : GOD + STEP * (1 + Math.floor((e - GOD) / STEP))), dan = (e) => (e < GOD ? 0 : 1 + Math.floor((e - GOD) / STEP))
  // what a king does more of, and a god's own rite
  const HIGH = {
    chochin: ['火の玉が九つに増え、大きくはじける', '大火輪', '四方八方へ火の輪を放つ'],
    karakasa: ['踏みつけのあと、もう一度地面が揺れる', '傘の雨', '敵の群れへ次々に降りかかる'],
    hitotsu: ['光が五本に増える', '千里眼', '光の帯がぐるりと一周する'],
    onibi: ['火が三つに分かれて回る', '葬列の火', '敵の足もとから火柱を上げる'],
    fox: ['狐火が十四に増える', '狐の嫁入り', '三十の狐火がいっせいに走る'],
    kappa: ['前と後ろの両方へ波を起こす', '大洪水', '全方向へ水を押し流す'],
    itachi: ['竜巻を二つ呼ぶ', '神風', '四つの竜巻を一度に放つ'],
    tanuki: ['腹鼓がさらに遠くまで届く', '八百八狸', '見える敵をすべて止め、大きく癒す'],
    azuki: ['小豆が三筋に増え、敵を貫く', '小豆の雨', '小豆を渦のようにまき散らす'],
    kotsu: ['骨が四本に増え、九回まで跳ねる', '百骨の舞', '十四本の骨が町じゅうを跳ね回る'],
    rokuro: ['首が続けて二度なぎ払う', '長首の輪', '首が三度、遠くまで駆けめぐる'],
    tsurube: ['続けて三つ落ちてくる', '奈落落とし', '巨大な首が落ち、あたり一帯を吹き飛ばす'],
    raiju: ['雷が八体に増える', '雷の宴', '二十六の雷が降りそそぐ'],
    yukion: ['吹雪がさらに広がり、長く凍らせる', '白魔', '見える敵をすべて凍らせる'],
    kumo: ['巣を二つ同時に張る', '千の巣', '敵の足もとへ九つの巣を張る'],
    nuri: ['前と後ろへ同時に壁を走らせる', '万里の壁', '四方へ壁を走らせ、すべてを押し返す'],
    koma: ['続けて二度、突進する', '獅子奮迅', '獅子の群れが、行く手を駆け抜ける'],
    oni: ['地割れが三方へ広がる', '大江山', '行く手の果てまで大地を割る'],
  }
  // id: [seal, name, text, max, weight]
  const FUDA = {
    might: ['力', '怪力', '行列すべての攻撃 +15%', 6, 10],
    tempo: ['拍', '祭囃子', '行列の攻撃が 12% 早くなる', 5, 10],
    wide: ['広', '大きな影', '技の届く広さ +12%', 4, 8],
    line: ['列', '長い行列', '連れて歩ける妖怪 +3', 5, 9],
    bond: ['縁', '縁結び', '妖怪が仲間になりやすい', 3, 8],
    bell: ['鈴', '魔除けの鈴', '自分の鈴が強く、広く響く', 5, 9],
    feet: ['足', '韋駄天', '歩く速さ +9%', 3, 7],
    body: ['飯', '大きな握り飯', '体力の上限 +25、40回復', 4, 7],
    bath: ['湯', '隠し湯', '体力が少しずつ戻る', 3, 6],
    pull: ['招', '招き猫', '人魂を引き寄せる広さ +40%', 3, 6],
    ward: ['守', '厄除け', '受けるダメージ −12%', 3, 6],
    luck: ['会', '会心', '10%の確率でダメージ2.5倍', 4, 7],
    ember: ['燃', '残り火', '火の技が敵を燃やし続ける', 3, 6],
    skill: ['技', '技の冴え', '自分の技が強くなり、12%早く使える', 4, 8],
    lamp: ['灯', '灯の加護', '提灯の光が、近くの敵を焼き続ける', 4, 7],
    dodge: ['躱', '身かわし', '9%の確率で傷を受けない', 3, 6],
    abyss: ['深', '底なしの力', '行列の攻撃 +8%。何枚でも重なる', 999, 7],
    chill: ['凍', '丑三つ時', '敵を遅くする技が、さらに強く長く効く', 2, 5],
  }
  // the lantern bearer's own: [seal, name, text, seconds between uses]
  const ACTIVE = {
    dash: ['走', '影走り', '向いている方へ駆け抜ける。その間は傷を受けず、触れた敵を斬る', 5],
    bell: ['鈴', '大鈴', 'まわりの敵を吹き飛ばして止め、敵の弾をすべて消す', 13],
    lamp: ['灯', '置き灯籠', '足もとに灯籠を置く。光の中の敵は遅くなって焼け、自分は癒える', 16],
    call: ['令', '総がかり', '四秒のあいだ、行列が三倍の早さで攻める', 18],
    decoy: ['身', '身代わり地蔵', '地蔵が六秒のあいだ敵を引きつけ、最後にはじける', 17, 120],
    feast: ['招', '百鬼の招き', '近くの妖怪を二体、その場で目を回させる', 24, 200],
  }
  const PASSIVE = {
    pack: ['連', '妖怪好き', '妖怪を二体多く連れて出発する'],
    guts: ['屈', '不屈', '倒れても一度だけ、体力半分で立ち上がる'],
    craft: ['巧', '道具上手', '道具の効き目が五割増しになる'],
    eye: ['目', '目利き', '道具が二倍よく見つかり、人魂を遠くから拾える'],
    tale: ['語', '語り部', '人魂から得る力が 20% 増える'],
    echo: ['響', '鈴鳴り', '鈴が 25% 早く鳴り、敵の弾も消す'],
    twin: ['双', '双子の縁', 'お札で呼び寄せると、二体いっしょに来る', 0, 150],
    rite: ['奥', '奥義の心', '神になった妖怪が、奥義を 40% 早く放つ', 0, 180],
  }
  // who carries the lantern: [name, text, cost, art]
  const HERO = {
    suzu: ['お鈴', '連れて歩ける妖怪 +2。はじめての夜に向く', 0, 'child'],
    tengu: ['小天狗', '足が 12% 速く、技が 25% 早く使える。体力 −15', 80, 'tengu'],
    yuki: ['雪ん子', 'そばに寄った敵が、いつも遅くなる', 150, 'yuki'],
    neko: ['猫又', '妖怪が目を回しやすく、鬼火を二体連れて出発する。体力 −25', 220, 'neko'],
  }
  // bought with virtue at the shrine, kept for good: [seal, name, text, price of each step]
  const SHRINE = {
    oil: ['油', '灯油', '体力の上限 +10', [20, 40, 70, 110, 160]],
    pray: ['祈', '祈り', '行列の攻撃 +5%', [30, 50, 80, 120, 170, 230]],
    shoe: ['鞋', '草鞋', '歩く速さ +3%', [25, 50, 90, 140]],
    line: ['綱', '長い綱', '連れて歩ける妖怪 +1', [30, 60, 100, 150]],
    tie: ['縁', '良縁', '妖怪が 8% 仲間になりやすい', [25, 50, 90, 140]],
    roll: ['引', '引き直し', 'お札を引き直せる回数 +1', [30, 70, 130]],
    luck: ['善', '積善', 'もらえる徳 +10%', [30, 60, 100, 150]],
    friend: ['友', '古なじみ', '前の夜にいちばん育った妖怪を、一体連れて出発する', [60, 180]],
  }
  // things to pick up: [name, text, weight, colour, short label]
  const TOOL = {
    dango: ['団子', '体力が30戻る', 5, [1.1, 0.6, 0.7], '回復'],
    peach: ['仙桃', '体力がすべて戻る', 0.8, [1.3, 0.45, 0.65], '回復'],
    glass: ['時止めの砂時計', '敵も弾も五秒止まる', 1.3, [0.35, 1.1, 1.5], '時止め'],
    taiko: ['雷太鼓', 'まわりの敵すべてに雷を落とす', 1.6, [1.5, 1, 0.25], '落雷'],
    club: ['鬼の金棒', '十秒のあいだ攻撃が二倍', 1.4, [1, 0.4, 1.4], '攻撃'],
    ofuda: ['結界札', '三度まで傷を防ぐ', 1.7, [1.4, 0.5, 0.3], '結界'],
    fue: ['人魂の笛', '落ちている人魂をすべて集める', 1.1, [0.3, 0.9, 1.3], '集める'],
  }
  // each place in the night's order can be filled by one of a few; the pick changes nightly
  const SLOT = { chochin: ['chochin', 'azuki'], karakasa: ['karakasa', 'kotsu', 'koma'], hitotsu: ['hitotsu', 'rokuro'], onibi: ['onibi', 'tsurube'], fox: ['fox', 'raiju'], kappa: ['kappa', 'yukion', 'oni'], itachi: ['itachi', 'kumo'], tanuki: ['tanuki', 'nuri'] }
  // from second: kinds with weights, how many walk at once, arrivals per second
  const NIGHT = [
    [0, { chochin: 1 }, 16, 1.5], [30, { chochin: 3, karakasa: 2 }, 26, 2.1], [65, { karakasa: 2, hitotsu: 2, chochin: 2 }, 40, 2.8], [100, { hitotsu: 3, onibi: 2, chochin: 1 }, 55, 3.4],
    [135, { onibi: 2, fox: 2, karakasa: 2 }, 70, 4], [175, { fox: 3, kappa: 2, hitotsu: 2 }, 72, 4.2], [210, { chochin: 2, onibi: 2 }, 45, 2.6],
    [255, { kappa: 3, itachi: 2, karakasa: 2 }, 130, 8.5], [300, { itachi: 3, fox: 2, tanuki: 1 }, 150, 10.5], [345, { tanuki: 2, kappa: 2, onibi: 3, hitotsu: 2 }, 190, 14], [385, { chochin: 1, karakasa: 1, hitotsu: 1, onibi: 1, fox: 1, kappa: 1, itachi: 1, tanuki: 1 }, 230, 18], [420, { onibi: 2, hitotsu: 2, chochin: 2, itachi: 1 }, 90, 6],
  ]
  // set pieces: [second, what, detail]
  const EVENTS = [[52, 'ring', 'chochin', 14], [90, 'elite', 'karakasa'], [128, 'ring', 'onibi', 18], [160, 'elite', 'hitotsu'], [195, 'ring', 'hitotsu', 18], [210, 'boss', 'wheel'], [275, 'elite', 'kappa'], [292, 'ring', 'fox', 22], [325, 'elite', 'itachi'], [340, 'ring', 'onibi', 30], [372, 'elite', 'tanuki'], [400, 'ring', 'karakasa', 32], [420, 'boss', 'gasha']]
  const BOSS = { wheel: { n: '輪入道', hp: 3200, d: 19, v: 1.7, r: 1.5 }, gasha: { n: 'がしゃどくろ', hp: 120000, d: 23, v: 0.75, r: 2.2 } }
  return { SLOT, YOKAI, FUDA, TOOL, ACTIVE, PASSIVE, HERO, SHRINE, NIGHT, EVENTS, BOSS, name, RANK, WORTH, KING, GOD, STEP, grade, nextAt, dan, HIGH, KEYS: Object.keys(YOKAI) }
})()
