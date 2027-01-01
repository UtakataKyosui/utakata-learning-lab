# Utakata Learning Lab

技術知識を体系的に学び、Goの実践で確かめる学習アプリ（開発中）。

- [ロードマップ](docs/ROADMAP.md)
- [開発ルール](AGENTS.md)
- [第三者配布物の出典とライセンス](third_party/README.md)

AEL 0.3.0、sTLA+ 1.54.0、OpenSpec 2.5.0 とpstackの8種のSkillを導入。Next.jsのGo Route Handlerによる診断MVPを次段で実装する。

```sh
bash scripts/bootstrap-harness.sh
export PATH="$PWD/.harness/bin:$PATH"
export OPENSPEC_TELEMETRY=0
openspec validate bootstrap-learning-lab --strict
bash scripts/check-model.sh
```

Linux x86_64、Mac ARM64のツールアーカイブをバージョン・SHA256固定で取得。アプリ本体とAELのコード契約、CIは次段で追加予定。
