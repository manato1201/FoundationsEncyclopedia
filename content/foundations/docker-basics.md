---
name: Dockerの基礎
category: IT知識
subcategory: コンテナ・仮想化
masteryBadge: review
summary: アプリケーションと実行環境を「イメージ」としてパッケージ化し、どこでも同じ挙動で動かせるようにするツール。
operationSteps:
  - label: Dockerfileからイメージをビルドする
    menuPath: "docker build -t my-app ."
  - label: イメージからコンテナを起動する
    menuPath: "docker run -p 3000:3000 my-app"
  - label: 実行中のコンテナを確認する
    menuPath: "docker ps"
  - label: コンテナを停止する
    menuPath: "docker stop <コンテナID>"
visual:
  items:
    - id: recipe
      label: Dockerfile
    - id: img
      label: my-app イメージ
    - id: c1
      label: 'コンテナ #1'
    - id: c2
      label: 'コンテナ #2'
  kind: zones
  legend:
    - key: static
      label: 静的な設計図
      mark: 図
      tone: violet
    - key: running
      label: 実行中の実体
      mark: ○
      tone: green
    - key: stopped
      label: 停止中
      mark: ■
      tone: gray
  question: イメージとコンテナは、何がどう違う?
  steps:
    - highlight:
        - img
      place:
        img: image
        recipe: file
      short: build
      state:
        img: static
      verdict: docker build -t my-app . で、Dockerfileから静的なイメージmy-appができる。まだ何も動いていない
    - highlight:
        - c1
        - c2
      place:
        c1: runtime
        c2: runtime
      short: run
      state:
        c1: running
        c2: running
      verdict: docker runでイメージからコンテナが起動する。同じイメージから#1と#2、2つの実体を作れる
    - highlight:
        - c1
        - c2
      short: ps
      verdict: docker psで実行中のコンテナ一覧を確認できる。イメージは設計図のまま変わらない
      zoneFocus:
        - runtime
    - highlight:
        - c1
      short: stop
      state:
        c1: stopped
      verdict: docker stopで#1だけ止まる。#2とイメージには影響しない。実体と設計図は別物
  summary:
    columns:
      - 正体
      - 変わるか
      - コマンド
    note: 残したいデータはボリュームへ。コード変更の即反映にはバインドマウントが要る。
    rows:
      - cells:
          - 設計図(静的)
          - ビルドし直すまで不変
          - docker build
        label: イメージ
      - cells:
          - 実行中の実体
          - 起動・停止・削除できる
          - docker run / stop
        label: コンテナ
      - cells:
          - 書き込み層
          - 削除で消える
          - 残すならボリューム
        label: 中のファイル
  zones:
    - id: file
      label: Dockerfile
      note: 組み立て手順の記述
    - id: image
      label: イメージ my-app
      note: 変更されない静的な定義
    - id: runtime
      label: 実行中
      note: ホスト3000番と接続
tips:
  - 消えて困るデータはコンテナ内に置かず、最初からボリュームに保存する構成にするとよい
  - 開発中に再ビルドが煩わしいときは、コードのフォルダをバインドマウントして即反映させるとよい
  - コンテナが増えてrunの繰り返しが煩雑になったら、Composeへ移す時期だと考えるとよい
---

## 概要

Dockerは、[コンテナ](/foundations/container-vs-vm)技術を扱うためのデファクトスタンダードのツール群。アプリケーションのコード・ライブラリ・設定を「イメージ」としてまとめ、そのイメージから「コンテナ」というインスタンスを起動する、という2段階の概念で構成される。

## 基礎文法

```bash
docker build -t my-app .        # Dockerfileからイメージをビルドする
docker run -p 3000:3000 my-app  # イメージからコンテナを起動する(ホストの3000番をコンテナの3000番に接続)
docker ps                        # 実行中のコンテナ一覧を確認する
docker stop <コンテナID>          # コンテナを停止する
```

- イメージ: 「設計図」に相当する、変更されない静的な定義
- コンテナ: イメージから実際に起動された、動作中のインスタンス

## つまずきやすい点

- コンテナ内で書き込んだファイルは、そのコンテナを削除すると失われる(デフォルトでは永続化されない)。データベースのデータのように残したい情報は、「ボリューム」という仕組みでホスト側やDocker管理の永続領域に保存する必要がある
- 開発中に「イメージをビルドし直さずにコードの変更を即座に反映したい」場合は、ホストのディレクトリをコンテナ内にマウントする(バインドマウント)設定が必要になる。イメージに焼き込んだままだと、コード変更のたびに再ビルドが必要になり開発効率が落ちる
- 複数のコンテナ(Webサーバー、データベース、キャッシュ等)を組み合わせて動かす場合、`docker run`を個別に何度も実行するのは煩雑になる。[Docker Composeの基礎](/foundations/docker-compose-basics)のような複数コンテナをまとめて管理するツールを使うのが実務的

## 実装例(コード)

```bash
# ボリュームを使ってデータベースのデータを永続化する例
docker run -v postgres-data:/var/lib/postgresql/data postgres:16
```
