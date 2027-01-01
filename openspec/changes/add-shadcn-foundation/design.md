## Context

既存の診断MVPはNext.js/Goで動いており、独自のHTMLとCSSで実装している。

## Goals / Non-Goals

**Goals**: 実際に使われるButton/Card、固定CLI、Tailwind CSS v4、現在の深海系配色とアクセシビリティ。
**Non-Goals**: 全コンポーネント移行、画面の大幅なデザイン変更、AIや認証/DB追加、デプロイ。

## Decisions

- Base UI + Novaの公式固定ソースを利用。オンラインinitが利用できないため、ローカル構成を手動でセットアップし出典・差分を記録する。
- UIの意味的色トークンを定義し、既存のフォーム、診断ステップ、Go APIとPlaywrightの検証を保持する。
- TypeScript/CSS/コンポーネント入力をCI上のUI影響グループに分類する。
- shadcn CLIは開発依存に固定し、追加入力や外部registryは事前に確認する。

## Risks / Trade-offs

TailwindのリセットやBase UIの動作が既存のフォーカス、submitやdisabledに影響し得るため、PC・モバイル幅の実ブラウザテストで検証する。
