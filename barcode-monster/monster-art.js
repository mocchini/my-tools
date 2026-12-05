const monsterGroups = [
  { category: "獣", species: [
    ["wolf", "モフウルフ", "オオカミ"],
    ["panda", "ミルパンダ", "パンダ"],
    ["tiger", "トラヴォルト", "トラ"],
    ["gorilla", "ゴリガード", "ゴリラ"],
    ["kangaroo", "カンガルーク", "カンガルー"],
    ["polar-bear", "ポラシェル", "ホッキョクグマ"],
    ["hedgehog", "ハリグリ", "ハリネズミ"],
    ["quokka", "クオッコ", "クオッカ"],
    ["rhinoceros", "サイガン", "サイ"],
    ["aardvark", "ツチブロ", "ツチブタ"]
  ] },
  { category: "虫", species: [
    ["ladybug", "テントリカ", "テントウムシ"],
    ["honeybee", "ミツポロン", "ミツバチ"],
    ["stag-beetle", "ノコギラン", "クワガタ"],
    ["grasshopper", "ゲコリッパ", "バッタ"],
    ["firefly", "ホタルーメ", "ホタル"],
    ["spider", "アラクネム", "クモ"],
    ["scorpion", "サソリオ", "サソリ"],
    ["silkworm", "カイコロ", "カイコ"],
    ["mantis", "カマギリオ", "カマキリ"],
    ["luna-moth", "ルナマユ", "オオミズアオ"]
  ] },
  { category: "植物", species: [
    ["lily", "リリベル", "ユリ"],
    ["white-clover", "クローバン", "シロツメクサ"],
    ["bamboo", "バンブレイド", "竹"],
    ["cherry-blossom", "サクラン", "桜"],
    ["orchid", "ランプラン", "蘭"],
    ["baobab", "バウバオ", "バオバブ"],
    ["dandelion", "キョダンデ", "タンポポ"],
    ["sensitive-plant", "ペコジギ", "オジギソウ"],
    ["venus-flytrap", "ハエトリガル", "ハエトリグサ"],
    ["pitcher-plant", "ウツカズラ", "ウツボカズラ"]
  ] },
  { category: "鉱物", species: [
    ["ruby", "ルビクロー", "ルビー"],
    ["sapphire", "サファリス", "サファイア"],
    ["amber", "コハクラ", "琥珀"],
    ["magnetite", "マグネイル", "磁鉄鉱"],
    ["coral-stone", "コーラルム", "サンゴ石"],
    ["obsidian", "セキルガ", "黒曜石"],
    ["moonstone", "ムーンジェム", "月長石"],
    ["opal", "オパルル", "オパール"],
    ["pyrite", "キテッキョ", "黄鉄鉱"],
    ["bismuth", "ビスダンド", "ビスマス結晶"]
  ] },
  { category: "道具", species: [
    ["lantern", "ランタンコ", "ランタン"],
    ["key", "カギノア", "鍵"],
    ["table-clock", "クロックル", "置時計"],
    ["teapot", "ポットモ", "ティーポット"],
    ["hammer", "ハンマオ", "ハンマー"],
    ["paintbrush", "フデゴン", "絵筆"],
    ["coin-purse", "ガマロック", "がまぐち財布"],
    ["watering-can", "ジョロッピ", "じょうろ"],
    ["anchor", "イカリガルド", "錨"],
    ["scissors", "ハサキッタ", "裁ちばさみ"]
  ] },
  { category: "精霊", species: [
    ["fire-spirit", "フレイラ", "炎の精"],
    ["mist-spirit", "ネビュリ", "霧の精"],
    ["fairy", "ピクシア", "妖精"],
    ["gnome", "ノームル", "小人"],
    ["wind-spirit", "ゼフィロン", "風の精"],
    ["star-spirit", "ホシルナ", "星の精"],
    ["magic-circle-spirit", "ルーンラム", "魔法陣の精"],
    ["dappled-light", "コモレビィ", "木漏れ日の精"],
    ["echo-spirit", "ザンキョウガ", "残響の精"],
    ["salt-spirit", "シオコロ", "塩の精"]
  ] },
  { category: "ドラゴン族", species: [
    ["western-dragon", "グラヴォーン", "西洋竜"],
    ["eastern-dragon", "セイリュオン", "東洋竜"],
    ["pterosaur", "ペンドレイク", "翼竜"],
    ["hydra", "ヒュドラクト", "ヒュドラ"],
    ["wyvern", "ワイヴェル", "ワイバーン"],
    ["earth-dragon", "コモドラ", "地竜"],
    ["sea-dragon", "シードラク", "海竜"],
    ["feather-dragon", "ハネピヨル", "羽毛竜"],
    ["mirror-dragon", "キョウリュエル", "鏡面竜"],
    ["twin-tail-dragon", "ツインヴァル", "双尾竜"]
  ] },
  { category: "ゾンビ族", species: [
    ["zombie", "ゾンビット", "ゾンビ"],
    ["mummy", "マミラン", "ミイラ"],
    ["skeleton", "ガシャロ", "骸骨"],
    ["frankenstein-monster", "フランケル", "人造人間"],
    ["vampire", "ヴァンピコ", "吸血鬼"],
    ["ghoul", "グールン", "グール"],
    ["cursed-scarecrow", "カカシード", "呪いの案山子"],
    ["zombie-rabbit", "ゾンピョン", "ゾンビウサギ"],
    ["frozen-undead", "ヒョウボウジャ", "氷漬けの亡者"],
    ["zombie-baker", "パングール", "ゾンビのパン職人"]
  ] },
  { category: "魚族", species: [
    ["shark", "サメギア", "サメ"],
    ["pufferfish", "パファロン", "フグ"],
    ["ray", "ヒラエイル", "エイ"],
    ["goldfish", "キントトラ", "キンギョ"],
    ["koi", "コイリュウ", "錦鯉"],
    ["hammerhead-shark", "ハンマーヘド", "シュモクザメ"],
    ["seahorse", "タツノキュウ", "タツノオトシゴ"],
    ["flying-fish", "トビフィン", "トビウオ"],
    ["moray-eel", "ウツボルグ", "ウツボ"],
    ["lionfish", "ミノハリオ", "ミノカサゴ"]
  ] },
  { category: "鳥族", species: [
    ["eagle", "ワシオン", "ワシ"],
    ["crow", "ブラクロー", "カラス"],
    ["flamingo", "モモラル", "フラミンゴ"],
    ["parrot", "パロピピ", "オウム"],
    ["hummingbird", "ハミングル", "ハチドリ"],
    ["swallow", "ツバメイル", "ツバメ"],
    ["kiwi-bird", "キーウィル", "キーウィ"],
    ["penguin-chick", "ペンモフ", "コウテイペンギンのひな"],
    ["cassowary", "カソウザン", "ヒクイドリ"],
    ["shoebill", "ハシボルト", "ハシビロコウ"]
  ] },
  { category: "幽霊族", species: [
    ["white-ghost", "ウラメロ", "白い幽霊"],
    ["will-o-the-wisp", "ガイコウ", "鬼火"],
    ["jack-o-lantern", "カボチャム", "ジャック・オー・ランタン"],
    ["nightmare", "ノクタベッド", "悪夢"],
    ["haunted-armor", "シュラバン", "呪いの鎧"],
    ["grim-reaper", "レイスベル", "死神"],
    ["ghost-cat", "オンネコ", "化け猫"],
    ["umbrella-ghost", "カサぴょん", "傘おばけ"],
    ["banshee", "バンシェイド", "バンシー"],
    ["spectral-hand", "ユビユラ", "幽霊の手"]
  ] },
  { category: "果物族", species: [
    ["peach", "ピチリーナ", "桃"],
    ["cherry", "チェリス", "さくらんぼ"],
    ["pear", "ナシノア", "梨"],
    ["kiwifruit", "キウロン", "キウイフルーツ"],
    ["dragon-fruit", "ドラゴフル", "ドラゴンフルーツ"],
    ["mango", "マンゴロ", "マンゴー"],
    ["lemon", "レモリオ", "レモン"],
    ["lychee", "ライチピュル", "ライチ"],
    ["pomegranate", "ザクロガイスト", "ザクロ"],
    ["rambutan", "ランブゥ", "ランブータン"]
  ] },
  { category: "爬虫族", species: [
    ["sea-turtle", "カメグリム", "ウミガメ"],
    ["crocodile", "クロコル", "ワニ"],
    ["python-snake", "ニシキューブ", "ニシキヘビ"],
    ["chameleon", "カメレオル", "カメレオン"],
    ["gecko", "ヤモリップ", "ヤモリ"],
    ["cobra", "コブラージ", "コブラ"],
    ["iguana", "イグニグア", "イグアナ"],
    ["worm-lizard", "ホルミミ", "ミミズトカゲ"],
    ["frilled-lizard", "エリマギオン", "エリマキトカゲ"],
    ["thorny-devil", "トゲモロク", "モロクトカゲ"]
  ] },
  { category: "深海族", species: [
    ["flapjack-octopus", "メンダルカ", "メンダコ"],
    ["giant-squid", "ダイオウル", "ダイオウイカ"],
    ["frilled-shark", "ラブキュラ", "ラブカ"],
    ["anglerfish", "アンコランプ", "チョウチンアンコウ"],
    ["nautilus", "オウムシェル", "オウムガイ"],
    ["giant-isopod", "グソクガード", "グソクムシ"],
    ["oarfish", "リュウグレイ", "リュウグウノツカイ"],
    ["sea-pig", "ブヒナマコ", "センジュナマコ"],
    ["fangtooth", "キバキンメ", "オニキンメ"],
    ["vampire-squid", "コウモリカ", "コウモリダコ"]
  ] },
  { category: "菌類族", species: [
    ["button-mushroom", "マッシュール", "マッシュルーム"],
    ["shiitake", "シイタラン", "シイタケ"],
    ["maitake", "マイタル", "マイタケ"],
    ["matsutake", "マツタケン", "マツタケ"],
    ["truffle", "トリフラ", "トリュフ"],
    ["nameko", "ナメコロン", "ナメコ"],
    ["morel", "モリルソル", "アミガサタケ"],
    ["wood-ear", "キクラミミ", "キクラゲ"],
    ["fly-agaric", "テングヴァル", "ベニテングタケ"],
    ["ink-cap", "スミカサ", "ササクレヒトヨタケ"]
  ] },
  { category: "楽器族", species: [
    ["electric-guitar", "ギタリオ", "エレキギター"],
    ["violin", "バイオリナ", "バイオリン"],
    ["harp", "ハルプル", "ハープ"],
    ["drum", "タムドン", "ドラム"],
    ["saxophone", "サクソル", "サックス"],
    ["accordion", "アコルン", "アコーディオン"],
    ["music-box", "オルゴロン", "オルゴール"],
    ["ocarina", "オカリコ", "オカリナ"],
    ["pipe-organ", "パイプグラン", "パイプオルガン"],
    ["theremin", "テルミュン", "テルミン"]
  ] },
  { category: "おもちゃ族", species: [
    ["tin-robot", "ロボピン", "ブリキのロボット"],
    ["teddy-bear", "ベアモフ", "テディベア"],
    ["yo-yo", "ヨーヨーン", "ヨーヨー"],
    ["building-blocks", "イタダッコ", "積み木"],
    ["rubber-duck-toy", "アヒルバス", "ゴムのアヒル"],
    ["kite", "カイトール", "凧"],
    ["spinning-top", "トッピル", "こま"],
    ["jack-in-the-box", "トビバッコ", "びっくり箱"],
    ["kaleidoscope", "マングラズ", "万華鏡"],
    ["matryoshka", "マトリコ", "マトリョーシカ"]
  ] },
  { category: "菓子族", species: [
    ["pudding", "プリドン", "プリン"],
    ["konpeito", "コンペイトロン", "金平糖"],
    ["macaron", "マカロンガ", "マカロン"],
    ["cotton-candy", "ワタグモン", "わたあめ"],
    ["chocolate-bar", "チョコバルト", "板チョコ"],
    ["swirl-candy", "クルリペロ", "渦巻きキャンディ"],
    ["doughnut", "ドナグル", "ドーナツ"],
    ["taiyaki", "タイパク", "たい焼き"],
    ["croquembouche", "シューグラード", "クロカンブッシュ"],
    ["mooncake", "ゲッペコ", "月餅"]
  ] },
  { category: "乗り物族", species: [
    ["bicycle", "ペダリン", "自転車"],
    ["steam-locomotive", "ポッポグ", "蒸気機関車"],
    ["helicopter", "ヘリクル", "ヘリコプター"],
    ["sailboat", "セイルン", "帆船"],
    ["submarine", "モグマリン", "潜水艇"],
    ["cable-car", "ロプラン", "ロープウェイ"],
    ["rocket", "ロケドン", "ロケット"],
    ["hot-air-balloon", "フトバルン", "熱気球"],
    ["snow-groomer", "セツキャタル", "雪上車"],
    ["hovercraft", "ホバリン", "ホバークラフト"]
  ] },
  { category: "気象族", species: [
    ["thundercloud", "ゴロモク", "雷雲"],
    ["tornado", "マキルン", "竜巻"],
    ["rainbow", "ニジリオ", "虹"],
    ["snowflake", "ユキラル", "雪の結晶"],
    ["hailstone", "ヒョウコロ", "ひょう"],
    ["sundog", "ヒカリオ", "幻日"],
    ["sunshower", "ハレポツ", "天気雨"],
    ["dew", "ツユコロ", "朝露"],
    ["sandstorm", "スナグラド", "砂嵐"],
    ["ball-lightning", "キュウライカ", "球電"]
  ] },
  { category: "建造物族", species: [
    ["lighthouse", "トウダロン", "灯台"],
    ["windmill", "フウシャル", "風車小屋"],
    ["drawbridge", "ハネバシン", "跳ね橋"],
    ["castle", "シロガルド", "城"],
    ["greenhouse", "オンシェル", "温室"],
    ["observatory", "ホシノゾル", "天文台"],
    ["torii-gate", "トリイガン", "鳥居"],
    ["gazebo", "アズマロン", "あずまや"],
    ["dam", "ダムモルド", "ダム"],
    ["aqueduct", "アクエドン", "水道橋"]
  ] },
  { category: "工芸族", species: [
    ["kokeshi", "コケシコロン", "こけし"],
    ["onigawara", "オニガワル", "鬼瓦"],
    ["origami", "オリパタ", "折り紙"],
    ["marquetry", "ヨセギグラード", "寄木細工"],
    ["kiriko", "キリコグラス", "江戸切子"],
    ["kumiko", "クミコモリ", "組子細工"],
    ["cloisonne", "シッポウカロン", "七宝焼"],
    ["mizuhiki", "ミズヒキラリ", "水引"],
    ["lacquerware", "ウルシワン", "漆器"],
    ["woven-basket", "タケカゴロン", "竹かご"]
  ] },
  { category: "天体族", species: [
    ["saturn", "ワッカルン", "土星"],
    ["crescent-moon", "ツキノビィ", "三日月"],
    ["comet", "ホウキラッシュ", "彗星"],
    ["meteorite", "メテオガルム", "隕石"],
    ["nebula", "ネビュレース", "星雲"],
    ["solar-eclipse", "ニッショウジン", "日食"],
    ["black-hole", "コクエンクロウ", "ブラックホール"],
    ["binary-star", "ソウセイピカ", "二重星"],
    ["spiral-galaxy", "ギンガトロン", "渦巻銀河"],
    ["pulsar", "パルサイン", "パルサー"]
  ] },
  { category: "料理族", species: [
    ["onigiri", "ムスビコ", "おむすび"],
    ["gyoza", "ギョウザン", "焼き餃子"],
    ["omurice", "オムラリン", "オムライス"],
    ["fried-shrimp", "エビカリオ", "エビフライ"],
    ["bibimbap", "イシビビグラン", "石焼ビビンバ"],
    ["napolitan", "ナポリツイスト", "ナポリタン"],
    ["yudofu", "ユドフワン", "湯豆腐"],
    ["cabbage-roll", "ロルキャベラ", "ロールキャベツ"],
    ["gunkan-maki", "グンカンパク", "軍艦巻き"],
    ["chawanmushi", "チャワムン", "茶碗蒸し"]
  ] },
  { category: "地形族", species: [
    ["sand-dune", "サキュモフ", "砂丘"],
    ["volcano", "カザングラン", "火山"],
    ["glacier", "ヒョウガルフ", "氷河"],
    ["stalactite-cave", "ショウニュード", "鍾乳洞"],
    ["waterfall", "タキガルル", "滝"],
    ["canyon", "キョウコクラム", "峡谷"],
    ["tidal-flat", "ヒガタプク", "干潟"],
    ["geyser", "カンケツポン", "間欠泉"],
    ["atoll", "カンショウロン", "環礁"],
    ["mesa", "メサドン", "メサ"]
  ] },
  { category: "獣人族", species: [
    ["red-panda", "シマリオ", "レッサーパンダ"],
    ["arabian-oryx", "オリクレスト", "アラビアオリックス"],
    ["pangolin", "ヨロイセン", "センザンコウ"],
    ["secretary-bird", "ケリバネ", "ヘビクイワシ"],
    ["fennec-fox", "フェネポン", "フェネック"],
    ["octopus", "タコルーン", "タコ"],
    ["rhinoceros-beetle", "カブトガン", "カブトムシ"],
    ["sugar-glider", "モモグライ", "フクロモモンガ"],
    ["frilled-lizard-beastfolk", "エリフレア", "エリマキトカゲ", "frilled-lizard"],
    ["wombat-beastfolk", "モチバット", "ウォンバット"]
  ] },
  { category: "神話族", species: [
    ["phoenix", "フェニヴァ", "フェニックス"],
    ["pegasus", "ペガルン", "ペガサス"],
    ["cerberus", "ケルガルド", "ケルベロス"],
    ["minotaur", "ミノグラン", "ミノタウロス"],
    ["medusa", "メドゥリア", "メドゥーサ"],
    ["sphinx", "スフィンザル", "スフィンクス"],
    ["nine-tailed-fox", "キュウコロン", "九尾の狐"],
    ["cyclops", "キュクロック", "キュクロプス"],
    ["qilin", "キリノエン", "麒麟"],
    ["nemean-lion", "ネメオーン", "ネメアの獅子"]
  ] },
  { category: "悪魔族", species: [
    ["cinder-imp", "チリッコ", "火種の小悪魔"],
    ["grin-coffer", "ガバコフ", "牙の宝箱"],
    ["tailed-ink-drop", "スミッポ", "しっぽのある墨滴"],
    ["furnace-brute", "ロガマズ", "溶鉱炉の魔獣"],
    ["mirror-fiend", "ヒビミラー", "呪いの姿見"],
    ["seam-jester", "ヌイジェスタ", "継ぎ目の道化人形"],
    ["chasm-claw", "ハサミゾコ", "深淵のヤドカリ"],
    ["thorn-duke", "ソーンヴァル", "棘翼の魔公"],
    ["ash-centipede", "ハイムカデ", "灰甲の大百足"],
    ["contract-demon", "ケイヤーク", "悪魔の契約書"]
  ] },
  { category: "天使族", species: [
    ["halo-chick", "ワッカピヨ", "光輪のひな鳥"],
    ["prayer-lamb", "ホシメェル", "祈りの子羊"],
    ["dawn-sea-slug", "アケウミ", "暁のウミウシ"],
    ["choir-shell", "シェルコーラ", "聖歌の真珠貝"],
    ["votive-antler", "トモシカ", "灯火の角鹿"],
    ["quill-messenger", "ツバサイン", "伝令の羽根ペン"],
    ["eye-of-vigil", "カンシルス", "交差輪の監視眼"],
    ["shield-seraph", "エギセラ", "大盾の衛天使"],
    ["cloud-jelly", "クモクラゲ", "雲海の大クラゲ"],
    ["lantern-seraph", "トモセラ", "翼灯の天使"]
  ] }
];

const speciesByGroup = monsterGroups.map(({category,species}) =>
  species.map(([id,name,motif,asset = id]) => ({id,name,motif,category,asset}))
);

function monsterAssetPath({category, asset}) {
  return `./assets/${encodeURIComponent(category)}/${asset}.png`;
}
// Keep the previous release indexes and append the tenth species from each group.
const priorSpeciesByGroup = speciesByGroup.map(species => species.slice(0, 9));
const previouslyReleasedGroups = priorSpeciesByGroup.slice(0, 21);
const originalSpeciesGroups = previouslyReleasedGroups.slice(0, 17);
const monsterSpecies = [
  ...originalSpeciesGroups.flatMap(species=>species.slice(0,5)),
  ...originalSpeciesGroups.flatMap(species=>species.slice(5,7)),
  ...previouslyReleasedGroups.slice(17).flatMap(species=>species.slice(0,7)),
  ...previouslyReleasedGroups.flatMap(species=>species.slice(7)),
  ...priorSpeciesByGroup.slice(21).flat(),
  ...speciesByGroup.flatMap(species => species.slice(9))
];

// Check newer groups first so other JANs retain their previous species.
const speciesReleases = [
  ['tenth-species-v1:',261,290],
  ['demon-angel-species-v1:',243,261],
  ['human-myth-species-v1:',225,243],
  ['craft-space-cuisine-terrain-species-v1:',189,225],
  ['category-expansion-species-v1:',147,189],
  ['vehicle-weather-building-species-v1:',126,147],
  ['sweets-species-v1:',119,126],
  ['major-species-v1:',85,119],
  ['additional-species-v1:',60,85],
  ['fruit-species-v1:',55,60],
  ['bird-ghost-species-v1:',45,55],
  ['fish-species-v1:',40,45],
  ['expanded-species-v1:',30,40]
];
function speciesFor(monster) {
  for (const [seed,start,end] of speciesReleases) {
    const roll = mulberry32(hashSeed(seed + monster.jan));
    const count = end - start;
    if (roll() < count / end) return monsterSpecies[start + Math.floor(roll() * count)];
  }
  return monsterSpecies[hashSeed('species-v1:' + monster.jan) % 30];
}

// Keep palette slots stable so a change to one variant does not move the others.
const attributePalettes = {
  火: [
    ['緋色','緋炎',8,78,55], ['橙','焔橙',28,90,57],
    ['黄金','金火',47,87,57], ['紅紫','紅蓮',339,72,51]
  ],
  水: [
    ['青','蒼波',219,76,52], ['水色','澄波',203,77,72],
    ['シアン','碧潮',182,82,53], ['藍','深潮',238,53,47]
  ],
  草: [
    ['若草色','若芽',86,61,63], ['緑','翠葉',139,52,49],
    ['オリーブ','木陰',66,45,47], ['苔色','苔衣',105,35,42]
  ],
  光: [
    ['金色','金閃',46,90,62], ['真珠色','白耀',45,45,88],
    ['淡桃色','暁光',348,73,77], ['淡紫色','紫光',265,67,78]
  ],
  闇: [
    ['紫紺','紫影',275,55,41], ['黒灰色','黒霧',225,13,34],
    ['深い赤紫','宵紅',317,53,42], ['濃い青緑','幽翠',171,50,37]
  ],
  無: [
    ['銀灰色','銀砂',216,13,61], ['亜麻色','亜麻',36,30,69],
    ['反極色','反極','opposite'], ['オリジン']
  ]
};
function paletteFor(monster) {
  const palettes = attributePalettes[monster.type];
  const roll = mulberry32(hashSeed('palette-v2:' + monster.jan));
  const index = Math.floor(roll() * palettes.length);
  const [label, epithet, hue, saturation, lightness] = palettes[index];
  return {label, epithet, hue, saturation, lightness, index, original: hue === undefined, opposite: hue === 'opposite'};
}

// Translate species and category title keys saved before the motif IDs changed.
const legacySpeciesIds = {
  "mail-carrier": "red-panda",
  "chef": "arabian-oryx",
  "doctor": "pangolin",
  "firefighter": "secretary-bird",
  "police-officer": "fennec-fox",
  "carpenter": "octopus",
  "farmer": "rhinoceros-beetle",
  "teacher": "sugar-glider",
  "astronaut": "frilled-lizard-beastfolk",
  "hare-skirmisher": "red-panda",
  "fox-trickster": "arabian-oryx",
  "snow-leopard-scout": "pangolin",
  "boar-warden": "secretary-bird",
  "otter-duelist": "fennec-fox",
  "badger-smith": "octopus",
  "frog-swamp-dancer": "rhinoceros-beetle",
  "ram-runesmith": "sugar-glider",
  "owl-stargazer": "frilled-lizard-beastfolk",
  'ember-fox': 'wolf',
  'tide-otter': 'panda',
  'dune-hare': 'tiger',
  'cloud-yak': 'gorilla',
  'moss-boar': 'kangaroo',
  'sun-mane-lion': 'polar-bear',
  'drum-elephant': 'hedgehog',
  'lantern-moth': 'ladybug',
  'helm-beetle': 'honeybee',
  'kite-dragonfly': 'stag-beetle',
  'drum-cicada': 'grasshopper',
  'ember-ant': 'firefly',
  'jewel-butterfly': 'spider',
  'sickle-mantis': 'scorpion',
  'lotus-toad': 'lily',
  'pitcher-maw': 'white-clover',
  'cactus-knight': 'bamboo',
  'root-stag': 'cherry-blossom',
  'spore-dancer': 'orchid',
  'thorn-rose': 'baobab',
  'sunflower-guard': 'dandelion',
  'quartz-hermit': 'ruby',
  'basalt-ram': 'sapphire',
  'salt-pyramid': 'amber',
  'lodestone-orb': 'magnetite',
  'geode-golem': 'coral-stone',
  'crown-diamond': 'obsidian',
  'bullion-brute': 'moonstone',
  'kettle-walker': 'lantern',
  'umbrella-hopper': 'key',
  'needle-compass': 'table-clock',
  'ribbon-shears': 'teapot',
  'bell-tumbler': 'hammer',
  'wandering-sword': 'paintbrush',
  'spellbook-flap': 'coin-purse',
  'wisp-tail': 'fire-spirit',
  'rain-veil': 'mist-spirit',
  'echo-mask': 'fairy',
  'moon-ribbon': 'gnome',
  'wind-knot': 'wind-spirit',
  'flake-sprite': 'star-spirit',
  'bolt-sprite': 'magic-circle-spirit',
  'crater-wyrm': 'western-dragon',
  'river-serpent': 'eastern-dragon',
  'sail-drake': 'pterosaur',
  'crown-dragon': 'hydra',
  'coil-dragon': 'wyvern',
  'iron-wing-dragon': 'earth-dragon',
  'three-head-drake': 'sea-dragon',
  'grave-hand': 'zombie',
  'bandage-walker': 'mummy',
  'bone-hound': 'skeleton',
  'patchwork-head': 'frankenstein-monster',
  'grave-bloom': 'vampire',
  'stitch-zombie': 'ghoul',
  'rib-skeleton': 'cursed-scarecrow',
  'sawfin-shark': 'shark',
  'pin-puffer': 'pufferfish',
  'beacon-angler': 'ray',
  'kite-ray': 'goldfish',
  'brocade-carp': 'koi',
  'bullet-tuna': 'hammerhead-shark',
  'reef-clownfish': 'seahorse',
  'sickle-falcon': 'eagle',
  'hush-owl': 'crow',
  'spear-heron': 'flamingo',
  'trail-rhea': 'parrot',
  'sled-penguin': 'hummingbird',
  'fan-peacock': 'swallow',
  'dawn-rooster': 'kiwi-bird',
  'sheetspecter': 'white-ghost',
  'mirror-phantom': 'will-o-the-wisp',
  'shadow-step': 'jack-o-lantern',
  'ink-apparition': 'nightmare',
  'keyhole-haunt': 'haunted-armor',
  'portrait-visitor': 'grim-reaper',
  'phantom-ship': 'ghost-cat',
  'apple-squire': 'peach',
  'banana-vaulter': 'cherry',
  'pineapple-tower': 'pear',
  'grape-chorus': 'kiwifruit',
  'melon-claw': 'dragon-fruit',
  'seed-strawberry': 'mango',
  'citrus-wheel': 'lemon',
  'bastion-turtle': 'sea-turtle',
  'mud-jaw': 'crocodile',
  'prism-chameleon': 'python-snake',
  'wall-gecko': 'chameleon',
  'hooded-coil': 'gecko',
  'crest-iguana': 'cobra',
  'sand-monitor': 'iguana',
  'glass-jelly': 'flapjack-octopus',
  'ink-octopus': 'giant-squid',
  'abyss-star': 'frilled-shark',
  'crown-urchin': 'anglerfish',
  'torch-anemone': 'nautilus',
  'spider-crab': 'giant-isopod',
  'sea-angel': 'oarfish',
  'parasol-mycel': 'button-mushroom',
  'cordy-hopper': 'shiitake',
  'shelf-bracket': 'maitake',
  'lantern-stinkhorn': 'matsutake',
  'trail-slime-mold': 'truffle',
  'scarlet-cap': 'nameko',
  'enoki-cluster': 'morel',
  'thunder-drum': 'electric-guitar',
  'reed-whistler': 'violin',
  'bow-cello': 'harp',
  'bellows-squeeze': 'drum',
  'clash-cymbal': 'saxophone',
  'grand-piano': 'accordion',
  'brass-trumpet': 'music-box',
  'spring-jack': 'tin-robot',
  'block-train': 'teddy-bear',
  'paper-kite': 'yo-yo',
  'windup-robot': 'building-blocks',
  'rubber-duck': 'rubber-duck-toy',
  'patch-teddy': 'kite',
  'whirl-top': 'spinning-top'
};

function migrateSpeciesTitle(key) {
  const match = /^(species|category)-(.+)-(\d+)$/.exec(key);
  if (!match) return key;
  const [, kind, species, target] = match;
  return Object.hasOwn(legacySpeciesIds, species) ? kind + '-' + legacySpeciesIds[species] + '-' + target : key;
}
