## Context

フロントエンドとGoの実行境界を一つのNext.js App Router内で学ぶ。

## Goals / Non-Goals

**Goals**: 3問の診断、正誤と解説、自己評価、Goの実践課題。本番ビルドでGo APIを検証。
**Non-Goals**: 合格予測、AI採点、利用者認証、永続化、外部教材の自動収集、クラウド公開。

## Decisions

- `app/api/diagnosis/route.go` はHTTP入力と応答を担当し、純粋な採点を `internal/diagnosis` に委譲。
- UIには出題時に正解を渡さず、採点で公開する。診断はセッション内自己学習として扱う。
- sTLA+モデルは将来の永続化に向けた重複評価の基礎。初期APIは永続的な得点を持たないため、モデルを実装証明とはみなさない。
- ツールのバージョンとリリースハッシュを固定。pstackはレビュー済みテキストSkillsのみ。

## Risks / Trade-offs

Go Routesは実験機能であり、実行環境の互換性が変わり得る。認証とDBは独立した変更。
