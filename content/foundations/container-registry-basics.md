---
name: "コンテナレジストリの基礎"
category: IT知識
subcategory: "コンテナ・仮想化"
summary: "コンテナイメージを保管して、共有・配布するための置き場。pushで預け、pullで取り出す。"
claim: "レジストリは、コンテナイメージの置き場。"
operationSteps:
  - label: "イメージをビルドする"
    note: "Dockerfileから、イメージを作る"
  - label: "タグを付ける"
    note: "レジストリ名・名前・版(タグ)の形で、イメージに名前を付ける"
  - label: "レジストリへpushする"
    note: "認証してから、イメージをレジストリへ送る"
  - label: "ほかの環境でpullする"
    note: "別の機器やサーバーが、レジストリからイメージを取得する"
  - label: "取得したイメージでコンテナを起動する"
    note: "同じイメージなので、どの環境でも同じ内容で動く"
quiz:
  - question: "イメージをレジストリへ送るコマンドはどれか"
    choices:
      - "docker push"
      - "docker pull"
      - "docker ps"
    answer: 0
    explanation: "pushで預け、pullで取り出す。"
visual:
  items:
    - id: img1
      label: app:1.0
    - id: img2
      label: app:1.0(保管分)
    - id: img3
      label: app:1.0(取得分)
    - id: ctr
      label: コンテナ(実行中)
  kind: zones
  legend:
    - key: local
      label: 手元だけにある
      mark: 手
      tone: amber
    - key: stored
      label: レジストリに保管
      mark: 庫
      tone: blue
    - key: same
      label: 同じイメージ
      mark: '='
      tone: green
  question: 手元で作ったイメージは、本番サーバーにどう届く?
  steps:
    - place:
        img1: dev
      short: ビルド
      state:
        img1: local
      verdict: Dockerfileからイメージapp:1.0ができた。まだ開発機の中だけにある
      zoneFocus:
        - dev
    - highlight:
        - img1
      short: タグ付け
      verdict: registry.example.com/app:1.0と、置き場・名前・版を含む形で名前を付ける
    - highlight:
        - img2
      place:
        img2: reg
      short: push
      state:
        img2: stored
      verdict: 認証してpushすると、レジストリにapp:1.0が保管され、共有できるようになる
      zoneFocus:
        - reg
    - highlight:
        - img3
      place:
        img3: prod
      short: pull
      state:
        img3: same
      verdict: 本番サーバーがpullで同じapp:1.0を取得する。作り直しはしない
      zoneFocus:
        - prod
    - highlight:
        - ctr
      place:
        ctr: prod
      short: 起動
      state:
        ctr: same
      verdict: ○ 取得したイメージから起動するので、開発機と本番で同じ内容が動く
  summary:
    columns:
      - 向き
      - 意味
    note: latestは中身がいつ変わるか分からない。本番では版を固定したタグを使う。
    rows:
      - cells:
          - 開発機→レジストリ
          - 預ける
        label: docker push
      - cells:
          - レジストリ→各環境
          - 取り出す
        label: docker pull
      - cells:
          - 版を指定
          - latestより追いやすいが、上書きは可能。厳密な固定はダイジェスト指定
        label: タグ 1.0
  zones:
    - id: dev
      label: 開発機
      note: ビルドする場所
    - id: reg
      label: レジストリ
      note: registry.example.com(保管・配布)
    - id: prod
      label: 本番サーバー
      note: 別の環境
tips:
  - 本番のタグはlatestにせず1.0のように版を固定し、どのイメージが動いているか後から追えるようにするとよい
  - 公開レジストリへpushする前に、秘密情報がイメージに焼き込まれていないか確かめる
  - 出所の不明なイメージはpull前に発行元を確かめ、信頼できる取得元だけを使うとよい
---

## 概要

**コンテナレジストリ**は、コンテナイメージを保管して、共有する置き場。ビルドしたイメージを`push`で預け、ほかの環境から`pull`で取り出す。Docker Hubのような公開のものや、組織内の非公開のものがある。

## 基礎文法

| 操作 | コマンドの例 |
| --- | --- |
| タグを付ける | `docker tag app:1.0 registry.example.com/app:1.0` |
| push | `docker push registry.example.com/app:1.0` |
| pull | `docker pull registry.example.com/app:1.0` |

## つまずきやすい点

- `latest`のタグは、中身がいつ変わるか分からない。本番では、版を固定したタグを使う
- 公開のレジストリに、秘密の情報を含むイメージを置かない。イメージの中身は、誰でも調べられる
- 取得元が信頼できるかを確認する。出所の不明なイメージは、危険な内容を含む場合がある

## 実装例(コード)

```bash
docker build -t registry.example.com/app:1.0 .
docker push registry.example.com/app:1.0
# 別の環境で
docker pull registry.example.com/app:1.0
```
