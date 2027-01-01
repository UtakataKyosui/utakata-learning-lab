# デザイン・学習UXレビュー

| 工程 | Skill / 手段 | 確認する成果 |
| --- | --- | --- |
| 学習課題 | learning-experience-design | 学習目標、誤答の理由、実践課題 |
| UI調査 | ui-research | 根拠に基づく比較と選択理由 |
| 設計・情報表現 | frontend-design, impeccable（offline）, better-layout | 情報階層、タイポグラフィ、UI案 |
| 操作感 | emil-design-eng, improve-animations, better-motion | フィードバック、フォーカス、Reduced Motion |
| レビュー | better-interface, interface-review, better-accessibility, web-design-guidelines | 具体的問題、関連コード、修正方針 |
| 実証 | Playwright | 実ブラウザでの操作、画面・表示幅、回帰チェック |

このSkillは一括実行するものではない。作業ごとに最小限を選び、重複監査を避ける。外部サイト調査など実行許可が必要な作業は別途確認。Impeccableは参照文書のみで、CLI/自動Hook/通信は未導入。上流の更新・追加は別PRでライセンスと実行経路を確認する。

[PRODUCT.md](../PRODUCT.md) と [DESIGN.md](../DESIGN.md) はデザイン文脈の起点。実装済みの状態と将来の方針を区別し、画面を変更する時はPRに根拠とテスト結果を記載する。

## Playwrightの実装済み検証

`npm run build && npm run test:e2e` で本番ビルドを経由した診断フローをPC・390px・320pxのChromiumで検証する。HTMLレポートにフィードバック・診断結果の画面を添付。実機やスクリーンリーダーでの確認を代替するものではない。CIでエラー時のTraceも保存する。
