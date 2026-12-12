---
name: "Service WorkerとPWAの基礎"
category: IT知識
subcategory: "Webの基礎"
summary: "Webページとネットワークの間に立つスクリプト。オフライン表示やキャッシュ制御を可能にする。"
claim: "Service Workerは、ページの通信を仲介して、オフラインでも動かせる。"
operationSteps:
  - label: "Service Workerを登録する"
    note: "ページから、Service Workerのスクリプトを登録する(HTTPSが必要)"
  - label: "インストール時にキャッシュする"
    note: "必要なファイルを、あらかじめブラウザに保存しておく"
  - label: "通信を横取りする"
    note: "有効化されたあとの読み込みから、ページのリクエストをService Workerが受け取る"
  - label: "キャッシュかネットワークかを選ぶ"
    note: "保存済みならそれを返す、なければネットワークへ取りにいく、といった方針を決める"
  - label: "オフラインでも表示される"
    note: "ネットワークがなくても、キャッシュから画面を返せる"
quiz:
  - question: "Service Workerの利点として近いものはどれか"
    choices:
      - "通信を仲介して、オフラインでも画面を返せる"
      - "サーバーが不要になる"
      - "ページが自動で書き換わる"
    answer: 0
    explanation: "キャッシュを使って、ネットワークがなくても応答できる。"
visual:
  kind: zones
  arrows: false
  question: ネットワークが切れても、画面はどこから返ってくる?
  legend:
    - key: script
      label: Service Worker
      tone: violet
      mark: SW
    - key: cached
      label: キャッシュ済み
      tone: cyan
      mark: C
    - key: request
      label: リクエスト
      tone: amber
      mark: '?'
    - key: served
      label: 返された画面
      tone: green
      mark: ○
  zones:
    - id: page
      label: ページ
      note: 表示と登録
    - id: sw
      label: Service Worker
      note: 通信の仲介
    - id: cache
      label: キャッシュ
      note: Cache API
    - id: net
      label: ネットワーク
      note: サーバーへ
  items:
    - id: swjs
      label: sw.js
    - id: index
      label: index.html
    - id: appjs
      label: app.js
    - id: req
      label: 画面のリクエスト
  steps:
    - short: 登録する
      verdict: ページからsw.jsを登録する。HTTPSが必要(localhostは例外)
      place:
        swjs: page
        index: net
        appjs: net
      state:
        swjs: script
      zoneFocus:
        - page
    - short: 事前に保存
      verdict: インストール時にindex.htmlとapp.jsをキャッシュへ入れる
      place:
        swjs: sw
        index: cache
        appjs: cache
      state:
        index: cached
        appjs: cached
      highlight:
        - index
        - appjs
      zoneFocus:
        - cache
    - short: 通信を横取り
      verdict: 有効化後の読み込みから、ページのリクエストはネットワークの前にService Workerが受け取る
      place:
        req: sw
      state:
        req: request
      highlight:
        - req
      zoneFocus:
        - sw
    - short: 返す先を選ぶ
      verdict: ○ 保存済みならキャッシュから返す方針で、通信を省ける
      place:
        req: cache
      state:
        req: served
      highlight:
        - req
        - index
      zoneFocus:
        - cache
    - short: オフライン表示
      verdict: ○ ネットワークが無くても、キャッシュから画面を返せる
      place:
        index: page
      state:
        index: served
      highlight:
        - index
      zoneFocus:
        - page
  summary: Service Workerが通信を仲介し、キャッシュから返すことでオフラインでも表示できる。版管理をしないと古い画面が出続ける。
tips:
  - キャッシュに版番号を付け、更新時に古い版を消す手順を決めておく
  - HTTPS（localhostは例外）でない環境では動かないため、検証環境のURLを先に確かめる
  - 対象ブラウザとOSで使える機能が違うため、実機で確認する
---

## 概要

**Service Worker**は、ブラウザの裏で動くスクリプトで、ページとネットワークの間に立って、通信を仲介する。リクエストを受け取って、キャッシュから返せるので、**オフラインでも**画面を表示できる。これを活用したWebアプリを**PWA**(Progressive Web App)と呼ぶ。

## 基礎文法

| 要素 | 役割 |
| --- | --- |
| Service Worker | 通信を仲介するスクリプト |
| Cache API | ファイルを保存する仕組み |
| マニフェスト | アプリの名前・アイコンなどの情報(ホーム画面への追加に使う) |

## つまずきやすい点

- キャッシュを更新しないと、古い画面が出続ける。版を管理して、更新の手順を決める
- HTTPSの環境でしか動かない(開発中のlocalhostは例外)
- ブラウザやOSによって、使える機能が違う。対象の環境で確認する

## 実装例(コード)

```javascript
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js");
}
```
