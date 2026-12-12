---
name: "メッセージキューの基礎"
category: IT知識
subcategory: "クラウド"
summary: "処理の依頼をいったん溜めて、受け取る側が自分の速さで順に処理する、非同期のつなぎ役。"
claim: "メッセージキューは、依頼をいったん溜めて、受け取る側が順に処理する。"
operationSteps:
  - label: "送る側(プロデューサー)が依頼を出す"
    note: "処理してほしい内容を、メッセージとして、キューへ入れる"
  - label: "キューが依頼を溜める"
    note: "メッセージは、処理されるまで、キューに保管される"
  - label: "受け取る側(コンシューマー)が取り出す"
    note: "手が空いたコンシューマーが、メッセージを取り出して処理する"
  - label: "処理の完了を伝える"
    note: "成功したら、完了を伝えて、キューから消す"
  - label: "失敗したら再試行する"
    note: "失敗が続くメッセージは、別の場所(デッドレターキュー)へ移して、調べる"
quiz:
  - question: "メッセージが複数回届く場合に備えて、処理に求められる性質はどれか"
    choices:
      - "何度実行しても結果が同じになる(冪等)"
      - "1回しか実行できない"
      - "必ず失敗する"
    answer: 0
    explanation: "再配信されても、二重に処理されて困らないようにする。"
visual:
  items:
    - id: m1
      label: メール送信 A
    - id: m2
      label: メール送信 B
    - id: m3
      label: メール送信 C
    - id: m4
      label: 宛先が不正 D
  kind: zones
  legend:
    - key: wait
      label: 処理待ち
      mark: 待
      tone: amber
    - key: doing
      label: 処理中
      mark: 中
      tone: blue
    - key: done
      label: 完了
      mark: ○
      tone: green
    - key: fail
      label: 失敗が続く
      mark: ×
      tone: pink
  question: 急に依頼が増えたとき、メッセージはどうなる?
  steps:
    - place:
        m1: producer
        m2: producer
        m3: producer
        m4: producer
      short: 依頼を出す
      state:
        m1: wait
        m2: wait
        m3: wait
        m4: wait
      verdict: 送る側は依頼を出したら、処理の完了を待たずに次へ進める
    - callout:
        label: キューの長さ
        value: 4件
      place:
        m1: queue
        m2: queue
        m3: queue
        m4: queue
      short: 溜める
      verdict: 依頼はキューに保管される。急に増えても、ここで受け止める
      zoneFocus:
        - queue
    - highlight:
        - m1
      place:
        m1: consumer
      short: 取り出す
      state:
        m1: doing
      verdict: 手が空いたコンシューマーが、自分の速さで1件取り出す
    - highlight:
        - m2
      place:
        m1: null
        m2: consumer
      short: 完了
      state:
        m2: doing
      verdict: ○ 成功したら完了を伝えてキューから消し、次の1件へ進む
    - highlight:
        - m4
      place:
        m2: null
        m3: null
        m4: dlq
      short: 再試行
      state:
        m3: done
        m4: fail
      verdict: × B・Cを順に終えた後、Dは再試行しても失敗が続くためデッドレターキューへ移して調べる
      zoneFocus:
        - dlq
  summary: 送る側と受け取る側の速さの差をキューが吸収する。同じメッセージが複数回届く前提で、処理は冪等にし、キューの長さを監視する。
  zones:
    - id: producer
      label: プロデューサー
      note: 送る側
    - id: queue
      label: キュー
      note: 依頼を溜める
    - id: consumer
      label: コンシューマー
      note: 受け取る側
    - id: dlq
      label: デッドレターキュー
      note: 失敗の置き場
tips:
  - 同じ依頼が2回届いても二重送信にならないよう、処理済みの印を付ける形にするとよい
  - キューの長さに通知を付け、溜まる一方になっていないか早めに気づけるようにする
  - 順序が大切な処理では、使うキューの順序保証の仕様を先に確かめる
---

## 概要

**メッセージキュー**は、送る側と受け取る側の間に置く、メッセージの待ち行列。送る側は、処理の完了を待たずに次へ進める。受け取る側は、自分の処理能力に合わせて取り出せるので、急にアクセスが増えても、全体が止まりにくい。

## 基礎文法

| 用語 | 意味 |
| --- | --- |
| プロデューサー | メッセージを送る側 |
| コンシューマー | メッセージを受け取って処理する側 |
| デッドレターキュー | 何度失敗しても処理できないメッセージの置き場 |

## つまずきやすい点

- 同じメッセージが、複数回届く場合がある(少なくとも1回の配信)。処理は、何度実行しても結果が同じになる(冪等な)ようにする
- 順序が保証されない種類のキューがある。順序が大切な処理では、仕様を確認する
- 溜まる一方になっていないかを、キューの長さで監視する

## 実装例(コード)

```python
# 擬似コード
queue.send({"task": "send_mail", "to": "user@example.com"})  # 送る側

message = queue.receive()   # 受け取る側
send_mail(message["to"])
queue.delete(message)       # 完了したら消す
```
