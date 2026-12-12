---
name: コネクションプールの基礎
category: IT知識
subcategory: データベース
summary: データベースとの接続を使い回して、接続のたびにかかる時間と負荷を減らす仕組み。
claim: "コネクションプールは、データベースへの接続を作り直さず、使い回す。"
operationSteps:
  - label: 接続を用意しておく
    note: あらかじめ作っておくか、必要になった時点で作って、プールにためる
  - label: 処理がプールから接続を借りる
    note: クエリを実行するとき、空いている接続を1つ借りる
  - label: 接続を使ってクエリを実行する
    note: 接続を新しく作る時間がかからないので、すぐ実行できる
  - label: 接続をプールに返す
    note: 閉じずに、プールへ返して、次の処理が使えるようにする
  - label: 空きがなければ待つ
    note: すべての接続が使用中なら、空くまで待つ。待ちすぎると、タイムアウトになる
quiz:
  - question: "コネクションプールの主な目的はどれか"
    choices:
      - "データを暗号化する"
      - "接続を使い回して、接続の作成コストを減らす"
      - "SQLを自動で書く"
    answer: 1
    explanation: "接続の作成には時間と負荷がかかるため、使い回して減らす。"
visual:
  kind: zones
  question: 処理が6つ同時に来たら、接続はどう回る?
  legend:
    - key: idle
      label: 空き接続
      tone: cyan
      mark: 空
    - key: busy
      label: 使用中
      tone: amber
      mark: 使
    - key: wait
      label: 空き待ち
      tone: pink
      mark: 待
    - key: done
      label: 処理完了
      tone: green
      mark: ○
  zones:
    - id: app
      label: アプリの処理
      note: クエリを実行したい
    - id: pool
      label: コネクションプール
      note: 上限5本(pool_size=5、max_overflow=0)
    - id: db
      label: データベース
      note: 接続の先
  items:
    - id: c1
      label: 接続1
    - id: c2
      label: 接続2
    - id: c3
      label: 接続3
    - id: c4
      label: 接続4
    - id: c5
      label: 接続5
    - id: r6
      label: 処理6
  steps:
    - short: 用意する
      place:
        c1: pool
        c2: pool
        c3: pool
        c4: pool
        c5: pool
      state:
        c1: idle
        c2: idle
        c3: idle
        c4: idle
        c5: idle
      zoneFocus:
        - pool
      verdict: 接続はあらかじめ用意するか、必要になった時点で作ってプールにためる。以後は作り直さず使い回す
    - short: 借りる
      place:
        c1: app
        c2: app
        c3: app
      state:
        c1: busy
        c2: busy
        c3: busy
      highlight:
        - c1
        - c2
        - c3
      verdict: 処理は空いている接続を借りる。空きは5本から2本に減る
    - short: 実行する
      place:
        c4: app
        c5: app
      state:
        c4: busy
        c5: busy
      zoneFocus:
        - db
      verdict: ○ 接続を作り直さないので、借りてすぐクエリを実行できる。5本すべて使用中
    - short: 空き待ち
      place:
        r6: app
      state:
        r6: wait
      highlight:
        - r6
      verdict: △ 5本すべて使用中だと処理6は空くまで待つ。待ちすぎるとタイムアウトになる
    - short: 返す
      place:
        c1: pool
        c2: pool
      state:
        c1: idle
        c2: idle
        r6: done
      highlight:
        - c1
        - c2
        - r6
      verdict: 終わった接続は閉じずにプールへ返す。待っていた処理6も返った接続を借りて実行を終え、空きが2本に戻る
  summary: 接続は作り直さず、プールから借りて返す。同時に使える数は上限で制御され、超えた処理は待つ。
tips:
  - 上限はアプリの台数分を掛けて数え、DB側の最大接続数を超えないか合計で確かめる
  - 返し忘れは例外経路で起きやすいので、with文など自動で返す書き方に統一する
  - 空き待ちが増えたら上限を上げる前に、借りたまま長い処理をしていないか先に調べる
---

## 概要

データベースへの接続は、作るのに時間がかかり、データベース側の負荷にもなる。**コネクションプール**は、接続を作ってためておき、処理が必要なときに借りて、終わったら返す仕組み。接続の作り直しを避け、同時に使う接続の数も制御できる。

## 基礎文法

| 設定 | 意味 |
| --- | --- |
| 最大接続数 | プールが持つ接続の上限 |
| 待機のタイムアウト | 空きを待つ最大の時間 |
| アイドルの寿命 | 使われない接続を閉じるまでの時間 |

## つまずきやすい点

- 最大接続数は、大きければ良いわけではない。データベース側の上限や、複数のアプリが同時に使う数を合わせて決める
- 借りた接続を**返し忘れる**と、プールが空になって、ほかの処理が待たされる。使い終わったら必ず返す(例外のときも)
- サーバーレス環境では、実行のたびに接続が作られやすい。接続の数が増えすぎないよう、プール用の仕組みを使う場合がある

## 実装例(コード)

```python
from sqlalchemy import create_engine, text

engine = create_engine("postgresql://user:pass@localhost/db", pool_size=5, max_overflow=0)

with engine.connect() as conn:          # プールから接続を借りる
    conn.execute(text("SELECT 1"))      # 抜けるとプールへ返される
```
