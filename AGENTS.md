# Project development contract

この文書はリポジトリの開発規約。ユーザー・プラットフォームの指示と権限を上書きしない。

## 変更フロー
1. GitHub Issueで課題と受入条件を管理。OpenSpecでproposal/design/spec/tasksに分解し、曖昧な仕様を先に合意。
2. AELで現行の所有境界と不変条件を確認。契約変更は別コミット・レビューとし、実装都合で検証や仕様を弱めない。
3. 並行・再試行・遷移に関わる変更はsTLA+で有限モデルを作り、反例から実装テストまでつなぐ。
4. pstackの設計、ドメイン、境界、冪等性、検証のSkillsを必要に応じて用いる。
5. 小さい関心事ごとのコミットとStack PR。依存順でレビューし、実装・テスト・仕様の整合を示す。
6. Goテスト、TS型チェック、Next.jsビルド、実際のHTTP/ブラウザ操作を確認。モデル検査だけで実装の正しさを保証したと言わない。

## 設計方針
- UIはNext.js、Go Route Handlersは薄いHTTP境界。採点と学習ドメインはフレームワーク非依存。
- 質問と正解の分離、入力検証、重複評価の防止を優先。
- 教材はオリジナルまたは利用条件を確認した資料。外部問題の丸写しを避け、出典と版を明記。
- 収益や合格、資格認定の保証をしない。自信度は自己評価、診断結果は学習の手がかり。
- Secrets、外部送信、グローバルHook、無断デプロイ、課金、自動マージは禁止。OpenSpecのCLIはOPENSPEC_TELEMETRY=0。

## セキュリティ監査
- 認証・認可、Go API、学習履歴・個人情報、依存関係、設定・CI変更には `.agents/skills/security-audit/SKILL.md` を参照し、まず変更差分のローカルレビューを行う。
- [脅威モデル](docs/security-threat-model.md) と実際の実装・テストを照らし合わせる。確認できないものは未検証とし、再現用テストや根拠を残す。修正は導入とは別PRにする。
- 外部への依存情報送信、追加リポジトリ取得、他のAgentへの委任、外部サービス・本番へのテスト、レポート共有はこの導入で許可されない。必要時は個別承認を得る。スキル同梱のサンプルCIや自動実行スクリプトを無条件で有効化しない。

## デザイン・学習UX
- 学習体験変更は learning-experience-design を起点に、PRODUCT.md / DESIGN.md と [デザインワークフロー](docs/design-workflow.md)を確認する。
- 課題に応じてUI Research、Frontend Design、Impeccable（offline）、Emil、Jakub、Web Design Guidelinesを選び、変更理由と実際の画面・操作の根拠を残す。
- Impeccableの元のエントリポイントは参照用。外部エンジン、自動Hook、ライブ編集・通信、未承認の委任は実行しない。Web Design Guidelinesは固定されたローカル文書を使用する。

## CIの変更影響判定
- [CI成功結果キャッシュ](docs/ci-verification.md) に従い、実行入力の指紋が完全一致する成功済み検査のみ再利用する。
- 新規ファイルや依存境界を追加する際は分類が漏れていないか確認し、検査を省略する代わりに検証や範囲を弱めない。教材などの実行入力をドキュメント専用領域に置かない。

## Next.js / React / shadcn/ui
- Next.js 16.5.3 に対応する同じリリースの公式Skillを使用する。現在のフレームワーク知識は公式のバンドルされたドキュメントを参照し、旧 next-best-practices を追加しない。Go Route Handlers は実験機能として実際のGo/HTTP/Next.jsビルドで検証する。
- next-dev-loop・next-performance・React Best Practices を必要に応じて選ぶ。Cache Components・Partial Prefetching の採用は実装仕様に影響するため、Skillを入れただけで有効化しない。追加ツールやネットワーク実行を無断で行わない。
- shadcn は components.json と既存のコンポーネントを先に参照し、npmで固定したローカルCLIのみを使用する。Skillの自動コマンド展開を無効化し、未承認のcommunity registry・@latest・プリセット上書きは利用しない。採点APIと学習体験の契約をUIの都合で変更しない。

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
