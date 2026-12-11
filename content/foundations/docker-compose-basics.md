---
name: Docker Composeの基礎
category: IT知識
subcategory: コンテナ・仮想化
masteryBadge: next
summary: 複数のコンテナ(Webサーバー、DB等)をまとめて定義・起動できるようにするツール。開発環境の構築で特に重宝する。
operationSteps:
  - label: docker-compose.ymlにサービスを定義する
    note: Webサーバー・データベース等、必要なコンテナをまとめて記述する
  - label: docker compose upを実行する
  - label: 各サービスが起動しネットワークで接続される
    note: サービス名がそのままコンテナ間のホスト名として使える
  - label: docker compose downで一括停止・削除する
visual:
  directed: true
  edges:
    - from: yml
      label: build . / 3000
      to: web
    - from: yml
      label: postgres:16
      to: db
    - from: web
      hidden: true
      label: depends_on
      to: db
    - from: db
      hidden: true
      label: volumes
      to: vol
  kind: graph
  legend:
    - key: defined
      label: YAMLに定義
      mark: 定
      tone: blue
    - key: running
      label: 起動中
      mark: ○
      tone: green
    - key: byname
      label: サービス名で接続
      mark: 名
      tone: cyan
    - key: removed
      label: 停止・削除
      mark: ■
      tone: gray
  nodes:
    - id: yml
      label: YAML
      x: 50
      'y': 8
    - hidden: true
      id: web
      label: web
      x: 25
      'y': 45
    - hidden: true
      id: db
      label: db
      x: 75
      'y': 45
    - hidden: true
      id: vol
      label: db-data
      x: 75
      'y': 82
  question: webは、データベースの住所をどう知る?
  steps:
    - focus:
        - yml
      nodes:
        yml: defined
      notes:
        yml: docker-compose.yml
      short: 定義
      verdict: web(build .、3000番公開)とdb(postgres:16)を、1つのYAMLにまとめて定義する
    - edges:
        db>vol: running
      focus:
        - web
        - db
      nodes:
        db: running
        vol: running
        web: running
      notes:
        db: postgres:16
        web: ':3000'
      short: up
      verdict: docker compose upの1コマンドで全サービスが起動し、ネットワークも自動でつながる
    - edges:
        web>db: byname
      focus:
        - web
        - db
      notes:
        db: ホスト名 db
        web: 接続先 db
      short: 名前で接続
      verdict: webからはlocalhostではなくサービス名"db"がそのままホスト名になる。depends_onは起動順だけで、接続可能までは待たない
    - focus:
        - vol
      nodes:
        db: removed
        web: removed
      notes:
        db: 削除
        vol: データは残る
        web: 削除
      short: down
      verdict: ○ docker compose downで一括停止・削除。db-dataボリュームのデータは残る
  summary:
    columns:
      - 意味
      - 注意
    note: 複数台サーバーの本番運用にはKubernetes等が向く。Composeは開発・小規模向け。
    rows:
      - cells:
          - まとめて定義
          - 名前がホスト名になる
        label: 'services: web / db'
      - cells:
          - 起動順の指定
          - 接続可能までは待たない
        label: 'depends_on: db'
      - cells:
          - データの永続化
          - downしても残る
        label: 'volumes: db-data'
tips:
  - depends_onを過信せず、web側にDB接続失敗時のリトライを入れておくと起動直後のエラーに強くなる
  - 接続先にlocalhostと書いてつながらないときは、サービス名dbを指定しているか確かめる
  - 本番が複数台に広がりそうなら、Composeのまま押し切らずオーケストレーションを検討するとよい
---

## 概要

Docker Composeは、複数のコンテナで構成されるアプリケーション(Webサーバー+データベース+キャッシュサーバー等)を、1つのYAMLファイルにまとめて定義し、`docker compose up`のコマンド1つで全てを起動できるようにするツール。個々に`docker run`を実行する手間を省き、コンテナ間のネットワーク接続も自動的に設定してくれる。

## 基礎文法

```yaml
# docker-compose.yml
services:
  web:
    build: .
    ports:
      - "3000:3000"
    depends_on:
      - db
  db:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD: secret
    volumes:
      - db-data:/var/lib/postgresql/data

volumes:
  db-data:
```

```bash
docker compose up      # 定義した全サービスを起動
docker compose down    # 全サービスを停止・削除
```

## つまずきやすい点

- `depends_on`は「起動する順序」を制御するだけで、依存先のサービス(データベース等)が実際に接続可能な状態になるまで待つわけではない。Webサーバー側で接続失敗時のリトライ処理を実装しておかないと、起動直後の一瞬だけ接続エラーが発生することがある
- サービス名(上記の`web`や`db`)は、コンテナ間の通信で使えるホスト名としてそのまま機能する。Webサーバーからデータベースへ接続する際、`localhost`ではなくサービス名(`db`)を指定する必要がある点に初学者は戸惑いやすい
- Docker Composeは開発環境や小規模な構成には向くが、本番環境で複数台のサーバーにまたがる大規模な運用には、[コンテナオーケストレーション](/foundations/container-orchestration-basics)(Kubernetes等)の方が適していることが多い

## 実装例(コード)

```yaml
# サービス間の接続例: webサービスからdbへホスト名"db"で接続する
DATABASE_URL: "postgresql://user:secret@db:5432/app"
```
