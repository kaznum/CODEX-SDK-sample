# Codex SDK usage sample

TypeScript で実装された Codex SDK の CLI サンプルです。OpenAI Responses API を利用しつつ、複数スレッドを切り替えながら対話できます。

## 主要仕様
- `src/main.ts` で CLI を実装。`/newthread`, `/resume <id>`, `/list`, `/help`, `/exit` コマンドに対応。
- `ThreadManager` がスレッド ID・メッセージ履歴を管理し、Codex の応答には Thread ID を含むログを出力。
- `dotenv` で `.env` から `CODEX_API_KEY`, `CODEX_BASE_URL`, `CODEX_MODEL` を読み込み。未設定時は起動時にエラーにします（API キー必須）。
- `@openai/codex-sdk` の `Codex` クラスで `startThread()` を呼び出し、`thread.run()` で各ターンの応答を取得（モデルは `CODEX_MODEL`。未指定なら `gpt-5-codex`）。
- TypeScript/ESM 構成。`npm run build` で `dist/` に出力し、`npm run start` でビルド済み JS を実行。

## 開発/実行方法

### 依存関係
- Node.js 18+ 推奨（ローカルで動かす場合）
- Docker / Docker Compose（コンテナで動かす場合）

### 初期セットアップ
```bash
cp .env.sample .env
vim .env  # CODEX_API_KEY などを設定
npm install
```

### ローカル実行
```bash
npm run dev   # tsx 経由で TypeScript のまま起動
# もしくは
npm run build
npm run start
```

### Docker Compose
```bash
docker compose run --rm codex-app npm run dev  # コンテナ内で対話的に起動
docker compose down                           # 終了
```
- `docker-compose.yml` はホストのプロジェクトを `/app` にマウントしつつ `npm run dev` を実行。ホットリロードに近い体験が可能です。
- ホスト環境を汚したくない場合は上記 `docker compose run` コマンドを利用してください（内部で依存関係のインストールまで完結します）。

## ディレクトリ構成
```
.
├── src/
│   ├── main.ts           # CLI エントリーポイント
│   ├── env.ts            # 環境変数ロード/検証
│   ├── threadManager.ts  # スレッド管理
│   └── codexClient.ts    # Codex API 呼び出し
├── Dockerfile
├── docker-compose.yml
├── package.json
├── tsconfig.json
├── .env.sample
└── .gitignore
```

## コマンド一覧（CLI 内）
- `/newthread` : 新規スレッドを作成し、以降の入力先に設定。
- `/resume <Thread ID>` : 指定スレッドを再開。
- `/list` : 既存スレッド一覧を表示（アクティブスレッドには `*` マーク）。
-    表示には Codex 側の `remoteId` やトークン使用量も含まれます。
- `/help` : ヘルプ表示。
- `/exit` : CLI 終了。

## 注意事項
- `.env` は `.gitignore` 済み。API キーを公開リポジトリに含めないこと。
- `CODEX_API_KEY` を再発行した場合は必ず `.env` を更新。
- ネットワーク制限環境では `npm install` が失敗するため、必要に応じて proxy 設定や Docker Compose を利用してください。
