---
name: "コンテナのネットワークの基礎"
category: IT知識
subcategory: "コンテナ・仮想化"
summary: "コンテナは独自のネットワークを持つ。ポートの公開で、外部からアクセスできるようにする。"
claim: "コンテナのポートは、公開して初めて外から届く。"
operationSteps:
  - label: "コンテナが独立したネットワークを持つ"
    note: "コンテナごとに、内部のIPアドレスとネットワークの空間が与えられる"
  - label: "ブリッジネットワークにつながる"
    note: "既定では、ホストの中の仮想のネットワーク(ブリッジ)に、つながる"
  - label: "ポートを公開する"
    note: "`-p ホスト側:コンテナ側` で、ホストのポートを、コンテナのポートへつなぐ"
  - label: "外部からホストのポートへアクセスする"
    note: "ホストのポートへの通信が、コンテナのポートへ転送される"
  - label: "コンテナ同士は名前で通信する"
    note: "docker network createで作ったユーザー定義ネットワークにつながるコンテナは、名前で互いを呼び出せる(既定ブリッジでは名前解決できない)"
quiz:
  - question: "コンテナのポートを、外から使えるようにするオプションはどれか"
    choices:
      - "-p"
      - "-d"
      - "--rm"
    answer: 0
    explanation: "`-p ホスト:コンテナ` でポートを公開する。"
visual:
  items:
    - id: web
      label: web (nginx:80)
    - id: db
      label: db (postgres)
    - id: req
      label: HTTPリクエスト
    - id: query
      label: '"db" への接続'
  kind: zones
  legend:
    - key: iso
      label: 独立したネットワーク
      mark: 隔
      tone: violet
    - key: pub
      label: 公開されたポート
      mark: ○
      tone: green
    - key: name
      label: 名前で到達
      mark: 名
      tone: blue
  question: 外のブラウザから、コンテナの中のnginxに届く?
  steps:
    - place:
        db: mynet
        req: outside
        web: mynet
      short: 独立した網
      state:
        db: iso
        web: iso
      verdict: webもdbも、ホストとは別の独立したネットワーク空間と内部IPを持つ。このままでは外から届かない
      zoneFocus:
        - mynet
    - highlight:
        - web
        - db
      short: ブリッジ接続
      verdict: 2つとも仮想ネットワークmynetにつながっているので、コンテナ同士は通信できる
      zoneFocus:
        - mynet
    - highlight:
        - web
      short: '-p 8080:80'
      state:
        web: pub
      verdict: '-p 8080:80でホストの8080とwebの80がつながり、公開されて初めて外から届くようになる'
      zoneFocus:
        - host
    - highlight:
        - req
        - web
      place:
        req: host
      short: 外部アクセス
      verdict: ○ 外部→ホスト8080→webの80へ転送される。dbのポートは公開していないので外からは届かない
    - highlight:
        - query
        - db
      place:
        query: mynet
      short: 名前で通信
      state:
        db: name
        query: name
      verdict: ユーザー定義ネットワークmynet内では、webからdbへlocalhostではなく名前"db"で接続する。localhostはweb自身を指す
  summary:
    columns:
      - 経路
      - つなぎ方
      - 届く範囲
    note: 公開するポートは必要なものだけに絞る。ホスト側が使用中だと起動に失敗する。
    rows:
      - cells:
          - '-p 8080:80 で公開'
          - ホスト経由で転送
          - 公開したポートだけ
        label: 外部→web
      - cells:
          - 同じmynetに接続
          - 名前"db"で呼び出す
          - ネットワーク内だけ
        label: web→db
      - cells:
          - 公開していない
          - 経路がない
          - × 届かない
        label: 外部→db
  zones:
    - id: outside
      label: 外部
      note: ブラウザなど、ホストの外
    - id: host
      label: ホスト
      note: ポート8080で待ち受ける
    - id: mynet
      label: ブリッジ mynet
      note: コンテナ同士をつなぐ仮想ネットワーク
tips:
  - コンテナ同士がつながらないときは、localhostを書いていないか、相手の名前で接続しているか確かめる
  - 公開ポートは外部に開く入口なので、DBなど内部専用のものには-pを付けないとよい
  - 起動失敗がポート競合かどうかは、ホスト側8080を先に使っているプロセスがないか確かめる
---

## 概要

コンテナは、ホストとは別の**独立したネットワーク**を持つ。外のネットワークからアクセスしたいときは、**ポートを公開**して、ホストのポートとコンテナのポートをつなぐ。`docker network create`で作ったユーザー定義ネットワークのコンテナ同士は、名前で通信できる(既定ブリッジでは名前解決できない)。

## 基礎文法

| 設定 | 意味 |
| --- | --- |
| -p 8080:80 | ホストの8080を、コンテナの80へつなぐ |
| ブリッジネットワーク | コンテナ同士・ホストをつなぐ仮想ネットワーク |
| ネットワークの作成 | `docker network create` で、独自のネットワークを作る |

## つまずきやすい点

- コンテナの内側の `localhost` は、そのコンテナ自身を指す。別のコンテナへは、ユーザー定義ネットワーク上で名前で接続する
- ポートを公開すると、外からアクセスできる。必要なものだけを公開し、範囲も絞る
- ホスト側のポートが、すでに使われていると、起動に失敗する

## 実装例(コード)

```bash
docker network create mynet
docker run -d --name db --network mynet postgres:16
docker run -d --name web --network mynet -p 8080:80 nginx   # webからは db という名前でdbへ通信できる
```
