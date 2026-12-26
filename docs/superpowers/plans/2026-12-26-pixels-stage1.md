# pixels 段階1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 1,000万マスの地形を狙って撃って掘り、稼いだお金で基本強化し、続きから遊べるブラウザゲームの土台を作る。

**Architecture:** DOMに依存しない計算部（`sim.js`ほか）をWeb Workerで動かし、画面側は変化した区画と弾の位置だけを受け取ってWebGL2で描く。保存はWorkerが行い、圧縮した地形をIndexedDBへ2世代置く。

**Tech Stack:** 素のJavaScript（ES modules）、WebGL2、Web Worker、IndexedDB、CompressionStream、Node 24の`node --test`。

**Spec:** `docs/superpowers/specs/2026-12-26-pixels-design.md`

**この計画の範囲:** 設計書9章の段階1のみ。ツリー・工房・パーツ・お助け道具・次のマップ・音と演出は後の段階で別の計画にする。段階1では自動発射も未解放で、全マスを消すと「クリア」表示だけを出す。

## Global Constraints

- 外部ライブラリなし、ビルドなし。`pixels/`内で完結し、参照は相対パス。
- 対象はPCのChrome/Edge。スマホ対応はしない。
- 地形は4,000×2,500。区画は100×100。計算は毎秒60回の固定刻み。
- 同時に出る弾は最大20,000発。超過分の威力は画面内の弾へ均等に足す。
- 20,000発で60fps、計算は平均10ms以内。
- 保存名、キャッシュ名、ロック名は接頭辞`pixels-`。同じ配信元のほかのアプリのデータに触れない。
- クリアは残り0マスのときだけ。自動で消える救済は入れない。
- 画面の文言は日本語。本家の名前・素材は使わない。
- テストは`node --test "pixels/tests/*.test.js"`。1回1分以内。

## Review Focus

1. 保存データが壊れている・途中で切れている → 直前の世代で再開し、両方だめなら保存を消さずに知らせる（Task 5）
2. 同じゲームを2つのタブで開く → 2つ目は遊べず案内を出し、保存を上書きしない（Task 7）
3. タブを長く隠して戻る → 止まっていた分を一気に計算せず、続きから滑らかに動く（Task 4）
4. 砲台の真上をクリックする → 向きが不定でもNaNの弾を作らず、上向きに撃つ（Task 3）
5. GPUの描画が失われる → 復帰時に地形全体を描き直す（Task 6）

## File Structure

| ファイル | 役割 |
|---|---|
| `pixels/config.js` | 寸法と調整用の数値すべて |
| `pixels/rng.js` | 種つき乱数 |
| `pixels/terrain.js` | 地形生成 |
| `pixels/economy.js` | 強化の効果と値段、数の表示 |
| `pixels/sim.js` | 弾、破壊、お金、区画の変化 |
| `pixels/storage.js` | 保存データの変換とIndexedDB |
| `pixels/worker.js` | 計算部と画面側の橋渡し |
| `pixels/renderer.js` | WebGL2描画とカメラ |
| `pixels/app.js`, `index.html`, `styles.css` | 操作と画面 |
| `pixels/sw.js`, `manifest.webmanifest`, アイコン3種 | PWA |
| `pixels/tests/*.test.js` | Nodeの自動テスト |
| `pixels/tests/browser-check.mjs` | 実ブラウザの動作と速度の確認 |

---

### Task 1: 地形生成

**Files:** Create `pixels/config.js`, `pixels/rng.js`, `pixels/terrain.js`; Test `pixels/tests/terrain.test.js`

**Interfaces:**
- Produces:
  - `config.js`: `W=4000, H=2500, TILE=100, CAVITY=60, HARDNESS=[0,1,4,16,64,256], VALUE=[0,1,3,9,27,81], VEIN=8, GOLD=16`
  - `createRng(seed: number): () => number`（0以上1未満。mulberry32）
  - `generateMap(seed: number, w=W, h=H): { mat: Uint8Array, hp: Uint8Array, remaining: number, goldIndex: number }`
- `mat`の値: 0=空、1〜5=層、層+8=鉱脈、16=金。`hp`は残り耐久の割合で、中身ありは255、空は0。

- [ ] **Step 1: 失敗するテストを書く**

```js
const a = generateMap(7), b = generateMap(7), c = generateMap(8)
test('同じ種なら同じ地形', () => { assert.deepEqual(a.mat, b.mat); assert.notDeepEqual(a.mat, c.mat) })
test('大きさは1000万マス', () => assert.equal(a.mat.length, 10_000_000))
test('中央は空洞', () => assert.equal(a.mat[1250 * 4000 + 2000], 0))
test('残り数は中身のあるマス数', () => assert.equal(a.remaining, a.mat.reduce((n, v) => n + (v > 0), 0)))
test('金は1個', () => { assert.equal(a.mat.reduce((n, v) => n + (v === 16), 0), 1); assert.equal(a.mat[a.goldIndex], 16) })
test('5層すべてがあり、鉱脈は0.5〜1.5%', () => {
  const count = new Array(17).fill(0); for (const v of a.mat) count[v]++
  for (let i = 1; i <= 5; i++) assert.ok(count[i] > 0)
  const veins = count.slice(9, 14).reduce((x, y) => x + y) / a.remaining
  assert.ok(veins > .005 && veins < .015)
})
test('空のマスだけ耐久0', () => assert.ok(a.mat.every((v, i) => a.hp[i] === (v ? 255 : 0))))
```

- [ ] **Step 2:** `node --test "pixels/tests/*.test.js"` → モジュールが無くて失敗することを確認
- [ ] **Step 3: 実装。** 層は中心からの距離＋種で変わる正弦波のゆらぎで決め、420マスごとに1層増やす（最大5）。鉱脈は半径4〜10の塊を、合計1%に達するまで置く。金は中心から1,000マス以上離れた場所に置く。小さい`w,h`ではこの距離を`min(w,h)/4`に縮める。
- [ ] **Step 4:** 同じコマンド → 全件PASS
- [ ] **Step 5:** `git add pixels && git commit -m "pixels: 地形生成"`（`pixels/prototype/`は含めない）

### Task 2: 強化と値段

**Files:** Create `pixels/economy.js`; Modify `pixels/config.js`; Test `pixels/tests/economy.test.js`

**Interfaces:**
- Produces:
  - `config.js`: `UPGRADES = { power:{base:10,growth:1.25}, count:{base:50,growth:1.4,max:49}, rate:{base:30,growth:1.4,max:45}, life:{base:40,growth:1.4,max:24} }`
  - `newLevels(): {power:0,count:0,rate:0,life:0}`
  - `stats(levels): { power, count, interval, life }`（秒単位）
  - `cost(key, level): number`（切り上げ。上限なら`Infinity`）
  - `formatNumber(n): string`

- [ ] **Step 1: 失敗するテストを書く**

```js
test('初期値', () => assert.deepEqual(stats(newLevels()), { power: 1, count: 1, interval: .5, life: 8 }))
test('上限値', () => {
  const s = stats({ power: 2, count: 49, rate: 45, life: 24 })
  assert.ok(Math.abs(s.power - 1.3225) < 1e-9); assert.equal(s.count, 50); assert.equal(s.interval, .05); assert.equal(s.life, 20)
})
test('値段', () => { assert.equal(cost('power', 0), 10); assert.equal(cost('power', 1), 13); assert.equal(cost('count', 49), Infinity) })
test('表示', () => assert.deepEqual([0, 999, 1000, 12400, 3.2e6, 1e9, 1e12, 1e15].map(formatNumber),
  ['0', '999', '1.0K', '12.4K', '3.2M', '1.0B', '1.0T', '1.0e15']))
```

- [ ] **Step 2:** テスト → 失敗を確認
- [ ] **Step 3: 実装。** 威力は`1.15^Lv`、間隔は`max(.05, .5*.95^Lv)`。表示は切り捨てで、買えない額を買えるように見せない。
- [ ] **Step 4:** テスト → 全件PASS
- [ ] **Step 5:** `git commit -m "pixels: 強化と値段"`

### Task 3: 弾と破壊

**Files:** Create `pixels/sim.js`; Modify `pixels/config.js`; Test `pixels/tests/sim.test.js`

**Interfaces:**
- Consumes: `generateMap`、`stats`、`cost`、`createRng`
- Produces:
  - `config.js`: `STEP=1/60, SPEED=400, BLAST_RADIUS=1, MAX_BALLS=20000`
  - `class Sim`
    - `constructor({ map, w=W, h=H, levels=newLevels(), money=0, tickets=0, seed=1, maxBalls=MAX_BALLS })`
    - 読み取り: `mat, hp, remaining, money, tickets, levels, ballCount, x, y, vx, vy, power, cleared`
    - `aim(x, y)`, `setFiring(on: boolean)`, `buy(key): boolean`
    - `spawn(x, y, dx, dy, power, life): void`
    - `damage(cx, cy, radius, power): number`（消したマス数）
    - `step(): void`（1/60秒進める）
    - `takeDirty(): number[]`（変化した区画番号を返して空にする）

- [ ] **Step 1: 失敗するテストを書く。** 補助関数`box(w, h, solidFn)`で小さな地形を作る。

```js
test('威力1は硬さ1を一撃、硬さ4は4回で壊しお金を払う', () => {
  const s = simOf([[1, 2]]); assert.equal(s.damage(0, 0, 0, 1), 1); assert.equal(s.money, 1)
  let hits = 0; while (s.mat[1]) { s.damage(1, 0, 0, 1); hits++ }
  assert.ok(hits >= 4 && hits <= 5); assert.equal(s.money, 4)
})
test('鉱脈は硬さ2倍、お金20倍', () => { /* mat=9: 威力1で2〜3回、money=20 */ })
test('金は一撃で壊れ券が1枚増える', () => { /* mat=16: tickets===1 */ })
test('弱い威力でもいつか必ず壊れる', () => { /* mat=5, 威力.01を100万回以内 */ })
test('跳ね返り、地形の外へ出ない', () => { /* 100x100の空箱で弾100発を600刻み: 全座標が0以上100未満 */ })
test('高速でも厚さ1の壁を抜けない', () => { /* 硬さ256の壁、速さ400で反対側へ出ない */ })
test('寿命8秒で消える', () => { /* 480刻み後ballCount===0（誤差1刻み） */ })
test('砲台の真上を狙うと上へ撃つ', () => { /* aim(w/2,h/2): vx===0, vy<0, NaNなし */ })
test('押している間だけ0.5秒ごとに発射', () => { /* 60刻みで2発、離すと増えない */ })
test('上限を超えた弾の威力は均等に足される', () => { /* maxBalls=2, 威力1を3発: ballCount===2, 威力合計===3 */ })
test('購入は足りるときだけ', () => { /* money=9でfalse、10でtrue、残り0、Lv1 */ })
test('残り1ではクリアにならず0でクリア', () => { /* cleared false→true */ })
test('変化した区画だけを返す', () => { /* (150,50)を壊すと[1]、次は[] */ })
```
コメントの条件をそのまま`assert`にする。

- [ ] **Step 2:** テスト → 失敗を確認
- [ ] **Step 3: 実装。** 弾は`Float32Array`の並列配列で、消すときは末尾と入れ替える。1マス以下の刻みで進め、縦横それぞれの隣接マスで反射方向を決め、±0.15ラジアンのゆらぎを加える。ダメージは`255*威力/硬さ`で、端数は乱数で切り上げる。金の硬さは1。複数発は狙いを中心に1発あたり3度、最大60度の扇形にする。
- [ ] **Step 4:** テスト → 全件PASS
- [ ] **Step 5:** `git commit -m "pixels: 弾と破壊"`

### Task 4: 時間の進め方

**Files:** Create `pixels/clock.js`; Test `pixels/tests/clock.test.js`

**Interfaces:**
- Produces: `class Clock { advance(elapsedSeconds: number): number }`（今回進める刻み数。最大3）

- [ ] **Step 1: 失敗するテストを書く**

```js
test('60fpsなら1刻みずつ', () => { const c = new Clock(); let n = 0; for (let i = 0; i < 60; i++) n += c.advance(1 / 60); assert.ok(Math.abs(n - 60) <= 1) })
test('144fpsでも1秒で60刻み', () => { const c = new Clock(); let n = 0; for (let i = 0; i < 144; i++) n += c.advance(1 / 144); assert.ok(Math.abs(n - 60) <= 1) })
test('長く隠れても3刻みまでで、残りは捨てる', () => { const c = new Clock(); assert.equal(c.advance(3600), 3); assert.ok(c.advance(1 / 60) <= 1) })
test('負やNaNは0', () => { const c = new Clock(); assert.equal(c.advance(-1), 0); assert.equal(c.advance(NaN), 0) })
```

- [ ] **Step 2:** テスト → 失敗を確認
- [ ] **Step 3:** `Clock`を実装
- [ ] **Step 4:** テスト → 全件PASS
- [ ] **Step 5:** `git commit -m "pixels: 時間の進め方"`

### Task 5: 保存

**Files:** Create `pixels/storage.js`; Test `pixels/tests/storage.test.js`

**Interfaces:**
- Consumes: `Sim`
- Produces:
  - `snapshot(sim, seed, mapNo=1): Snapshot`（`{ version:1, seed, mapNo, money, tickets, levels, remaining, mat, hp }`。配列は複製）
  - `encode(snap): Promise<Uint8Array>`, `decode(bytes): Promise<Snapshot>`（異常なら例外）
  - `saveGame(store, snap): Promise<void>`, `loadGame(store): Promise<{ snap: Snapshot|null, status: 'new'|'ok'|'recovered'|'broken' }>`
  - `store`は`{ get(key), rotate(bytes) }`。`openStore(): Promise<store>`はIndexedDB `pixels-save`版で、`rotate`は`current`を`previous`へ移して新しい`current`を書く処理を1つの取引で行う

- [ ] **Step 1: 失敗するテストを書く**（`store`はMapで代用）

```js
test('保存して戻すと同じ', async () => assert.deepEqual(await decode(await encode(snap)), snap))
test('初回はnew', async () => assert.equal((await loadGame(memory())).status, 'new'))
test('最新が壊れていたら1つ前で再開', async () => { /* 2回保存しcurrentを半分に切る: 'recovered'、moneyは1回目 */ })
test('両方壊れていたらbrokenで、元データは残す', async () => { /* storeの中身が不変 */ })
test('残り数や配列長が食い違うデータは拒否', async () => { /* decodeがreject */ })
```

- [ ] **Step 2:** テスト → 失敗を確認
- [ ] **Step 3: 実装。** 形式は「4バイトのJSON長＋JSON＋mat＋hp」をgzip。`decode`は`version`、配列長、残り数、お金が有限の0以上であることを確かめる。
- [ ] **Step 4:** テスト → 全件PASS
- [ ] **Step 5:** `git commit -m "pixels: 保存"`

### Task 6: Workerと描画

**Files:** Create `pixels/worker.js`, `pixels/renderer.js`, `pixels/camera.js`; Test `pixels/tests/camera.test.js`

**Interfaces:**
- Worker受信（`type`）: `init`、`frame {elapsed, aim:{x,y}, firing}`、`buy {key}`、`save`、`full`（全区画を再送）、`reset`（新しい種で最初から）
- Worker送信: `ready {status}`、`frame {ids:number[], tiles:Uint8Array, balls:Float32Array(x,y交互), ballCount, simMs, money, tickets, levels, remaining, total, cleared}`、`saved`、`error {message}`
- `class Camera { x, y, zoom; resize(w,h); toWorld(sx,sy):{x,y}; zoomAt(sx,sy,factor); pan(dx,dy) }`（全体表示から24倍まで）
- `class Renderer { constructor(canvas, onRestore); update(frame); draw(camera) }`

- [ ] **Step 1: 失敗するテストを書く**

```js
test('拡大してもカーソル下の場所は動かない', () => { /* zoomAt前後のtoWorld差 < 1e-6 */ })
test('最小は全体表示、最大は24倍', () => { /* factor .001 / 1000 で確認 */ })
test('移動しても画面中央は地形の中', () => { /* pan(1e6,1e6) */ })
```

- [ ] **Step 2:** テスト → 失敗を確認
- [ ] **Step 3: 実装。** 描画は`pixels/prototype/speed-test.html`と同じ方式（R8UIテクスチャ1枚、区画ごとの`texSubImage2D`、弾は点）。色は層5色、鉱脈は明るい水色、金は光る黄色。ただし金の位置を遠目に見せないため、周囲8マスに空きがあるときだけ光らせ、それ以外は周りの層の色にする。`webglcontextrestored`で資源を作り直して`onRestore`を呼び、画面側は`full`を送る。`init`は保存を読み、`broken`のときは自動保存を止めて`reset`を待つ。保存は30秒ごと、`save`受信時、重複実行なし。
- [ ] **Step 4:** テスト → 全件PASS
- [ ] **Step 5:** `git commit -m "pixels: Workerと描画"`

### Task 7: 画面と操作、実ブラウザ確認

**Files:** Create `pixels/index.html`, `pixels/styles.css`, `pixels/app.js`, `pixels/tests/browser-check.mjs`

**Interfaces:**
- Consumes: Task 6のメッセージ、`Camera`、`Renderer`、`cost`、`formatNumber`
- Produces: 確認用に`window.pixelsDebug = { last }`（最後に届いた`frame`から`tiles`と`balls`を除いたもの）

- [ ] **Step 1: `browser-check.mjs`を書く。** 静的サーバーを空きポートで立て、ChromeかEdgeを`--headless=new`と一時プロファイルで起動してCDPで操作する。確認項目は次の通りで、失敗があれば終了コード1。自分で起動したブラウザだけを終了する。
  - 読み込み時に例外がなく、残り数が表示される
  - 1秒長押しすると弾が出て、数秒後にお金が増える
  - お金が足りると購入ボタンが有効になり、押すとLvが上がる
  - 保存後に再読み込みすると、お金・Lv・残り数が保存時と一致する
  - 2つ目のタブには「別のタブで開いています」が出て、Workerが動かない
  - `WEBGL_lose_context`で失わせて戻すと、地形の色が再び描かれる
  - `?bench`を付けると20,000発が出て、5秒間の平均が58fps以上、計算が平均10ms以内
- [ ] **Step 2:** `node pixels/tests/browser-check.mjs` → 失敗を確認
- [ ] **Step 3: 実装。** 配置は設計書6章のうち、上の帯（お金、毎秒の収入、残り%と1マス単位の残り数、設定）と右の強化4ボタン。左押しで発射、右ドラッグで移動、ホイールで拡大縮小。窓の外で離しても発射が止まるよう`pointerup`、`pointercancel`、`blur`で解除する。2重起動は`navigator.locks`の`pixels-game`で防ぐ。設定には「今すぐ保存」と、確認つきの「最初から」。隠れたときに`save`を送る。`?bench`は保存を読み書きしない。
- [ ] **Step 4:** ブラウザ確認 → 全項目PASS。画面写真を1904×985で撮り、文字切れや重なりがないか目で見る
- [ ] **Step 5:** `git commit -m "pixels: 画面と操作"`

### Task 8: PWAと案内

**Files:** Create `pixels/sw.js`, `pixels/manifest.webmanifest`, `pixels/icon-192.png`, `pixels/icon-512.png`, `pixels/apple-touch-icon.png`, `pixels/README.md`; Modify `README.md`（アプリ一覧とローカルURL）; Test `pixels/tests/pwa.test.js`; Delete `pixels/prototype/`

- [ ] **Step 1: 失敗するテストを書く:** `sw.js`の`FILES`が全て実在する。`pixels/`直下の配信用ファイルが漏れなく入っている。`activate`が消すのは`pixels-pwa-`で始まる古いキャッシュだけ。
- [ ] **Step 2:** テスト → 失敗を確認
- [ ] **Step 3: 実装。** キャッシュ名は`pixels-pwa-v1`。アイコンは層の色のドット絵に金の1マスを置いた独自の絵。READMEには遊び方、保存場所、URLで開く必要があることを書く。
- [ ] **Step 4:** Nodeテストとブラウザ確認を同時に実行 → 全件PASS
- [ ] **Step 5:** `git commit -m "pixels: PWAと案内"`

完了後、遊んでもらい、弾の速さ・削る量・値段の感触を聞いてから段階2の計画を書く。
