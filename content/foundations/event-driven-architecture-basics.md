---
name: イベント駆動アーキテクチャの基礎
category: IT知識
subcategory: クラウド
summary: 「起きたこと」をイベントとして発行し、関心のある側が反応する設計。発行側は受け手を知らなくてよい。
operationSteps:
  - label: 出来事をイベントとして発行する
    note: 注文完了など、起きた事実をメッセージにする
  - label: ブローカーがイベントを運ぶ
    note: 仲介役が購読者へ配信し、発行側と切り離す
  - label: 購読者がそれぞれ反応する
    note: 在庫・通知・集計などが独立に処理する
  - label: 失敗と重複に備える
    note: 再配信されても壊れない処理にしておく
visual:
  kind: graph
  question: 注文が完了したら、誰がどう反応する?
  directed: true
  legend:
    - { key: pub, label: 発行, tone: blue, mark: 発 }
    - { key: sub, label: 購読して処理, tone: green, mark: ○ }
    - { key: retry, label: 再配信への備え, tone: amber, mark: 再 }
  nodes:
    - { id: order, label: 注文, x: 10, y: 50 }
    - { id: broker, label: ブローカー, x: 42, y: 50 }
    - { id: stock, label: 在庫, x: 82, y: 15 }
    - { id: mail, label: 通知, x: 82, y: 50 }
    - { id: report, label: 集計, x: 82, y: 85 }
  edges:
    - { from: order, to: broker }
    - { from: broker, to: stock }
    - { from: broker, to: mail }
    - { from: broker, to: report }
  steps:
    - nodes: { order: pub }
      focus: [order]
      verdict: 注文サービスは「注文が完了した」という事実だけを発行する
    - nodes: { broker: pub }
      edges: { "order>broker": pub }
      focus: [broker]
      verdict: ブローカーが仲介するので、発行側は受け手の数や場所を知らなくてよい
    - nodes: { stock: sub, mail: sub, report: sub }
      edges: { "broker>stock": sub, "broker>mail": sub, "broker>report": sub }
      verdict: ○ 在庫・通知・集計がそれぞれ独立に反応する。後から購読者を足せる
    - nodes: { mail: retry }
      focus: [mail]
      verdict: △ 同じイベントが再配信されても、二重にメールを送らない作りにする
  summary: 事実を発行し、関心のある側が反応する。疎結合の代わりに重複対策が要る。
tips:
  - イベントには一意なIDを付け、重複処理を検知できるようにする。
  - イベントの形式変更は購読者全員に影響する。互換性を保って進化させる。
  - 全体の流れが見えにくくなるため、イベントの記録と追跡手段を用意する。
---

## 概要

イベント駆動アーキテクチャは、システム内の出来事を**イベント**(例: 注文完了、在庫更新)として発行し、関心のあるコンポーネントが購読して反応する設計である。発行側は「誰が受け取るか」を知らずに済むため、機能の追加や変更の影響範囲を小さくできる。

「在庫を減らせ」という命令ではなく「注文が完了した」という事実を流す点が特徴で、受け手側が自分の判断で反応する。

## 仕組み

- 発行者(プロデューサー): 出来事をイベントとしてブローカーへ送る
- ブローカー: イベントを受け取り、購読者へ配信する仲介役
- 購読者(コンシューマー): イベントを受けて自分の処理を行う

メッセージキューが「依頼を溜めて順に処理する」ことに重心があるのに対し、イベント駆動は「1つの出来事に複数の関心者が反応する」ことに重心がある。実際には同じ基盤で両方を実現することも多い。

## つまずきやすい点

- よくある誤解: 「疎結合だから簡単」。配信は遅延したり、同じイベントが複数回届いたりしうる。処理を冪等(何度実行しても結果が同じ)にしておく必要がある。
- 順序が保証されるとは限らない。「作成」より先に「更新」が届く場合にどうするかを決めておく。
- 処理の流れが分散するため、障害時に「どこまで進んだか」を追う仕組み(イベントIDでの追跡や記録)がないと調査が難しくなる。
- 即時の応答が要る処理(残高確認など)まで非同期にすると、整合性の扱いが複雑になる。同期でよい部分は同期に残す。

## 実装例(コード)

```python
# 発行側: 事実だけを送る(概念図)
event = {"id": "evt-001", "type": "order.completed", "order_id": 42}
broker.publish("orders", event)

# 購読側: 同じイベントを二度処理しない
seen = set()  # 例示用の簡易版。実運用では永続化が要る
def on_event(event):
    if event["id"] in seen:
        return
    send_confirmation_mail(event["order_id"])
    seen.add(event["id"])  # 成功後に記録する。失敗すれば再配信でやり直せる
```

## まとめ

イベント駆動は、発行側と受け手を切り離して拡張しやすくする設計である。代償として、重複・順序・追跡への備えを最初から設計に含める必要がある。
