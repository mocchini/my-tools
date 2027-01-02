# my-tools

ブラウザで利用できるWebアプリ（PWA）のコレクションです。各アプリは独立したディレクトリにまとまっており、静的ファイルとして配信できます。

## アプリ一覧

| アプリ | GitHub Pages | 主な機能 | ドキュメント |
| --- | --- | --- | --- |
| [ふしぎなたまご](./tamago/) | [ふしぎなたまごを開く](https://mocchini.github.io/my-tools/tamago/) | お世話で分岐する進化、系譜図鑑、ミニゲーム10種、お買い物と模様替え | [遊び方](./tamago/README.md) |
| [名刺管理](./meishi/) | [名刺管理を開く](https://mocchini.github.io/my-tools/meishi/) | 名刺写真の日本語・英語OCR、連絡先の登録・検索、vCard書き出し | [利用方法・データの保存先](./meishi/README.md) |
| [天気予報](./weather/) | [天気予報を開く](https://mocchini.github.io/my-tools/weather/) | 指定地域の今日の天気をカード表示。1時間／3時間／6時間の表示切替、Open-Meteoから自動取得 | [利用方法・地域の指定方法](./weather/README.md) |
| [乗り換え案内](./transit/) | [乗り換え案内を開く](https://mocchini.github.io/my-tools/transit/) | 日時・経由駅を指定した検索、お気に入りの帰り・終電検索 | [利用方法](./transit/README.md) |
| [バーコードモンスター](./barcode-monster/) | [バーコードモンスターを開く](https://mocchini.github.io/my-tools/barcode-monster/) | JANコードでモンスターを召喚。図鑑、野生・仲間同士・QRコードでの対戦 | [遊び方・バトルのルール](./barcode-monster/README.md) |
| [わくわくゲームランド](./kids-game-land/) | [わくわくゲームランドを開く](https://mocchini.github.io/my-tools/kids-game-land/) | 都道府県パズル、フルーツがったい、ミニゴルフ、くくモンスター、リバーシなど9ジャンルのミニゲーム100種。難易度3段階、時間制限なしの「どこまでも」、シール帳 | [遊び方・ゲーム一覧](./kids-game-land/README.md) |
| [ピクセル発掘団](./pixels/) | [ピクセル発掘団を開く](https://mocchini.github.io/my-tools/pixels/) | 1,000万ピクセルを掘り尽くすPC向けゲーム。パーツ24種を組み合わせるボール作り、全6種のマップ | [遊び方](./pixels/README.md) |
| [ことのは](./kotonoha/) | [ことのはを開く](https://mocchini.github.io/my-tools/kotonoha/) | 漢字の札をつないで呪文にする、スマホ向けのターン制ローグライト | [遊び方](./kotonoha/README.md) |
| [光輪](./korin/) | [光輪を開く](https://mocchini.github.io/my-tools/korin/) | 弾の群れをひと筆で囲んで奪う、スマホ向けの弾幕ローグライト。HD-2D風の画面、自機7羽、恩恵26種 | [遊び方](./korin/README.md) |
| [百鬼夜行](./hyakki/) | [百鬼夜行を開く](https://mocchini.github.io/my-tools/hyakki/) | 倒した妖怪を引き連れて歩く、スマホ向けのサバイバーアクション。HD-2D風の画面、合体で神まで育つ妖怪18種、終わらない夜 | [遊び方](./hyakki/README.md) |
| [残り1%で送りたい](./one-percent/) | [残り1%で送りたいを開く](https://mocchini.github.io/my-tools/one-percent/) | スマホの画面が邪魔してくる、スマホ向けのミニゲーム集。邪魔30種、終わりのないモード、1つずつの練習 | [遊び方](./one-percent/README.md) |

## ローカルで起動する

Python 3が利用できる環境では、リポジトリのルートで次のコマンドを実行します。ビルドやパッケージのインストールは不要です。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

同じ端末のブラウザで <http://localhost:8000/meishi/> を開くと、名刺管理を利用できます。天気予報は <http://localhost:8000/weather/> です。
バーコードモンスターは <http://localhost:8000/barcode-monster/> で遊べます。
わくわくゲームランドは <http://localhost:8000/kids-game-land/> で遊べます。
ピクセル発掘団は <http://localhost:8000/pixels/> で遊べます。

ことのはは <http://localhost:8000/kotonoha/> で遊べます。
光輪は <http://localhost:8000/korin/> で遊べます。
百鬼夜行は <http://localhost:8000/hyakki/> で遊べます。
残り1%で送りたいは <http://localhost:8000/one-percent/> で遊べます。

## HTTPSで配信する

リポジトリのディレクトリ構成を保ったまま、HTTPS対応の静的ホスティングに配置します。たとえば、GitHub Pagesでこのリポジトリをプロジェクトサイトとしてルートから配信する場合、名刺管理のパスは `/my-tools/meishi/` です。

各アプリは配信先のURLから開けます。対応ブラウザでは「インストール」や「ホーム画面に追加」も利用できます。

## アプリを追加する

1. [ひな形](./_template/) をリポジトリ直下にコピーし、新しいアプリのディレクトリ名を付けます。
2. `index.html` を作成し、同じディレクトリのCSS、JavaScript、マニフェスト、アイコンを相対パスで参照します。アプリから `./sw.js` をService Workerとして登録します。
3. `manifest.webmanifest` のアプリ名とアイコン画像を更新します。`localStorage` を使う場合は、同一オリジンで動くアプリ間でキーが重複しないよう、アプリ名を接頭辞にします。
4. `sw.js` の `FILES` を配信ファイルに合わせ、キャッシュ名にはアプリ固有の接頭辞とバージョンを使います。ひな形の `activate` 処理は現在のキャッシュ以外をすべて削除するため、削除対象をそのアプリの旧バージョンに限定します。キャッシュ対象のファイルを更新するときはバージョンも上げます。
5. アプリのディレクトリに利用方法を記したREADMEを置き、このページの「アプリ一覧」に追加します。
