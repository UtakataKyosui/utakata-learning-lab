# Utakata Learning Lab

**技術を体系的に学び、実装で確かめる。**

資格のためだけではなく、知識の穴を見つけ、「説明できる」「実装できる」へつなげる学習アプリ。
2027年の個人開発・体系的な学習・技術書の出版を一つの循環にする。

## 最初の小さな実験

- 分野別のオリジナル問題 → 自信度 → 採点 → 理由・Go実装課題
- 正解でも説明に不安があれば復習候補
- Next.js App Router / TypeScriptでUI、Goの `route.go` でHTTP API
- Go標準ライブラリの純粋な採点ロジックとHTTP境界を分離
- 学習データの永続化・認証・クラウド公開・AIによる問題生成は次の段階

## 実行

Node.js 24系、Go 1.27.5（Next.jsの要求はGo 1.24以上）。Next.js Go Routesは実験機能。

```sh
npm ci
npm run dev
npm run test:go
npm run typecheck
npm run build
npm start
```

`/api/diagnosis` がGoで動くことを確認する。正解はGETでは返さず、POSTの採点時に返す。

## ハーネス

```sh
bash scripts/bootstrap-harness.sh
export PATH="$PWD/.harness/bin:$PATH"
export OPENSPEC_TELEMETRY=0
ael check --no-daemon
openspec validate --all --strict
npm run test:model
```

| ツール | 役割 |
| --- | --- |
| [AEL](https://ael.sh/) | 設計契約・依存方向・コードと検証の対応 |
| [sTLA+](https://github.com/vjeux/stlaplus) | 回答の重複評価を防ぐ有限状態モデルの検証 |
| [OpenSpec](https://github.com/Fission-AI/OpenSpec) | Issueを実装前に仕様・設計・作業単位へ整理 |
| [pstack](https://github.com/cursor/plugins/tree/main/pstack) | 設計・実装単位・実際の挙動の検証を助けるAgent Skills（選定8種） |
| [Cloudflare Security Audit Skill](https://github.com/cloudflare/security-audit-skill) | API・認証・データ分離・依存関係、変更差分のセキュリティレビュー |
| Design / UX | UI Research, Frontend Design, Impeccable（offline）, Emil, Jakub, Web Design Guidelines |
| Learning Experience Design | 学習目標・問題・自己評価・フィードバック・復習設計 |

詳細: [デザイン・学習UXワークフロー](docs/design-workflow.md)。

Claude Code/Codex用のプロジェクト内Skillsを配置。外部自動化、勝手なマージ、グローバル設定、課金サービスは有効化しない。セキュリティ監査は[プロジェクトの脅威モデル](docs/security-threat-model.md)を起点とし、外部送信・自動監査は個別承認制。
詳しくは [開発ルール](AGENTS.md)、[ロードマップ](docs/ROADMAP.md)、[第三者配布物](third_party/README.md)。

## 技術的な制約

[Next.js公式のGo Routesの対応状況](https://vercel.com/docs/frameworks/full-stack/nextjs#go-route-handlers-and-go-proxy) に従う。
GoをTypeScript APIにすり替えず、本番ビルドとHTTP往復の確認をゲートにする。Cloudflare Workersへのそのままのデプロイ可否は未確認。

## 画面のE2E検証

```sh
npm exec -- playwright install --only-shell chromium
npm run build
npm run test:e2e
```

Playwright 1.66.1固定。ChromiumのPC1440px／スマホ390px・320pxで、実際のGo APIへの回答、自信度、結果・復習候補、エラーからの再試行、横方向のはみ出しを確認する。CIの `learning-lab-playwright` アーティファクトにHTMLレポート・合成データの画面キャプチャを保存する。モバイル幅のChromiumエミュレーションであり実機iOS/AndroidやWebKitは未検証。

## 差分ベースのCI

[CI成功結果キャッシュ](docs/ci-verification.md)：Go、TypeScript、AEL、OpenSpec、sTLA+、HTTP、Playwrightの検査入力ごとに結果を再利用します。完全一致・成功済みの証明がなければ検査を実行します。

## Next.js / shadcn/ui のAgent対応

Next.js 16.5.3と同じリリースの公式7 Workflow Skills、Vercel React Best Practices、shadcnの公式Skillを追加。旧 next-best-practices の知識は `node_modules/next/dist/docs/` と公式のAGENTS.md管理ブロックから利用する。shadcnは固定CLIを使い、無断の自動実行・外部registryを避ける。UI基盤にはBase UI / Nova、Tailwind CSS v4、Button・Cardを採用する。詳細は [shadcn/uiの導入・運用](docs/shadcn-ui.md)。
