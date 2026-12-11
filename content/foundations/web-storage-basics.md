---
name: "ブラウザの保存領域(localStorage・sessionStorage・Cookie)"
category: IT知識
subcategory: "Webの基礎"
summary: "ブラウザにデータを保存する3つの仕組みの、保存期間・容量・送信のされ方の違い。"
claim: "保存期間と、サーバーへ送られるかどうかで、使い分ける。"
operationSteps:
  - label: "保存したいデータを決める"
    note: "設定・下書き・ログインの状態など、何を、どれだけの期間保存するかを考える"
  - label: "サーバーへ送る必要があるか確認する"
    note: "サーバーに毎回送るなら、Cookie。ブラウザの中だけなら、Web Storage"
  - label: "期間でWeb Storageを選ぶ"
    note: "タブを閉じたら消えていいなら sessionStorage、残したいなら localStorage"
  - label: "保存と読み出しをする"
    note: "`setItem` と `getItem` で、キーと値を出し入れする"
  - label: "機密情報は置かない"
    note: "スクリプトから読めるため、パスワードなどは置かない"
quiz:
  - question: "タブを閉じると消える保存領域はどれか"
    choices:
      - "sessionStorage"
      - "localStorage"
      - "どれも消えない"
    answer: 0
    explanation: "sessionStorageは、そのタブの間だけ保持される。"
visual:
  kind: compare
  approx: true
  question: テーマ設定とログイン状態は、どこに保存する?
  columns:
    - id: local
      label: localStorage
      tag: PERSISTENT
      tone: green
      units:
        count: 4
        cols: 2
        label: 残る期間(模式)
    - id: session
      label: sessionStorage
      tag: TAB ONLY
      tone: cyan
      units:
        count: 4
        cols: 2
        label: 残る期間(模式)
    - id: cookie
      label: Cookie
      tag: SENT TO SERVER
      tone: amber
      units:
        count: 4
        cols: 2
        label: 残る期間(模式)
  steps:
    - short: データを決める
      verdict: 何を、どれだけの期間保存するかで置き場所が決まる
      cells:
        local:
          lit: 0
          text: 設定・下書き向き
        session:
          lit: 0
          text: 一時的な状態向き
        cookie:
          lit: 0
          text: ログイン状態向き
    - short: 送る必要はあるか
      verdict: サーバーへ毎回送るならCookie、ブラウザ内だけならWeb Storage
      cells:
        local:
          lit: 2
          order: row
          text: 送られない
        session:
          lit: 2
          order: row
          text: 送られない
        cookie:
          lit: 4
          order: row
          mark: good
          text: リクエストのたびに送られる
    - short: 期間で選ぶ
      verdict: タブを閉じたら消えていいならsession、残すならlocal
      cells:
        local:
          lit: 4
          order: all
          mark: good
          text: 消すまで残る
        session:
          lit: 2
          order: all
          mark: good
          text: タブを閉じるまで
        cookie:
          lit: 3
          order: all
          text: 設定した期限まで
    - short: 出し入れ
      verdict: setItemとgetItemでキーと値を出し入れする。値は文字列
      cells:
        local:
          lit: 4
          order: all
          text: theme=darkを保存
        session:
          lit: 2
          order: all
          text: 下書きを保存
        cookie:
          lit: 3
          order: all
          text: 自動で付いて送られる
    - short: 機密は置かない
      verdict: △ スクリプトから読めるため、パスワードなどは置かない
      cells:
        local:
          lit: 4
          order: all
          mark: fair
          text: XSSで盗まれうる
        session:
          lit: 2
          order: all
          mark: fair
          text: 同じく読める
        cookie:
          lit: 3
          order: all
          mark: fair
          text: 識別子だけにする
  summary:
    title: 保存期間と送信
    columns:
      - localStorage
      - sessionStorage
      - Cookie
    rows:
      - label: 保存期間
        cells:
          - 消すまで
          - タブを閉じるまで
          - 設定した期限まで
      - label: サーバーへ送信
        cells:
          - 送られない
          - 送られない
          - 毎回送られる
    note: 容量には上限がある。大量のデータはIndexedDBなど別の仕組みを使う。
tips:
  - オブジェクトを保存する前にJSONへ変換し、読み出し側と形式をそろえる
  - 機密情報がWeb Storageに残っていないか、開発者ツールで点検する
  - タブを閉じて再表示し、消えるべきデータが消えているか確かめる
---

## 概要

ブラウザには、データを保存する仕組みがいくつかある。**localStorage**は、ブラウザを閉じても残る。**sessionStorage**は、タブを閉じると消える。**Cookie**は、サーバーへのリクエストに自動で付けられる。

## 基礎文法

| 仕組み | 保存期間 | サーバーへ送信 |
| --- | --- | --- |
| localStorage | 消すまで残る | 送られない |
| sessionStorage | タブを閉じるまで | 送られない |
| Cookie | 設定した期限まで | リクエストのたびに送られる |

## つまずきやすい点

- Web Storageは、同じサイトのスクリプトから読める。XSSがあると盗まれるため、機密情報は置かない
- 容量には上限がある。大量のデータは、別の仕組み(IndexedDBなど)を使う
- 保存できる値は文字列。オブジェクトは、JSONに変換して保存する

## 実装例(コード)

```javascript
localStorage.setItem("theme", "dark");
console.log(localStorage.getItem("theme")); // "dark"
```
