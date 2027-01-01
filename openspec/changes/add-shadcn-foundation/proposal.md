## Why

診断画面を今後拡張する際に、再利用可能なUIコンポーネントとセマンティックなデザイントークンを利用できるようにする。

## What Changes

- Base UI + Novaスタイルのshadcn/ui、Tailwind CSS v4、プロジェクト内固定CLIを導入。
- 初期Button/Cardを診断画面で利用し、既存の配色・問題・採点・復習体験を維持。
- CIのUI入力分類とPlaywrightのコンポーネント確認を追加。

## Capabilities

### New Capabilities

なし。

### Modified Capabilities

- `diagnosis`: 診断操作のアクセシブルなUI基盤を明記。

## Impact

UIと依存関係、AELのUI所有境界、CI分類。Go採点API、ユーザーデータ保存、認証、学習内容は変更しない。
