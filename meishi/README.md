# 名刺管理PWA — デプロイ用フォルダ

iPhoneで名刺を撮影→OCR→保存・検索・vCard書き出しするPWAのファイル一式。

## 中身

| ファイル | 役割 |
|---|---|
| `index.html` | アプリ本体（Codexがプロンプトから生成。まだ未配置） |
| `app.js` | 一覧・検索・保存・vCard書き出しのロジック |
| `styles.css` | モバイル向けスタイル（セーフエリア対応） |
| `manifest.webmanifest` | PWA設定（name「名刺管理」、standalone） |
| `sw.js` | オフライン用 Service Worker |
| `icon-192.png` / `icon-512.png` / `apple-touch-icon.png` | アイコン（紺背景に白の「名」） |
| `meishi-pwa-spec.docx` | 仕様書 v0.1 |
| `codex-prompt-meishi-pwa.md` | Codex用プロンプト |

## GitHub Pagesへの公開手順

1. github.com で無料アカウント作成
2. 新規リポジトリ作成（例：`meishi-pwa`）。無料プランでは **Public** を選ぶ
3. このフォルダの中身を全てアップロード（`index.html` は直下に）
4. Settings → Pages → Branch で **main / (root)** を選び Save
5. 1〜3分待つと `https://ユーザー名.github.io/meishi-pwa/` が公開される
6. iPhoneのSafariで開く → 共有 →「ホーム画面に追加」

## 更新するとき

- ファイルを差し替えてコミットすれば1分ほどで反映される
- `sw.js` のキャッシュ名（`meishi-pwa-v1` の数字）も一緒に上げること。上げないと古い画面が表示され続ける

## 注意

- 公開されるのはアプリのプログラムだけ。名刺データはiPhone内（localStorage）にのみ保存され、サーバには置かれない
- ただしURLを知っている人は誰でもアプリ自体は開ける（その人の端末に保存されるだけ）。アクセス制限が要る場合は Cloudflare Pages + Access を検討する
