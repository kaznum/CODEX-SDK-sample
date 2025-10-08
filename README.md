# Codex SDK TypeScript CLI Sample

TypeScript で実装した Codex SDK のインタラクティブ CLI サンプルです。OpenAI Responses API を使ってスレッド単位で会話を継続し、`/newthread` や `/resume <Thread ID>` などのコマンドでスレッドを切り替えながら利用できます。

## 主な特徴

- **スレッド管理**: `ThreadManager` がスレッド ID とメッセージ履歴を保持し、CLI 上で簡単に作成・再開・一覧表示が可能。
- **Codex 応答**: `@openai/codex-sdk` の `startThread()` と `thread.run()` を利用して Codex エージェントに問い合わせ、レスポンスを Thread ID 付きで表示。
- **環境変数管理**: `.env` から `CODEX_API_KEY`（必須）、`CODEX_BASE_URL`、`CODEX_MODEL` を読み込み。未設定の API キーがあれば起動時にエラーを投げます。
- **TypeScript/ESM**: `tsx` を利用して TypeScript ファイルを直接実行。`npm run build` で `dist/` にトランスパイルし、`npm run start` でビルド済み JS を実行。
- **Docker 対応**: Dockerfile と docker-compose を用意し、コンテナ上で CLI をそのまま体験できます。

## 必要要件

- Node.js 18 以上（ローカル開発用）
- npm
- Docker / Docker Compose（コンテナを利用する場合）
- OpenAI Codex API キー

## セットアップ

1. `.env` を作成し API キーを設定する
   ```bash
   cp .env.sample .env
   # .env を開き CODEX_API_KEY を設定
   ```
2. 依存関係をインストール
   ```bash
   npm install
   ```

## ローカル実行

開発モード（tsxで直接実行）:
```bash
npm run dev
```

ビルドして実行:
```bash
npm run build
npm run start
```

CLI 起動後はプロンプトにコマンドを入力して操作します。

## Docker Compose 利用

```bash
docker compose up --build
docker compose down
```

- 開発コンテナで対話的に起動したい場合は次のコマンドを推奨します（ホスト環境を汚さずに依存関係もコンテナ内で完結します）:
  ```bash
  docker compose run --rm codex-app npm run dev
  ```
- `docker-compose.yml` はローカルディレクトリを `/app` にマウントしつつ `npm run dev` を実行します。ホストからプログラムを編集するとコンテナ側にも即時反映されます。

## CLI コマンド一覧

- `/newthread` : 新しいスレッドを生成してアクティブに設定。
- `/resume <Thread ID>` : 指定したスレッド ID をアクティブ化。
- `/list` : 現在保持しているスレッド一覧を表示（アクティブなスレッドは `*` 付き）。Codex のリモート Thread ID や最新のトークン使用量も確認できます。
- `/help` : ヘルプを表示。
- `/exit` : CLI を終了。

各入力に対して Codex の応答が Thread ID とともに標準出力へ表示されます。

## プロジェクト構成

```
.
├── src/
│   ├── main.ts           # CLI エントリーポイント
│   ├── env.ts            # 環境変数読み込み・検証
│   ├── threadManager.ts  # スレッド管理ロジック
│   └── codexClient.ts    # Codex API 呼び出し
├── Dockerfile
├── docker-compose.yml
├── package.json
├── tsconfig.json
├── .env.sample
└── .gitignore
```

## セキュリティとベストプラクティス

- `.env` は `.gitignore` に含まれているため、API キーが誤ってコミットされないようになっています。
- 公開されたキーは必ず無効化（revoke）し、新しいキーを発行してください。
- ネットワーク制限環境では `npm install` が失敗する可能性があるため、その場合は proxy 設定や Docker Compose の利用を検討してください。

## ライセンス

プロジェクトに特定のライセンスが設定されていない場合、このセクションを任意で更新してください。
