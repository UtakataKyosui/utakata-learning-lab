# CI: 成功結果の再利用

変更されていないテスト入力に対して、同じ検査を何度も実行しない。GitHub Actionsの `verify` は常に実行し、必要な検査のみ走らせる。チェックがなくなる `paths-ignore` は使用しない。

## ジョブの責務

- `plan`: マージツリー・チェック対象の指紋を計算し、成功証明を照会する。申告したNode/Goの固定バージョンとrunner環境をハッシュする。
- `check`: 必要な独立検査のみmatrixで並列実行（policy/Go/型/AEL/OpenSpec/sTLA+）。
- `build`: HTTPかE2Eが必要なときだけNext.jsとGoを一度ビルド。成果物は同じCI実行に限定した圧縮アーカイブで共有（checksum確認、Go実行ビットを維持）。
- `http` / `e2e`: 互いに独立して必要な時だけ実行。実行前にplannerと同じバージョン・runner環境を検証し、成功時だけそれぞれの証明を保存。
- `verify`: 常時実行される必須ゲート。必要なのに失敗/中止/スキップしたジョブ、および不要なのに実行されたジョブを合格扱いしない。

## 検査単位

| 検査 | 主な入力 |
| --- | --- |
| policy | workflow、CI分類・証明検証自体 |
| go | Goソース、Goテスト、go.mod/sum、関連する埋め込みファイル |
| types | UI（app/components/lib）、TS/PostCSS設定、依存ロック、E2EテストTS |
| ael | AEL契約・ピン、実装・関連テスト、ハーネス |
| openspec | OpenSpecの仕様・変更・設定、ハーネス |
| model | TLA+モデル・設定、モデル検査スクリプト、ハーネス |
| http | 実行コード・設定・依存ロック、HTTP検査 |
| e2e | 本番実行コード・設定・依存ロック、Playwright設定・テスト |

たとえば Goドメインを変更するとGo/AEL/HTTP/E2Eを検査する。GoのテストだけならGo/AEL、E2Eだけなら型とE2E、TLA+だけならモデル検査。UI変更なら型/AEL/HTTP/E2E。HTTPとE2Eが共に必要な場合は本番ビルドを一度だけ実施し、run内アーティファクトを共有して独立並列実行する。

## 二種類のキャッシュ

- **成功結果**: 追跡対象ファイルのパス・Git blob ID・モード、検査グループ、固定されたNode/Goバージョン（実行時に一致確認）、runner OS/arch/image、キャッシュ世代からSHA-256を生成。PRのマージツリーを使う。GitHub Actionsの完全一致キーかつ内容の一致する成功マーカーのみ再利用する。成功した検査直後にマーカーを保存する。失敗・キャンセル・未実行・壊れたマーカーは再利用しない。復元キーは使わない。
- **依存キャッシュ**: npmのダウンロード、Goコンパイラ/モジュール、ハーネスの取得済みアーカイブ、PlaywrightのChromiumブラウザ本体。ハーネスは必要なツールだけ取得し、公式SHA単位で保存する。ChromiumはPlaywrightの browsers.json のハッシュでキーを作り、fresh runnerではOS依存パッケージの有無を確認する。Nodeは .node-version、Goはgo.modで固定し、setup actionsの標準tool cacheを利用する。前方一致を許すのは通常の依存キャッシュのみ。これらが復元されてもテスト成功とは見なさない。バイナリのハーネスアーカイブは取り込み時にSHA256を検証する。

結果証明にはコードや秘密、生成済み実行バイナリを含めない。実行バイナリは同一runの成果物としてのみ共有し、永続的な成功結果キャッシュには格納しない。Playwrightの画面・Traceは実行時だけアーティファクトとして保存する。

## 安全側の失効と境界

- CI自身・package.json変更、未知ファイルの追加/変更/削除、実行環境変更等は保守的に失効する。サポートされないソースsymlink/submoduleがあれば全追跡ファイルを入力とする。
- 既知の README/設計/監査ドキュメント、Skillと配布物のライセンス・出典だけは実行入力ではない。これらをアプリの教材・fixtureとして直接参照しない。Tailwindのsourceを app/components/lib に固定する。新しい実行依存や教材を追加する時はグループ分類をレビューし、必要なら `scripts/ci/fingerprint.mjs` と回帰テストを更新する。
- `pull_request` と `push(main)` の標準GitHubキャッシュスコープを守る。PRのmerge-refキャッシュはそのPRの再実行で使えるが、別PR・mainに流用できないことがある。未温存、期限切れ、容量追い出し、失効時は再実行する。フォーク由来のPRは成功証明の読み書きを無効化し、常に対象検査を実行する。フォークのPRからmainに成功証明を持ち込まない。 `pull_request_target` は使わず、ジョブにSecretを渡さない。
- 隠れた環境入力を依存させない。必要になった場合はキャッシュの入力に加える。既知脆弱性の再照会など経時変化する外部データの検査は本仕組みで永続的に省略しない。
- 全件再検査が必要な時はリポジトリ変数 `CI_RESULT_CACHE_EPOCH` を新しい値に変更するか、結果キャッシュを削除してから起動。既存キャッシュは不変なので単なる強制再実行で上書きしない。

GitHubのキャッシュ利用範囲は[公式仕様](https://docs.github.com/en/actions/reference/workflows-and-actions/dependency-caching)に従う。成功の再利用はキャッシュが利用可能な場合であり、GitHubの保持期限を超える永続的な合格保証ではない。

## 検証

```sh
node --test scripts/ci/fingerprint.test.mjs
# GoがPATH上にあり、変更をgit addした状態で
node scripts/ci/fingerprint.mjs
```

分類と成功証明そのもののユニットテストが、変更・追加・削除・依存/環境更新・不正証明を確認する。CIの初回成功後、同一PRで実行をやり直し、各グループが cached success となりテストステップが skip されることを確認する。

### GitHub Actionsでの実測（2027-01-02 JST）

- [初回実行 53178523758](https://github.com/UtakataKyosui/utakata-learning-lab/actions/runs/53178523758): 全8検査とビルド・最終ゲートが成功。ブラウザE2E 6件成功、成功証明とChromiumアーカイブを保存。
- [E2Eテスト変更後 53178867249](https://github.com/UtakataKyosui/utakata-learning-lab/actions/runs/53178867249): policy/Go/AEL/OpenSpec/model/HTTPは成功証明を再利用し、型・E2Eのみ実行。ビルド一回、HTTPスキップ。Go・npm・Chromiumのダウンロード/ビルドキャッシュ復元をログで確認。E2E 6件成功。

上記の記録だけを追記したドキュメント更新では、全検査の指紋が一致することを確認できる。
