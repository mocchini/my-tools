# Codexへ渡す手順: わくわくゲームランド

確定日: 2026-12-16  
仕様書: `kids-game-land-spec.md` v1.0（Codex実装用・確定版）

## 渡すもの

Codexには次の2ファイルを渡す。

1. `kids-game-land-spec.md`
2. `codex-prompt-kids-game-land.md`

`codex-prompt-kids-game-land.md` の「以下をCodexへ渡す」以降をプロンプトとして貼り、仕様書を添付または同じ作業フォルダに置く。

## Codexに作らせる場所

GitHub Pages用リポジトリ `mocchini/my-tools` の中に、`kids-game-land/` フォルダを作って実装させる。

想定URL:

```text
https://mocchini.github.io/my-tools/kids-game-land/
```

## 完成条件

Codexには、実装だけでなく自己確認とブラッシュアップまでさせる。

- 全26ゲームが実際に遊べる
- 難易度3段階が全ゲームで効く
- 都道府県パズル、国旗当て、アルファベット、英単語、英語リスニングなどの学習ゲームを含む
- スマホ幅で崩れない
- GitHub Pagesのサブパスで壊れない
- PWA・オフライン対応
- `QA_REPORT.md` に、確認したこと、見つけて直した問題、再確認結果、残る制限が書かれている

## Codex完了後にMuseへ戻すもの

Codexが終わったら、次をClaudeへ渡すと確認できる。

- Codexの完了報告
- `QA_REPORT.md`
- GitHub Pagesへpushした後のURL、または実装フォルダのzip

Muse側では、公開URLを開いて表示、リンク切れ、スマホ幅、主要ゲーム、難易度切替、学習データの見え方を確認する。
