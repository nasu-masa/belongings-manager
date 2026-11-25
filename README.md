# belongings-manager

## 環境構築（初回）

- リポジトリを clone する
- 環境変数ファイルを作る
  - `cp .env.example .env`
  - `cp backend/.env.example backend/.env`
  - `.env` の `POSTGRES_PASSWORD` と `backend/.env` の `DB_PASSWORD` に同じパスワードを設定する
- コンテナを起動する
  - `docker compose up -d`
  - 初回起動時に開発用 DB (`belongings`) とテスト用 DB (`belongings_testing`) が自動で作られる
- PHP のパッケージを入れる
  - `docker compose exec backend composer install`
- アプリキーを作る
  - `docker compose exec backend php artisan key:generate`
- テーブルを作る
  - `docker compose exec backend php artisan migrate`

## よく使うコマンド

- テストを実行する
  - `docker compose exec backend php artisan test`
- 画面を開く
  - フロントエンド: http://localhost:5173
  - 送信メールの確認 (Mailpit): http://localhost:8025

## 補足

- テスト用 DB の自動作成 (`docker/db/init/`) は、DB のデータが空のときだけ実行される
  - すでに DB のデータがある環境で `belongings_testing` が無い場合は、次のコマンドで作る
  - `docker compose exec db sh -c 'createdb -U "$POSTGRES_USER" belongings_testing'`
