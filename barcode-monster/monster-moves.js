const moveProfiles = {
  reliable: {label:'命中重視', variants:[
    [100,50], [100,55], [95,55], [95,60], [95,65], [90,65], [90,70]
  ]},
  balanced: {label:'バランス', variants:[
    [90,70], [90,75], [85,75], [85,80], [80,80]
  ]},
  heavy: {label:'威力重視', variants:[
    [80,90], [80,95], [75,95], [75,100], [70,105], [70,110], [65,115],
    [65,120], [60,125], [60,130], [55,135], [55,140], [50,145], [50,150]
  ]}
};

// Species entries: [name, element, style].
// Element entries inherit their element from the group.
const speciesMoves = {
  'wolf': [['火尾払い','火','balanced'], ['狐足の急襲','無','reliable'], ['牙火くぐり','火','heavy']],
  'panda': [['貝殻はじき','無','reliable'], ['ラッコ返し','無','heavy'], ['潮すべり','水','balanced']],
  'tiger': [['砂耳はたき','無','reliable'], ['砂丘とび','無','balanced'], ['月面キック','光','heavy']],
  'gorilla': [['雲角突き','無','heavy'], ['綿毛体当たり','無','reliable'], ['雲海ころがり','水','balanced']],
  'kangaroo': [['苔牙ひっかけ','草','balanced'], ['根こそぎ突進','草','heavy'], ['泥かき上げ','無','reliable']],
  'ladybug': [['灯粉まき','火','reliable'], ['薄羽ばたき','無','heavy'], ['灯芯のひと突き','火','balanced']],
  'honeybee': [['兜すくい','無','reliable'], ['甲殻プレス','無','balanced'], ['六脚突進','無','heavy']],
  'stag-beetle': [['凧羽滑空','無','heavy'], ['直角ターン','無','reliable'], ['風切り尾針','無','balanced']],
  'grasshopper': [['太鼓腹ひびき','無','balanced'], ['夏殻タックル','無','heavy'], ['震羽連打','無','reliable']],
  'firefly': [['顎ばさみ','無','balanced'], ['蟻道ダッシュ','無','reliable'], ['火腹ぶつけ','火','heavy']],
  'lily': [['蓮葉ビンタ','草','reliable'], ['花弁はね','草','balanced'], ['沼底ジャンプ','水','heavy']],
  'white-clover': [['つぼ噛み','草','heavy'], ['葉ぶた落とし','草','reliable'], ['吸い込み茎','草','balanced']],
  'bamboo': [['サボテン拳','草','balanced'], ['花冠プレス','草','heavy'], ['針腕スイング','草','reliable']],
  'cherry-blossom': [['根角払い','草','balanced'], ['枝分かれ突き','草','reliable'], ['根っこ引き','草','heavy']],
  'orchid': [['胞子ステップ','草','reliable'], ['傘回し','無','heavy'], ['菌糸絡め','草','balanced']],
  'ruby': [['水晶殻突き','無','heavy'], ['鉱脚連打','無','reliable'], ['晶片ちらし','光','balanced']],
  'sapphire': [['玄武頭突き','無','balanced'], ['岩角フック','無','heavy'], ['礫ひづめ','無','reliable']],
  'amber': [['塩角すべり','無','balanced'], ['三角落とし','無','reliable'], ['結晶飛ばし','無','heavy']],
  'magnetite': [['磁極ぶつけ','無','reliable'], ['鉄くず弾','無','heavy'], ['反転スピン','無','balanced']],
  'coral-stone': [['晶洞こぶし','無','reliable'], ['空洞反響','無','balanced'], ['地晶もち上げ','光','heavy']],
  'lantern': [['茶釜アタック','無','balanced'], ['湯気ふかし','火','heavy'], ['注ぎ口突き','無','reliable']],
  'key': [['傘骨はじき','無','balanced'], ['雨跳び','水','reliable'], ['逆さ傘','無','heavy']],
  'table-clock': [['方位針突き','無','reliable'], ['羅針スピン','無','heavy'], ['北向きダッシュ','無','balanced']],
  'teapot': [['鋏クロス','無','reliable'], ['リボン締め','無','balanced'], ['刃先すくい','無','heavy']],
  'hammer': [['鐘つき','無','heavy'], ['鈴舌ふり','無','reliable'], ['鐘ころがり','無','balanced']],
  'fire-spirit': [['鬼火しっぽ','火','balanced'], ['ふわり抜け','無','reliable'], ['火の玉転がし','火','heavy']],
  'mist-spirit': [['雨衣ひるがえし','水','reliable'], ['雫払い','水','heavy'], ['時雨の舞','水','balanced']],
  'fairy': [['面打ち','闇','reliable'], ['こだま返し','無','balanced'], ['木霊の笑い','闇','heavy']],
  'gnome': [['三日月なぎ','光','heavy'], ['星つまびき','光','reliable'], ['月帯しばり','光','balanced']],
  'wind-spirit': [['風結び','無','balanced'], ['輪くぐり突進','無','heavy'], ['ほどけ風','無','reliable']],
  'western-dragon': [['火口あぎと','火','reliable'], ['岩翼たたき','無','heavy'], ['尾槌ひと振り','無','balanced']],
  'eastern-dragon': [['渦巻き締め','水','reliable'], ['川底潜り','水','balanced'], ['波角ひっかけ','水','heavy']],
  'pterosaur': [['帆翼ダイブ','無','heavy'], ['逆風切り','無','reliable'], ['鉤爪すくい','無','balanced']],
  'hydra': [['冠角突き','無','balanced'], ['王竜の踏み込み','無','heavy'], ['竜顎はさみ','無','reliable']],
  'wyvern': [['とぐろ巻き','無','balanced'], ['輪尾なぎ','無','reliable'], ['巻角ジャンプ','無','heavy']],
  'zombie': [['墓土つかみ','闇','reliable'], ['指爪はじき','無','balanced'], ['地中の握り','闇','heavy']],
  'mummy': [['包帯ぶん回し','無','heavy'], ['布巻き突進','無','reliable'], ['ミイラの肘打ち','無','balanced']],
  'skeleton': [['骨牙かじり','無','balanced'], ['肋骨スライド','無','heavy'], ['骨尾打ち','無','reliable']],
  'frankenstein-monster': [['縫い目チョップ','無','balanced'], ['つぎはぎ頭突き','無','reliable'], ['片目の威嚇','闇','heavy']],
  'vampire': [['墓花かみつき','闇','reliable'], ['頭蓋ころがし','無','heavy'], ['根骨引っかけ','草','balanced']],
  'shark': [['ノコ歯斬り','無','balanced'], ['潮切り突進','水','heavy'], ['背びれかすめ','無','reliable']],
  'pufferfish': [['針のはじけ','無','balanced'], ['ふくらみプレス','無','heavy'], ['泡針弾','水','reliable']],
  'ray': [['深海の灯','光','balanced'], ['暗がり大あぎと','闇','heavy'], ['誘い灯フェイント','光','reliable']],
  'goldfish': [['ひらひれ滑空','無','reliable'], ['砂煙すくい','無','balanced'], ['底潮なぎ','水','heavy']],
  'koi': [['錦うろこ散らし','光','balanced'], ['滝のぼり突き','水','heavy'], ['尾びれの水紋','水','reliable']],
  'eagle': [['急降下斬り','無','heavy'], ['風切り羽','無','balanced'], ['つむじ返し','無','reliable']],
  'crow': [['無音はばたき','闇','reliable'], ['夜目の急襲','闇','heavy'], ['羽毛かすめ','無','balanced']],
  'flamingo': [['水面ひと突き','水','balanced'], ['くちばし槍','無','heavy'], ['浅瀬払い','水','reliable']],
  'parrot': [['大股蹴り','無','heavy'], ['駆け足タックル','無','balanced'], ['冠羽ひるがえし','無','reliable']],
  'hummingbird': [['氷上スライド','水','balanced'], ['飛び込み頭突き','水','heavy'], ['ひれ往復打ち','無','reliable']],
  'white-ghost': [['シーツ包み','闇','balanced'], ['白布なぎ','無','reliable'], ['天井落とし','闇','heavy']],
  'will-o-the-wisp': [['逆さ映し','光','balanced'], ['鏡面閃き','光','reliable'], ['映り身の爪','闇','heavy']],
  'jack-o-lantern': [['足元すくい','闇','balanced'], ['壁抜け奇襲','闇','heavy'], ['忍び影払い','無','reliable']],
  'nightmare': [['しみ広がり','闇','balanced'], ['墨粒はじき','水','reliable'], ['黒染めの波','闇','heavy']],
  'haunted-armor': [['鍵穴くぐり','闇','reliable'], ['閂おろし','無','heavy'], ['隙間の冷気','闇','balanced']],
  'peach': [['リンゴ盾打ち','無','balanced'], ['芯割り突進','無','heavy'], ['皮むき斬り','草','reliable']],
  'cherry': [['バナナとび蹴り','無','heavy'], ['皮すべり返し','無','reliable'], ['房回し','草','balanced']],
  'pear': [['冠葉なぎ','草','balanced'], ['トゲ皮プレス','草','heavy'], ['輪切りスピン','無','reliable']],
  'kiwifruit': [['三粒はじき','草','balanced'], ['房の合唱','光','heavy'], ['実ころがし','無','reliable']],
  'dragon-fruit': [['スイカばさみ','無','balanced'], ['種とばし連弾','草','reliable'], ['赤実の水しぶき','水','heavy']],
  'sea-turtle': [['甲羅返し','無','balanced'], ['城壁せり出し','無','heavy'], ['甲羅こすり','無','reliable']],
  'crocodile': [['泥はね突進','水','balanced'], ['大顎ひねり','無','heavy'], ['水際かみつき','水','reliable']],
  'python-snake': [['七色の舌','光','balanced'], ['巻き尾はたき','無','reliable'], ['光学ひっかけ','光','heavy']],
  'chameleon': [['壁走り','無','reliable'], ['吸盤たたき','無','balanced'], ['天井とびつき','無','heavy']],
  'gecko': [['襟ひらき打ち','無','balanced'], ['とぐろ締め','無','heavy'], ['蛇舌の影','闇','reliable']],
  'flapjack-octopus': [['透き波','水','balanced'], ['遊光触手','光','heavy'], ['かさのしぶき','水','reliable']],
  'giant-squid': [['墨幕','闇','balanced'], ['触手しばり','無','heavy'], ['吸盤連打','無','reliable']],
  'frilled-shark': [['底流五連撃','水','heavy'], ['五つ星ひかり','光','balanced'], ['海底ころがり','無','reliable']],
  'anglerfish': [['ウニ針まき','無','balanced'], ['棘冠落とし','無','heavy'], ['深場の弾き','水','reliable']],
  'nautilus': [['深場の触手舞','水','balanced'], ['海花の一閃','光','heavy'], ['すぼみ返し','無','reliable']],
  'button-mushroom': [['三傘たたき','草','balanced'], ['胞子雲','草','heavy'], ['小傘はじき','無','reliable']],
  'shiitake': [['胞子角突き','草','balanced'], ['寄生ばね','闇','heavy'], ['菌角つまみ','草','reliable']],
  'maitake': [['三段棚落とし','無','heavy'], ['棚胞子ばらまき','草','balanced'], ['菌のせり出し','草','reliable']],
  'matsutake': [['網かさ包み','草','balanced'], ['胞子灯火','光','heavy'], ['網目はじき','無','reliable']],
  'truffle': [['菌糸がらめ','草','balanced'], ['粘菌波','草','heavy'], ['粘りの飛沫','水','reliable']],
  'electric-guitar': [['低音衝撃','無','heavy'], ['太鼓ばち連打','無','balanced'], ['胴打ちリズム','無','reliable']],
  'violin': [['笛吹き突風','無','balanced'], ['高音ひと吹き','光','heavy'], ['音孔はじき','無','reliable']],
  'harp': [['弓弦スライド','無','balanced'], ['余韻の刃','闇','heavy'], ['指弾きピチカート','無','reliable']],
  'drum': [['蛇腹風圧','無','heavy'], ['鍵盤の連符','光','balanced'], ['小さな息継ぎ','無','reliable']],
  'saxophone': [['共鳴返し','無','balanced'], ['金盤一閃','光','heavy'], ['拍子合わせ','無','reliable']],
  'tin-robot': [['飛び出しパンチ','無','heavy'], ['ばね跳ね返し','無','balanced'], ['箱ふたパチン','無','reliable']],
  'teddy-bear': [['連結体当たり','無','heavy'], ['ブロック脱輪','無','reliable'], ['おもちゃ汽笛','無','balanced']],
  'yo-yo': [['尾紙の一振り','無','reliable'], ['凧糸の切り返し','無','balanced'], ['滑空落とし','無','heavy']],
  'building-blocks': [['ぜんまい拳','無','balanced'], ['歯車オーバードライブ','無','heavy'], ['からくりタップ','無','reliable']],
  'rubber-duck-toy': [['ぷかぷか水鉄砲','水','balanced'], ['ゴムの反動','無','heavy'], ['ピヨ鳴き','無','reliable']],
  'polar-bear': [['王獣のひと吠え','無','balanced'], ['たてがみラッシュ','光','heavy'], ['前脚かき払い','無','reliable']],
  'hedgehog': [['鼻先スイング','無','reliable'], ['巨獣の踏み鳴らし','無','heavy'], ['鼻水鉄砲','水','balanced']],
  'spider': [['宝羽のきらめき','光','balanced'], ['光鱗粉','光','heavy'], ['アゲハ返し','無','reliable']],
  'scorpion': [['鎌腕クロス','無','heavy'], ['待ち伏せ刈り','無','balanced'], ['葉がくれ斬り','草','reliable']],
  'baobab': [['いばらの輪','草','balanced'], ['花弁カッター','光','heavy'], ['バラのつる打ち','草','reliable']],
  'dandelion': [['日向の種まき','草','reliable'], ['陽輪プレス','光','heavy'], ['葉っぱの盾打ち','草','balanced']],
  'obsidian': [['金剛ヘッド','無','balanced'], ['反射光線','光','heavy'], ['ひし形スピン','無','reliable']],
  'moonstone': [['金塊おとし','無','heavy'], ['きらめく重圧','光','balanced'], ['延べ棒パンチ','無','reliable']],
  'paintbrush': [['流浪一文字','無','balanced'], ['ひかる刃先','光','heavy'], ['鍔ぜり返し','無','reliable']],
  'coin-purse': [['ページなぎ','無','reliable'], ['封印文字','闇','heavy'], ['しおり閃光','光','balanced']],
  'star-spirit': [['六花つぶて','水','balanced'], ['雪結晶の瞬き','光','heavy'], ['粉雪なぎ','水','reliable']],
  'magic-circle-spirit': [['稲光ダッシュ','光','heavy'], ['雷鳴くだし','光','balanced'], ['火花はじけ','火','reliable']],
  'earth-dragon': [['鉄翼なぎ','無','balanced'], ['竜甲踏みつけ','無','heavy'], ['炉心の息','火','reliable']],
  'sea-dragon': [['三つ首噛み','無','reliable'], ['交差の竜息','水','heavy'], ['三重ブレス','火','balanced']],
  'ghoul': [['よろめき腕打ち','無','balanced'], ['朽ち手の一撃','闇','heavy'], ['縫いかげパンチ','闇','reliable']],
  'cursed-scarecrow': [['骨鳴らし連打','無','heavy'], ['肋骨の影撃','闇','balanced'], ['骨腕スナップ','無','reliable']],
  'hammerhead-shark': [['マグロ弾丸泳ぎ','水','balanced'], ['背びれ流線','無','heavy'], ['沖の突き抜け','水','reliable']],
  'seahorse': [['サンゴすり抜け','水','reliable'], ['はなび尾ひれ','光','heavy'], ['小泡かわし','水','balanced']],
  'swallow': [['孔雀扇の舞','無','balanced'], ['飾り羽の閃き','光','heavy'], ['羽眼ひるがえし','無','reliable']],
  'kiwi-bird': [['朝告げの一声','光','heavy'], ['とさか頭突き','無','balanced'], ['翼ついばみ','無','reliable']],
  'grim-reaper': [['額縁抜け','闇','balanced'], ['影絵スラッシュ','無','heavy'], ['古画のまなざし','闇','reliable']],
  'ghost-cat': [['幽帆突貫','闇','reliable'], ['霧の船波','水','heavy'], ['うらめし大しぶき','水','balanced']],
  'mango': [['イチゴ粒弾','草','balanced'], ['甘酸っぱ突進','無','heavy'], ['ヘタ葉ひらき','草','reliable']],
  'lemon': [['みかん輪投げ','無','heavy'], ['房割れスプラッシュ','水','balanced'], ['果皮ころん','草','reliable']],
  'cobra': [['背トゲなぎ','無','balanced'], ['岩場ひっつき','草','heavy'], ['イグアナ尾槌','無','reliable']],
  'iguana': [['砂煙かみつき','無','reliable'], ['大トカゲ踏み込み','無','heavy'], ['砂走り尾薙ぎ','無','balanced']],
  'giant-isopod': [['タカアシはさみ','無','balanced'], ['深場の横走り','水','heavy'], ['岩棚キック','無','reliable']],
  'oarfish': [['海天使の舞','光','heavy'], ['すきとおる波','水','balanced'], ['ひらひら突き','無','reliable']],
  'nameko': [['赤傘どすん','無','balanced'], ['水玉胞子','草','heavy'], ['斑点はじけ','草','reliable']],
  'morel': [['えのき束うち','草','reliable'], ['菌束のびのび','草','heavy'], ['細茎はたき','無','balanced']],
  'accordion': [['鍵盤おとし','無','balanced'], ['低音ハンマー','無','heavy'], ['三連和音','光','reliable']],
  'music-box': [['金管ファンファーレ','光','heavy'], ['ラッパ風圧','無','balanced'], ['高音ならし','無','reliable']],
  'kite': [['ぬいぐるみ抱え込み','無','balanced'], ['わた反動','無','heavy'], ['ボタンはじき','光','reliable']],
  'spinning-top': [['こま回転うち','無','reliable'], ['軸先つき','無','heavy'], ['連続スピン','無','balanced']],
  'pudding': [['ぷるぷる体当たり','無','reliable'], ['カラメルしぶき','水','balanced'], ['焦がしカラメル砲','火','heavy']],
  'konpeito': [['星砂はじき','光','reliable'], ['金平糖スパイク','無','balanced'], ['砂糖星落とし','光','heavy']],
  'macaron': [['さくさくはさみ','無','reliable'], ['クリーム弾','水','balanced'], ['二枚貝プレス','無','heavy']],
  'cotton-candy': [['わた雲はたき','無','reliable'], ['砂糖糸むち','無','balanced'], ['わた雲雪崩','無','heavy']],
  'chocolate-bar': [['ひとかけ弾','無','reliable'], ['板チョコ盾打ち','無','balanced'], ['ビター粉砕','闇','heavy']],
  'swirl-candy': [['ペロ棒突き','無','reliable'], ['渦巻き反射','光','balanced'], ['飴盾スピン','無','heavy']],
  'doughnut': [['砂糖粒弾','無','reliable'], ['リング突進','無','balanced'], ['黒糖ホイール','闇','heavy']],
  'bicycle': [['ペダルキック','無','reliable'], ['車輪スピン','無','balanced'], ['坂道ダッシュ','無','heavy']],
  'steam-locomotive': [['汽笛ショック','無','reliable'], ['蒸気噴き','水','balanced'], ['機関車アタック','無','heavy']],
  'helicopter': [['ローター払い','無','reliable'], ['旋回アタック','無','balanced'], ['急降下スピン','無','heavy']],
  'sailboat': [['帆のひと振り','無','reliable'], ['波しぶき','水','balanced'], ['追い風突進','無','heavy']],
  'submarine': [['泡の連射','水','reliable'], ['潜航タックル','水','balanced'], ['深海の大波','水','heavy']],
  'cable-car': [['滑車はじき','無','reliable'], ['ロープスイング','無','balanced'], ['谷渡りプレス','無','heavy']],
  'rocket': [['火花ブースト','火','reliable'], ['点火ジャンプ','火','balanced'], ['流星ダイブ','火','heavy']],
  'thundercloud': [['火花散らし','火','reliable'], ['雷鳴ショック','光','balanced'], ['稲妻落とし','光','heavy']],
  'tornado': [['つむじ風','無','reliable'], ['渦巻き払い','無','balanced'], ['大竜巻','無','heavy']],
  'rainbow': [['虹色のきらめき','光','reliable'], ['虹のアーチ','光','balanced'], ['七色光線','光','heavy']],
  'snowflake': [['粉雪つぶて','水','reliable'], ['六花スピン','水','balanced'], ['結晶吹雪','水','heavy']],
  'hailstone': [['氷粒はじき','水','reliable'], ['ひょうの連弾','水','balanced'], ['氷塊落とし','水','heavy']],
  'sundog': [['光の残像','光','reliable'], ['幻日の輪','光','balanced'], ['二重の閃光','光','heavy']],
  'sunshower': [['ひなたの雫','水','reliable'], ['きらめき雨','光','balanced'], ['晴天の大しぶき','水','heavy']],
  'lighthouse': [['灯りの合図','光','reliable'], ['回転灯ビーム','光','balanced'], ['岬の大閃光','光','heavy']],
  'windmill': [['羽根はじき','無','reliable'], ['風車スイング','無','balanced'], ['大回転アタック','無','heavy']],
  'drawbridge': [['橋板はじき','無','reliable'], ['鎖の振り子','無','balanced'], ['跳ね橋落とし','無','heavy']],
  'castle': [['石垣つぶて','無','reliable'], ['城門タックル','無','balanced'], ['大城壁プレス','無','heavy']],
  'greenhouse': [['葉っぱ弾','草','reliable'], ['温室のつる','草','balanced'], ['ガラス屋根の反射','光','heavy']],
  'observatory': [['星明かり弾','光','reliable'], ['望遠鏡ビーム','光','balanced'], ['星の降る夜','闇','heavy']],
  'torii-gate': [['柱のひと突き','無','reliable'], ['鳥居くぐり','光','balanced'], ['朱塗りの一撃','無','heavy']],
  'quokka': [['ほっぺタップ','無','reliable'], ['葉かばん返し','草','balanced'], ['ごきげんジャンプ','無','heavy']],
  'rhinoceros': [['ひづめ蹴り','無','reliable'], ['岩肩押し','無','balanced'], ['大角の突進','無','heavy']],
  'silkworm': [['糸はじき','無','reliable'], ['クワの葉払い','草','balanced'], ['まゆ巻き','無','heavy']],
  'mantis': [['鎌先払い','無','reliable'], ['葉隠れの逆手','草','balanced'], ['双鎌の構え','無','heavy']],
  'sensitive-plant': [['小葉はじき','草','reliable'], ['ぺこり返し','無','balanced'], ['葉束のしなり','草','heavy']],
  'venus-flytrap': [['葉歯のはじき','草','reliable'], ['根ばしり','草','balanced'], ['大顎ばさみ','草','heavy']],
  'opal': [['触角タッチ','無','reliable'], ['遊色はじき','光','balanced'], ['虹殻スピン','光','heavy']],
  'pyrite': [['角当て','無','reliable'], ['黄鉄火花','火','balanced'], ['方塊拳','無','heavy']],
  'watering-can': [['はす口しぶき','水','reliable'], ['とってタックル','無','balanced'], ['じょうろの大雨','水','heavy']],
  'anchor': [['鎖先はじき','無','reliable'], ['錨爪の返し','無','balanced'], ['底潮いかり落とし','水','heavy']],
  'dappled-light': [['光木の葉','光','reliable'], ['日だまり返し','光','balanced'], ['陽だまりの雨','光','heavy']],
  'echo-spirit': [['こだま弾き','無','reliable'], ['影鳴りの輪','闇','balanced'], ['大残響','無','heavy']],
  'feather-dragon': [['羽先のくすぐり','無','reliable'], ['羽毛返し','無','balanced'], ['日なたの羽ばたき','光','heavy']],
  'mirror-dragon': [['鏡角ひと突き','無','reliable'], ['反射する翼','光','balanced'], ['鏡面の大閃','光','heavy']],
  'zombie-rabbit': [['垂れ耳タッチ','無','reliable'], ['にんじんポン','草','balanced'], ['夜道のぴょん蹴り','闇','heavy']],
  'frozen-undead': [['薄氷つぶて','水','reliable'], ['凍鎧払い','水','balanced'], ['凍土の踏み込み','闇','heavy']],
  'flying-fish': [['波切り','水','reliable'], ['飛びびれ払い','無','balanced'], ['大波ジャンプ','水','heavy']],
  'moray-eel': [['あご先かみ','無','reliable'], ['潮巻き','水','balanced'], ['岩陰の大顎','闇','heavy']],
  'penguin-chick': [['氷帽子タッチ','水','reliable'], ['もふもふすべり','無','balanced'], ['ひなしぶき','水','heavy']],
  'cassowary': [['爪先蹴り','無','reliable'], ['冠の頭突き','無','balanced'], ['密林の踏み込み','草','heavy']],
  'umbrella-ghost': [['舌先ペチン','無','reliable'], ['雨傘スピン','水','balanced'], ['影傘ジャンプ','闇','heavy']],
  'banshee': [['ささやきの先','闇','reliable'], ['波髪なぎ','無','balanced'], ['嘆きの大声','闇','heavy']],
  'lychee': [['とげ皮タップ','無','reliable'], ['果汁つぶて','水','balanced'], ['ころころライチ','無','heavy']],
  'pomegranate': [['宝粒はじき','草','reliable'], ['果甲の一打','無','balanced'], ['ざくろ粒の雪崩','草','heavy']],
  'worm-lizard': [['土粒ひとつ','無','reliable'], ['ねじり返し','無','balanced'], ['根道の突き上げ','草','heavy']],
  'frilled-lizard': [['えり先のひと払い','無','reliable'], ['開きの閃き','光','balanced'], ['扇えり突進','無','heavy']],
  'sea-pig': [['管足タップ','無','reliable'], ['海底のしぶき','水','balanced'], ['ぷるん波返し','水','heavy']],
  'fangtooth': [['牙先の刺し','無','reliable'], ['深潮かみ','水','balanced'], ['深闇の牙門','闇','heavy']],
  'wood-ear': [['耳傘タップ','無','reliable'], ['雨耳返し','水','balanced'], ['切り株ドスン','無','heavy']],
  'fly-agaric': [['斑点すくい','草','reliable'], ['菌糸の大腕','草','balanced'], ['伏せ傘の圧','無','heavy']],
  'ocarina': [['ひと吹き笛','無','reliable'], ['響きの羽','無','balanced'], ['陶笛の高鳴り','光','heavy']],
  'pipe-organ': [['短管の一音','無','reliable'], ['鍵盤あらし','闇','balanced'], ['大管の震音','無','heavy']],
  'jack-in-the-box': [['ふたポン','無','reliable'], ['ばねの跳ね返り','無','balanced'], ['全開ばね跳び','無','heavy']],
  'kaleidoscope': [['色片はじき','光','reliable'], ['六角面の払い','無','balanced'], ['鏡筒の百色','光','heavy']],
  'taiyaki': [['焼き尾タップ','無','reliable'], ['あんのはじき','無','balanced'], ['焼きたてジャンプ','火','heavy']],
  'croquembouche': [['シューつぶて','無','reliable'], ['飴糸払い','無','balanced'], ['カラメル塔の重撃','火','heavy']],
  'hot-air-balloon': [['かごぶれ','無','reliable'], ['ふくらみ返し','無','balanced'], ['熱気ダイブ','火','heavy']],
  'snow-groomer': [['履帯ばたき','無','reliable'], ['除雪波','水','balanced'], ['氷原押し','無','heavy']],
  'dew': [['露の一滴','水','reliable'], ['葉すべり返し','草','balanced'], ['朝露の玉落とし','水','heavy']],
  'sandstorm': [['砂粒つつき','無','reliable'], ['砂壁なぎ','無','balanced'], ['暗天の大砂塵','闇','heavy']],
  'gazebo': [['軒先タップ','無','reliable'], ['つたのはためき','草','balanced'], ['屋根のひと押し','無','heavy']],
  'dam': [['水滴放し','水','reliable'], ['堤の肩当て','無','balanced'], ['放水轟き','水','heavy']]
};
const elementMoves = {
  火: [['火柱','balanced'], ['火花弾','reliable'], ['灼熱の息吹','heavy']],
  水: [['渦潮','heavy'], ['水流刃','balanced'], ['しぶき弾','reliable']],
  草: [['木の葉刃','reliable'], ['つる打ち','balanced'], ['種まき弾','heavy']],
  光: [['閃光弾','reliable'], ['光の槍','balanced'], ['日輪波','heavy']],
  闇: [['影縫い','reliable'], ['黒霧弾','balanced'], ['宵の一撃','heavy']],
  無: [['すばやい一突き','reliable'], ['衝撃波','balanced'], ['全力体当たり','heavy']]
};
// Each rarity has its own pool.
const rarityMoves = {
  normal: [
    ['火の粉つつき','火','reliable'], ['小さな火花','火','balanced'], ['焚き火の弾','火','heavy'],
    ['朝露はじき','水','reliable'], ['浅瀬の波','水','balanced'], ['水桶落とし','水','heavy'],
    ['細枝突き','草','reliable'], ['双葉スラップ','草','balanced'], ['根っこ払い','草','heavy'],
    ['光粒はじき','光','reliable'], ['窓辺のひかり','光','balanced'], ['光柱落とし','光','heavy'],
    ['足影つつき','闇','reliable'], ['夕影返し','闇','balanced'], ['影岩ぶつけ','闇','heavy'],
    ['堅実打ち','無','reliable'], ['小石投げ','無','balanced'], ['肩押しの一撃','無','heavy']
  ],
  rare: [
    ['残火の走り','火','reliable'], ['火線切り','火','balanced'], ['焦熱の礫','火','heavy'],
    ['澄み瀬はじき','水','reliable'], ['潮泡の刃','水','balanced'], ['潮目崩し','水','heavy'],
    ['芽吹き針','草','reliable'], ['根張りの一撃','草','balanced'], ['野原の根返し','草','heavy'],
    ['薄明の糸','光','reliable'], ['光のかえり刃','光','balanced'], ['照り返し砲','光','heavy'],
    ['薄影の一刺し','闇','reliable'], ['宵影なぎ','闇','balanced'], ['夜砂の岩槌','闇','heavy'],
    ['石段駆け','無','reliable'], ['磨き拳','無','balanced'], ['間合い砕き','無','heavy']
  ],
  super: [
    ['火輪はじき','火','reliable'], ['火輪の追撃','火','balanced'], ['火口崩し','火','heavy'],
    ['泡の道しるべ','水','reliable'], ['流れ重ね','水','balanced'], ['渦潮二連','水','heavy'],
    ['森の追い風','草','reliable'], ['茂み抜けの枝','草','balanced'], ['森鳴り大枝','草','heavy'],
    ['朝星ひと粒','光','reliable'], ['暁の矢','光','balanced'], ['暁光の落雷','光','heavy'],
    ['夜帳すべり','闇','reliable'], ['月影の切っ先','闇','balanced'], ['夜帳のうねり','闇','heavy'],
    ['羽音の踏み込み','無','reliable'], ['空裂き衝','無','balanced'], ['空割りの踏撃','無','heavy']
  ],
  ultra: [
    ['灼刃ひとひら','火','reliable'], ['灼刃の軌跡','火','balanced'], ['赤熱炉の奔流','火','heavy'],
    ['氷瀑の飛沫','水','reliable'], ['氷瀑の刃','水','balanced'], ['氷瀑崩落','水','heavy'],
    ['大樹の若枝','草','reliable'], ['緑冠の投槍','草','balanced'], ['大樹のうねり','草','heavy'],
    ['極光のしずく','光','reliable'], ['極彩の光刃','光','balanced'], ['極光の天柱','光','heavy'],
    ['深淵のしるし','闇','reliable'], ['深淵のかぎ爪','闇','balanced'], ['夜底の崩れ','闇','heavy'],
    ['星屑つまびき','無','reliable'], ['無響の拳','無','balanced'], ['星屑砕き','無','heavy']
  ],
  legend: [
    ['火冠の火花','火','reliable'], ['灼天の火柱','火','balanced'], ['紅蓮大噴火','火','heavy'],
    ['蒼海の水針','水','reliable'], ['蒼海の大波','水','balanced'], ['海底大逆流','水','heavy'],
    ['世界樹の槍','草','reliable'], ['千年樹の輪舞','草','balanced'], ['地脈の根砕き','草','heavy'],
    ['白夜の光糸','光','reliable'], ['白夜の流星','光','balanced'], ['日輪大落下','光','heavy'],
    ['永夜の針','闇','reliable'], ['真夜中の環','闇','balanced'], ['永夜の門','闇','heavy'],
    ['無音の一歩','無','reliable'], ['地平割り','無','balanced'], ['大地震わす拳','無','heavy']
  ]
};
const rarityMoveBonuses = {normal:0,rare:5,super:10,ultra:15,legend:20};
const speciesMoveSuffix = {reliable:'の閃撃',balanced:'の連撃',heavy:'の奥義'};

const supportMoves = [
  {name:'闘志高揚', stat:'atk', change:1},
  {name:'鉄壁の構え', stat:'def', change:1},
  {name:'加速ステップ', stat:'spd', change:1},
  {name:'気迫くじき', stat:'atk', change:-1},
  {name:'守り崩し', stat:'def', change:-1},
  {name:'足止め', stat:'spd', change:-1}
];

function moveChoice(pool,seed,key) {
  const roll = mulberry32(hashSeed(seed + key));
  return pool[Math.floor(roll() * pool.length)];
}
function attackMove([name,type,style],kind,bonus=0) {
  // A move keeps the same stats regardless of which monster learns it.
  const [accuracy,power] = moveChoice(moveProfiles[style].variants,'move-stats-v1:',name);
  return {name,kind,type,style,accuracy:Math.min(100,accuracy+bonus),power:power+bonus};
}
function withLearnedMoves(monster) {
  const species = speciesFor(monster);
  const palette = paletteFor(monster);
  const speciesMove = attackMove(moveChoice(speciesMoves[species.id],'species-move-v1:',monster.jan),'species');
  const [elementName,elementStyle] = moveChoice(elementMoves[monster.type],'element-move-v1:',monster.jan);
  const support = moveChoice(supportMoves,'support-move-v1:',monster.jan);
  const rarityMove = moveChoice(rarityMoves[monster.rarity],'rarity-move-v1:',monster.jan);
  return {
    ...monster,
    name: palette.original ? species.name : palette.epithet + 'の' + species.name,
    moves: [
      {...speciesMove, name:species.name + speciesMoveSuffix[speciesMove.style]},
      attackMove([elementName,monster.type,elementStyle],'element'),
      {...support, kind:'support', type:'無', accuracy:100},
      attackMove(rarityMove,'rarity',rarityMoveBonuses[monster.rarity])
    ]
  };
}
