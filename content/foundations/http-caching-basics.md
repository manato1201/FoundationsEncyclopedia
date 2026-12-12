---
name: HTTPキャッシュの基礎
category: IT知識
subcategory: Webの基礎
summary: 一度取得した内容を使い回して、通信を減らす仕組み。Cache-ControlとETagで、使い回してよいかを決める。
claim: "HTTPキャッシュは、同じ内容の取得を省いて、表示を速くする。"
operationSteps:
  - label: 最初のリクエストでデータを取得する
    note: サーバーが、内容とあわせて、キャッシュのルール(Cache-Controlなど)を返す
  - label: ブラウザが内容を保存する
    note: ルールに従って、一定の期間、内容を手元に保存する
  - label: 期間内なら、通信せずに使い回す
    note: "Cache-Control の max-age の間は、サーバーに問い合わせず、保存した内容をそのまま使う"
  - label: 期間が過ぎたら、変わったかを確認する
    note: "ETag を送って、サーバーに内容が変わったかを問い合わせる(If-None-Match)"
  - label: 変わっていなければ、304で使い回す
    note: "変更がなければサーバーは304(Not Modified)を返す。本文を送り直さずに済む"
quiz:
  - question: "サーバーが304 Not Modifiedを返したとき、ブラウザの動きはどれか"
    choices:
      - "保存してある内容を、そのまま使う"
      - "エラーとして表示する"
      - "ページを空にする"
    answer: 0
    explanation: "304は「内容は変わっていない」という意味で、ブラウザは保存した内容を使う。"
visual:
  kind: timeline
  question: max-age=3600の画像は、次にいつ通信する?
  duration: 120
  unit: 分
  tick: 30
  tracks:
    - id: cache
      label: ブラウザの保存
      tone: cyan
    - id: net
      label: ネットワーク
      tone: amber
  spans:
    - id: fresh
      from: 0
      to: 60
      label: max-age内(使い回せる)
      track: cache
      tone: green
      hidden: true
    - id: stale
      from: 60
      to: 61
      label: 期限切れ(確認が要る)
      track: cache
      tone: amber
      hidden: true
    - id: fresh2
      from: 61
      to: 120
      label: 304後・再び使い回せる
      track: cache
      tone: green
      hidden: true
  events:
    - id: first
      t: 0
      label: 200+本文
      track: net
      hidden: true
    - id: hit
      t: 30
      label: 通信なしで表示
      track: cache
      hidden: true
    - id: reval
      t: 60
      label: If-None-Match
      track: net
      hidden: true
    - id: notmod
      t: 61
      label: '304'
      track: net
      hidden: true
  steps:
    - short: 初回取得
      verdict: 'サーバーが本文とCache-Control: max-age=3600、ETagを返す'
      playhead: 0
      reveal:
        - first
      focus:
        - first
      callout:
        value: '200'
        label: 本文つき
    - short: 保存する
      verdict: ブラウザが内容を保存する。60分間は使い回せる
      playhead: 0
      reveal:
        - fresh
      focus:
        - fresh
    - short: 期間内は無通信
      verdict: ○ 30分後の表示は、問い合わせず保存した内容をそのまま使う
      playhead: 30
      reveal:
        - hit
      focus:
        - hit
      callout:
        value: 0回
        label: この表示の通信
    - short: 期限後に確認
      verdict: 60分を過ぎたらETagを添えて、変わったかを問い合わせる
      playhead: 60
      reveal:
        - stale
        - reval
      focus:
        - reval
    - short: 304で使い回す
      verdict: ○ 変わっていなければ304。本文を送り直さず保存分を使い、再び使い回せる状態に戻る
      playhead: 61
      reveal:
        - notmod
        - fresh2
      focus:
        - notmod
      callout:
        value: '304'
        label: Not Modified
  summary: max-ageの間は無通信、過ぎたらETagで確認し、変わっていなければ304で使い回す。no-cacheは確認必須、no-storeが保存禁止。
tips:
  - 更新が反映されないときは、ファイル名にハッシュを入れて別ファイルとして扱わせる
  - ログイン後の個人データが共有キャッシュに置かれる設定になっていないか確かめる
  - no-cacheとno-storeを取り違えていないか、レスポンスヘッダで確認する
---

## 概要

HTTPキャッシュは、一度取得した画像・CSS・データなどを手元に保存して、次回以降の取得を省く仕組み。通信が減って、表示が速くなり、サーバーの負荷も減る。使い回してよいかどうかは、サーバーが返す**ヘッダー**で決まる。

## 基礎文法

| ヘッダー | 意味 |
| --- | --- |
| `Cache-Control: max-age=3600` | 3600秒(1時間)は、問い合わせずに使い回してよい |
| `Cache-Control: no-store` | 保存しない |
| `ETag` | 内容の識別子。変わったかの確認に使う |
| `If-None-Match` | ブラウザが、保存したETagを添えて「変わったか」を尋ねる |

## つまずきやすい点

- 長いキャッシュ期間を設定すると、内容を更新しても、古いものが表示され続けることがある。ファイル名にハッシュを含める(例: `app.3f2a1c.js`)と、更新時に新しいファイルとして扱える
- ログイン後のデータなど、人ごとに異なる内容は、共有されるキャッシュ(CDNなど)に置かない設定にする
- `no-cache`は「保存しない」ではなく、「使う前に確認する」の意味。保存させたくないときは`no-store`

## 実装例(コード)

```http
HTTP/1.1 200 OK
Cache-Control: max-age=3600
ETag: "abc123"
```
