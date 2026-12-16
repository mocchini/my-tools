const rows = (s) =>
  s
    .trim()
    .split('\n')
    .map((line) => line.split(' '))
const regions = '北海道 東北 関東 中部 近畿 中国 四国 九州・沖縄'.split(' ')
// Tile coordinates are one-based, west to east and north to south.
const prefs = rows(`
北海道 ほっかいどう 札幌 さっぽろ 0 12 1
青森 あおもり 青森 あおもり 1 11 2
岩手 いわて 盛岡 もりおか 1 12 3
宮城 みやぎ 仙台 せんだい 1 12 4
秋田 あきた 秋田 あきた 1 11 3
山形 やまがた 山形 やまがた 1 11 4
福島 ふくしま 福島 ふくしま 1 12 5
茨城 いばらき 水戸 みと 2 12 6
栃木 とちぎ 宇都宮 うつのみや 2 11 6
群馬 ぐんま 前橋 まえばし 2 10 6
埼玉 さいたま さいたま さいたま 2 11 7
千葉 ちば 千葉 ちば 2 12 8
東京 とうきょう 新宿区 しんじゅくく 2 11 8
神奈川 かながわ 横浜 よこはま 2 11 9
新潟 にいがた 新潟 にいがた 3 10 5
富山 とやま 富山 とやま 3 8 5
石川 いしかわ 金沢 かなざわ 3 7 5
福井 ふくい 福井 ふくい 3 7 6
山梨 やまなし 甲府 こうふ 3 10 8
長野 ながの 長野 ながの 3 9 6
岐阜 ぎふ 岐阜 ぎふ 3 8 6
静岡 しずおか 静岡 しずおか 3 10 9
愛知 あいち 名古屋 なごや 3 8 8
三重 みえ 津 つ 4 7 9
滋賀 しが 大津 おおつ 4 7 7
京都 きょうと 京都 きょうと 4 6 7
大阪 おおさか 大阪 おおさか 4 6 8
兵庫 ひょうご 神戸 こうべ 4 5 7
奈良 なら 奈良 なら 4 6 9
和歌山 わかやま 和歌山 わかやま 4 5 10
鳥取 とっとり 鳥取 とっとり 5 4 6
島根 しまね 松江 まつえ 5 3 6
岡山 おかやま 岡山 おかやま 5 4 7
広島 ひろしま 広島 ひろしま 5 3 7
山口 やまぐち 山口 やまぐち 5 2 7
徳島 とくしま 徳島 とくしま 6 5 9
香川 かがわ 高松 たかまつ 6 5 8
愛媛 えひめ 松山 まつやま 6 4 8
高知 こうち 高知 こうち 6 4 9
福岡 ふくおか 福岡 ふくおか 7 2 8
佐賀 さが 佐賀 さが 7 1 8
長崎 ながさき 長崎 ながさき 7 1 9
熊本 くまもと 熊本 くまもと 7 2 9
大分 おおいた 大分 おおいた 7 3 8
宮崎 みやざき 宮崎 みやざき 7 3 10
鹿児島 かごしま 鹿児島 かごしま 7 2 10
沖縄 おきなわ 那覇 なは 7 1 12
`).map(([name, kana, city, reading, r, x, y], id) => ({
  name,
  kana,
  city,
  reading,
  region: regions[r],
  r: +r,
  x: +x,
  y: +y,
  id,
}))
const popular = [0, 12, 25, 26, 39, 46, 22, 1].map((i) => prefs[i])
const words = rows(`
apple りんご 🍎 0
banana バナナ 🍌 0
cat ねこ 🐱 1
dog いぬ 🐶 1
elephant ぞう 🐘 1
fish さかな 🐟 1
grapes ぶどう 🍇 0
horse うま 🐴 1
ice_cream アイスクリーム 🍨 0
juice ジュース 🧃 0
kite たこあげのたこ 🪁 6
lion ライオン 🦁 1
moon つき 🌙 2
nose はな 👃 3
octopus たこ 🐙 1
pig ぶた 🐷 1
queen じょおう 👸 6
rabbit うさぎ 🐰 1
sun たいよう ☀️ 2
train でんしゃ 🚃 4
umbrella かさ ☂️ 6
violin バイオリン 🎻 6
whale くじら 🐳 1
xylophone もっきん 🎶 6
yellow きいろ 🟡 5
zebra しまうま 🦓 1
bird とり 🐦 1
frog かえる 🐸 1
tiger とら 🐯 1
panda パンダ 🐼 1
monkey さる 🐵 1
mouse ねずみ 🐭 1
sheep ひつじ 🐑 1
cow うし 🐮 1
duck あひる 🦆 1
egg たまご 🥚 0
bread パン 🍞 0
rice ごはん 🍚 0
milk ぎゅうにゅう 🥛 0
cake ケーキ 🍰 0
peach もも 🍑 0
lemon レモン 🍋 0
strawberry いちご 🍓 0
carrot にんじん 🥕 0
tomato トマト 🍅 0
star ほし ⭐ 2
tree き 🌳 2
flower はな 🌷 2
rain あめ 🌧️ 2
snow ゆき ❄️ 2
rainbow にじ 🌈 2
mountain やま ⛰️ 2
ear みみ 👂 3
eye め 👁️ 3
hand て ✋ 3
foot あし 🦶 3
tooth は 🦷 3
car くるま 🚗 4
bus バス 🚌 4
ship ふね 🚢 4
bike じてんしゃ 🚲 4
plane ひこうき ✈️ 4
red あか 🔴 5
blue あお 🔵 5
green みどり 🟢 5
black くろ ⚫ 5
white しろ ⚪ 5
book ほん 📕 6
ball ボール ⚽ 6
pen ペン 🖊️ 6
one いち 1️⃣ 7
two に 2️⃣ 7
three さん 3️⃣ 7
four よん 4️⃣ 7
five ご 5️⃣ 7
six ろく 6️⃣ 7
seven なな 7️⃣ 7
eight はち 8️⃣ 7
nine きゅう 9️⃣ 7
ten じゅう 🔟 7
dolphin イルカ 🐬 1
penguin ペンギン 🐧 1
turtle かめ 🐢 1
snail かたつむり 🐌 1
butterfly ちょうちょ 🦋 1
bee はち 🐝 1
owl ふくろう 🦉 1
crab かに 🦀 1
giraffe きりん 🦒 1
bear くま 🐻 1
fox きつね 🦊 1
shark サメ 🦈 1
watermelon すいか 🍉 0
cherries さくらんぼ 🍒 0
potato じゃがいも 🥔 0
corn とうもろこし 🌽 0
pineapple パイナップル 🍍 0
cheese チーズ 🧀 0
cookie クッキー 🍪 0
pizza ピザ 🍕 0
honey はちみつ 🍯 0
pear なし 🍐 0
cloud くも ☁️ 2
volcano かざん 🌋 2
wave なみ 🌊 2
leaf はっぱ 🍃 2
rocket ロケット 🚀 4
helicopter ヘリコプター 🚁 4
tractor トラクター 🚜 4
taxi タクシー 🚕 4
purple むらさき 🟣 5
orange オレンジいろ 🟠 5
guitar ギター 🎸 6
drum たいこ 🥁 6
pencil えんぴつ ✏️ 6
chair いす 🪑 6
clock とけい 🕰️ 6
bed ベッド 🛏️ 6
key かぎ 🔑 6
camera カメラ 📷 6
`).map(([en, ja, pic, type]) => ({ en: en.replace('_', ' '), ja, pic, type: +type }))
const alphabet = words.slice(0, 26).map((w) => w.en[0].toUpperCase())
const types = ['たべもの・のみもの', 'いきもの', 'しぜん', 'からだ', 'のりもの', 'いろ', 'くらし', 'かず']
const phrases = [
  [
    ['I am happy!', 'うれしい！', '😄'],
    ['Yes!', 'はい', '👍'],
    ['No!', 'いいえ', '🙅'],
    ['I love you!', 'だいすき', '❤️'],
    ['Green', 'みどり', '🟢'],
    ['Yellow', 'きいろ', '🟡'],
    ['Purple', 'むらさき', '🟣'],
    ['One', 'いち', '1️⃣'],
    ['Four', 'よん', '4️⃣'],
    ['Five', 'ご', '5️⃣'],
    ['Dog', 'いぬ', '🐶'],
    ['Cat', 'ねこ', '🐱'],
    ['Hello!', 'こんにちは', '👋'],
    ['Thank you!', 'ありがとう', '🙏'],
    ['Good night!', 'おやすみ', '😴'],
    ['Good morning!', 'おはよう', '🌅'],
    ['Red', 'あか', '🔴'],
    ['Blue', 'あお', '🔵'],
    ['Two', 'に', '2️⃣'],
    ['Three', 'さん', '3️⃣'],
  ],
  [
    ['I play soccer.', 'サッカーをする', '⚽'],
    ['I play the guitar.', 'ギターをひく', '🎸'],
    ['I ride a bike.', 'じてんしゃにのる', '🚲'],
    ['I see a rainbow.', 'にじがみえる', '🌈'],
    ['It is snowing.', 'ゆきがふっている', '❄️'],
    ['I like pizza.', 'ピザがすき', '🍕'],
    ['I drink milk.', 'ぎゅうにゅうをのむ', '🥛'],
    ['I read a book.', 'ほんをよむ', '📕'],
    ['I have a rabbit.', 'うさぎをかっている', '🐰'],
    ['I see a bird.', 'とりがみえる', '🐦'],
    ['I have a camera.', 'カメラをもっている', '📷'],
    ['I wear a hat.', 'ぼうしをかぶる', '🎩'],
    ['I like apples.', 'りんごがすき', '🍎'],
    ['I like bananas.', 'バナナがすき', '🍌'],
    ['I have a dog.', 'いぬをかっている', '🐶'],
    ['I have a cat.', 'ねこをかっている', '🐱'],
    ['I am at school.', 'がっこうにいる', '🏫'],
    ['It is sunny.', 'はれだよ', '☀️'],
    ['It is raining.', 'あめだよ', '🌧️'],
    ['I am at home.', 'いえにいる', '🏠'],
  ],
  [
    ['What do bees make?', 'はちがつくるものは？', 'Honey.'],
    ['What is two plus three?', '２たす３は？', 'Five.'],
    ['What animal says meow?', 'ニャーとなくのは？', 'A cat.'],
    ['What day comes after Monday?', 'げつようびのつぎは？', 'Tuesday.'],
    ['What do you use to take photos?', 'しゃしんをとるどうぐは？', 'A camera.'],
    ['Which fruit is long and yellow?', 'ながくてきいろいくだものは？', 'A banana.'],
    ['What do you use to hear?', 'なにできくの？', 'My ears.'],
    ['How old are you?', 'なんさい？', "I'm eight."],
    ['Where are you?', 'どこにいるの？', "I'm at school."],
    ['What color is the sky on a clear day?', 'はれたそらのいろは？', 'Blue.'],
    ['What is your name?', 'なまえは？', "I'm Yuki."],
    ['How are you?', 'げんき？', "I'm fine."],
  ],
]

// Pattern codes: h horizontal, v vertical, n Nordic, otherwise custom.
const flags = rows(`
にほん Japan アジア とうきょう jp
アメリカ United_States 北アメリカ ワシントンD.C. us
イギリス United_Kingdom ヨーロッパ ロンドン uk
フランス France ヨーロッパ パリ v002654.ffffff.ed2939
かんこく South_Korea アジア ソウル kr
ちゅうごく China アジア ペキン cn
イタリア Italy ヨーロッパ ローマ v009246.ffffff.ce2b37
ドイツ Germany ヨーロッパ ベルリン h000000.dd0000.ffce00
インド India アジア ニューデリー in
ブラジル Brazil 南アメリカ ブラジリア br
カナダ Canada 北アメリカ オタワ ca
スイス Switzerland ヨーロッパ ベルン ch
オランダ Netherlands ヨーロッパ アムステルダム hae1c28.ffffff.21468b
ロシア Russia ヨーロッパ モスクワ hffffff.0039a6.d52b1e
オーストリア Austria ヨーロッパ ウィーン hed2939.ffffff.ed2939
ポーランド Poland ヨーロッパ ワルシャワ hffffff.dc143c
インドネシア Indonesia アジア ジャカルタ hff0000.ffffff
ウクライナ Ukraine ヨーロッパ キーウ h0057b7.ffd700
スウェーデン Sweden ヨーロッパ ストックホルム n006aa7.fecc02
フィンランド Finland ヨーロッパ ヘルシンキ nffffff.002f6c
デンマーク Denmark ヨーロッパ コペンハーゲン nc8102e.ffffff
ノルウェー Norway ヨーロッパ オスロ nba0c2f.ffffff.00205b
タイ Thailand アジア バンコク ha51931.f4f5f8.2d2a4a.2d2a4a.f4f5f8.a51931
ベトナム Vietnam アジア ハノイ vn
バングラデシュ Bangladesh アジア ダッカ bd
ナイジェリア Nigeria アフリカ アブジャ v008751.ffffff.008751
ベルギー Belgium ヨーロッパ ブリュッセル v000000.fdda24.ef3340
アイルランド Ireland ヨーロッパ ダブリン v169b62.ffffff.ff883e
アルゼンチン Argentina 南アメリカ ブエノスアイレス ar
チリ Chile 南アメリカ サンティアゴ cl
アイスランド Iceland ヨーロッパ レイキャビク n02529c.ffffff.dc1e35
コートジボワール Ivory_Coast アフリカ ヤムスクロ vf77f00.ffffff.009e60
ルーマニア Romania ヨーロッパ ブカレスト v002b7f.fcd116.ce1126
ハンガリー Hungary ヨーロッパ ブダペスト hce2939.ffffff.477050
ブルガリア Bulgaria ヨーロッパ ソフィア hffffff.00966e.d62612
エストニア Estonia ヨーロッパ タリン h0072ce.000000.ffffff
リトアニア Lithuania ヨーロッパ ビリニュス hffb81c.006a44.c1272d
ガボン Gabon アフリカ リーブルビル h009e60.fcd116.3a75c4
シエラレオネ Sierra_Leone アフリカ フリータウン h1eb53a.ffffff.0072c6
ボリビア Bolivia 南アメリカ スクレ hd52b1e.f9e300.007934
マリ Mali アフリカ バマコ v14b53a.fcd116.ce1126
ギニア Guinea アフリカ コナクリ vce1126.fcd116.009460
`).map(([ja, en, region, city, code]) => ({ ja, en: en.replace('_', ' '), region, city, code }))
function flag({ code }) {
  const W = code === 'ch' ? 100 : code === 'uk' ? 200 : code === 'us' ? 190 : 150
  const rect = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`
  const bg = (c) => rect(0, 0, W, 100, c)
  const five = (x, y, r, c, a = 0) =>
    group(
      x,
      y,
      path(
        draw(10, (i) => {
          let t = (i * Math.PI) / 5,
            l = i % 2 ? r * 0.382 : r
          return (i ? 'L' : 'M') + Math.sin(t) * l + ' ' + -Math.cos(t) * l
        }) + 'Z',
        c,
      ),
      1,
      a,
    )
  const cross = (x, w, c) => rect(x - w / 2, 0, w, 100, c) + rect(0, 50 - w / 2, W, w, c)
  const bands = (cs, v = false) =>
    draw(cs.length, (i) =>
      v
        ? rect((i * W) / cs.length, 0, W / cs.length + 0.1, 100, cs[i])
        : rect(0, (i * 100) / cs.length, W, 100 / cs.length + 0.1, cs[i]),
    )
  const R = '#ff0000',
    Y = '#ffde00',
    B = '#012169',
    K = '#000'
  let [a, b, c] = code
    .slice(1)
    .split('.')
    .map((h) => '#' + h)
  let body
  if (code.includes('.'))
    body =
      code[0] === 'n'
        ? bg(a) + cross(55, c ? 27 : 17, b) + (c ? cross(55, 13, c) : '')
        : bands(
            [
              a,
              b,
              c,
              ...code
                .slice(1)
                .split('.')
                .slice(3)
                .map((h) => '#' + h),
            ].filter(Boolean),
            code[0] === 'v',
          )
  else
    body = {
      jp: () => bg(white) + oval(75, 50, 30, '#bc002d'),
      bd: () => bg('#006a4e') + oval(67, 50, 30, '#f42a41'),
      vn: () => bg('#da251d') + five(75, 50, 30, Y),
      cn: () =>
        bg('#ee1c25') +
        five(25, 25, 15, Y) +
        [
          [50, 10],
          [60, 20],
          [60, 35],
          [50, 45],
        ]
          .map(([x, y]) => five(x, y, 5, Y, (Math.atan2(25 - x, y - 25) * 180) / Math.PI))
          .join(''),
      us: () =>
        bands(seq(13, (i) => (i % 2 ? white : '#b31942'))) +
        rect(0, 0, 76, 700 / 13, '#0a3161') +
        draw(9, (i) =>
          draw(6 - (i % 2), (j) => five(((1 + (i % 2) + 2 * j) * 76) / 12, ((i + 1) * 70) / 13, 3.08, white)),
        ),
      uk: () =>
        bg(B) +
        path('M0 0L200 100M0 100L200 0', 'none', white, 20) +
        path(
          'M0 0L100 50 85 50 0 7.5Z M200 100L100 50 115 50 200 92.5Z M200 0L100 50 100 42.5 185 0Z M0 100L100 50 100 57.5 15 100Z',
          '#c8102e',
        ) +
        cross(100, 33.33, white) +
        cross(100, 20, '#c8102e'),
      kr: () =>
        bg(white) +
        group(
          75,
          50,
          oval(0, 0, 25, '#cd2e3a') +
            path('M-25 0A25 25 0 0 0 25 0A12.5 12.5 0 0 0 0 0A12.5 12.5 0 0 1 -25 0', '#0047a0'),
          1,
          33.69,
        ) +
        draw(4, (i) =>
          group(
            i % 2 ? 117 : 33,
            i > 1 ? 78 : 22,
            draw(3, (j) =>
              [0, 5, 2, 7][i] & (1 << j)
                ? rect(j * 6 - 8, -12, 4, 10, K) + rect(j * 6 - 8, 2, 4, 10, K)
                : rect(j * 6 - 8, -12, 4, 24, K),
            ),
            1,
            [34, -34, -34, 34][i],
          ),
        ),
      in: () =>
        bands(['#ff9933', white, '#138808']) +
        oval(75, 50, 15, 'navy') +
        oval(75, 50, 13.5, white) +
        draw(24, (i) => group(75, 50, path('M0 0V14', 'none', 'navy', 0.8), 1, i * 15)) +
        oval(75, 50, 2, 'navy'),
      br: () =>
        bg('#009c3b') +
        path('M13 50L75 8 137 50 75 92Z', '#ffdf00') +
        oval(75, 50, 25, '#002776') +
        path('M52 42Q75 40 97 60', 'none', white, 4) +
        draw(12, (i) => oval(59 + i * 2.7, 54 + ((i * 7) % 13), 1, white)),
      ca: () =>
        bg(white) +
        rect(0, 0, 37.5, 100, R) +
        rect(112.5, 0, 37.5, 100, R) +
        path(
          'M75 9L82 26 90 21 85 45 98 33 100 40 109 38 105 51 110 54 89 68 92 75 77 72 77 91 73 91 73 72 58 75 61 68 40 54 45 51 41 38 50 40 52 33 65 45 60 21 68 26Z',
          R,
        ),
      ch: () => bg(R) + rect(40, 19, 20, 62, white) + rect(19, 40, 62, 20, white),
      ar: () =>
        bands(['#74acdf', white, '#74acdf']) +
        draw(32, (i) => group(75, 50, path('M0 0V13', 'none', '#d69922', 1), 1, i * 11.25)) +
        oval(75, 50, 7, '#f6b40e'),
      cl: () => bands([white, '#d52b1e']) + rect(0, 0, 50, 50, '#0039a6') + five(25, 25, 15, white),
    }[code]()
  return '<span class="flag">' + svg(body, W, 100) + '</span>'
}
