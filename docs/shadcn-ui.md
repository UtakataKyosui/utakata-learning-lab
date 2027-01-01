# shadcn/ui のUI基盤

Next.js 16.5.3で shadcn/ui を利用する。CLIの実体は npm devDependency の shadcn 4.24.1。Tailwind CSS 4.3.5、Base UI 1.10.0、CVA/clsx/tailwind-merge をバージョンとロックファイルで管理する。

## 構成と出典

- `components.json`: App Router、TypeScript、Base UI / Nova、semantic CSS variables、`@/*` aliases。
- `components/ui/button.tsx` と `components/ui/card.tsx`: [公式Base UI registry](https://github.com/shadcn-ui/ui/tree/8e277dbcc3cb2753c3f0354455338f68443e63f8/apps/v4/registry/bases/base/ui) の対応ソース、および [Nova style](https://github.com/shadcn-ui/ui/blob/8e277dbcc3cb2753c3f0354455338f68443e63f8/apps/v4/registry/styles/style-nova.css) を利用。元ソースの `cn-*` placeholderを上流Novaの @apply クラスへ展開し、aliasを置換。card actionの空placeholderを省略、heading fontは現プロジェクトのsansに合わせた。
- `app/globals.css` に既存の深海系の配色をsemantic variablesとして定義。Tailwindの検索範囲は app/components/lib に明示固定し、Skillや文書の変更が不要なCSS生成やCIの結果キャッシュに影響しないようにする。UIの実装であるButton/Cardのみを移行し、診断のGo API・採点や回答チェックを変えない。
- CLIによるオンラインinitは接続制約で失敗したため、[公式の手動導入](https://ui.shadcn.com/docs/installation/manual)に沿って固定ソースからセットアップした。initを成功したとは扱わない。CLIの info も registry index 取得時に同じ接続制約となったため、ローカルコンポーネント・設定・型チェック・本番E2Eで基盤を確認する。

## 開発時

```sh
npm ci
npm exec -- shadcn info --json # 公式registryにアクセス可能な環境で
npm run typecheck
npm run build
npm run test:e2e
```

追加コンポーネントは、承認済みの公式registryからまず `npm exec -- shadcn add <component> --dry-run` で差分・依存を確認する。外部registryからのコード取込、@latest、未レビューの上書きは行わない。既存の `components.json` を維持し、Base UIとRadixのAPIを混在させない。

shadcn/uiはMIT（third_party/shadcn-LICENSE）。公式Skillの原本を保持し、実行時はローカルCLI固定・外部通信の承認を優先する。
