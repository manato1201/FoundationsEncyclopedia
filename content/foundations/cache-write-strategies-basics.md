---
name: キャッシュ書き込み戦略の基礎
category: IT知識
subcategory: データベース
summary: 書き込み時にキャッシュとDBをどう更新するかで、ライトスルー、ライトバック、ライトアラウンドを使い分ける。
operationSteps:
  - label: ライトスルーで両方書く
    note: キャッシュとDBの両方を更新してから完了を返す。古い値が残りにくい
  - label: ライトバックで先に返す
    note: キャッシュだけ書いて完了を返し、DBへは後からまとめて反映する
  - label: 遅延反映の危うさを見る
    note: 反映前にキャッシュが落ちると、返したはずの書き込みが消えうる
  - label: ライトアラウンドで迂回する
    note: DBへ直接書き、キャッシュは無効化する。次に読まれたら入れ直す
  - label: 用途で選ぶ
    note: 一貫性、速度、再読み込みの頻度で戦略を決める
visual:
  kind: graph
  directed: true
  question: 書き込みは、キャッシュとDBのどちらを先に通る?
  legend:
    - { key: sync, label: 同期して書く, tone: blue, mark: 同 }
    - { key: delayed, label: 後から反映, tone: amber, mark: 後 }
    - { key: bypass, label: 迂回・無効化, tone: violet, mark: 迂 }
    - { key: stale, label: 古いまま, tone: pink, mark: 古 }
  nodes:
    - { id: app, label: アプリ, x: 14, y: 18 }
    - { id: cache, label: キャッシュ, x: 50, y: 82 }
    - { id: db, label: DB, x: 86, y: 18 }
  edges:
    - { id: e1, from: app, to: cache, label: 書く }
    - { id: e2, from: cache, to: db, label: 反映 }
    - { id: e3, from: app, to: db, label: 直接書く }
  steps:
    - short: ライトスルー
      nodes: { cache: sync, db: sync }
      edges: { e1: sync, e2: sync }
      notes: { cache: "120", db: "120" }
      focus: [cache, db]
      verdict: ライトスルー。両方書いてから返すので、キャッシュとDBがずれにくい
    - short: ライトバック
      nodes: { cache: delayed, db: stale }
      edges: { e1: delayed, e2: stale }
      notes: { cache: "130", db: "120のまま" }
      focus: [cache]
      verdict: ライトバック。キャッシュだけで完了を返す。速いがDBは価格120のまま
    - short: 遅延反映
      nodes: { db: delayed }
      edges: { e2: delayed }
      notes: { db: "130" }
      focus: [cache, db]
      verdict: △ 後からDBへ反映する。反映前に障害が起きると、確定したはずの書き込みを失う
    - short: ライトアラウンド
      nodes: { cache: bypass, db: bypass }
      edges: { e1: bypass, e2: bypass, e3: bypass }
      notes: { cache: 無効化, db: "140" }
      focus: [db, cache]
      verdict: ライトアラウンド。DBへ直接書き、キャッシュの古い値を消す。次回読みで入れ直す
    - short: 用途で選ぶ
      notes: { cache: 次回読込 }
      focus: [app, cache, db]
      verdict: ○ ずれを許せないならスルー、速度優先ならバック、読み直しが稀ならアラウンド
  summary: 書き込みの通し方で、一貫性と速度と障害時の安全性が変わる。
tips:
  - ライトバックは速さと引き換えに喪失の窓を持つ。失ってよいデータか先に決める
  - 無効化を忘れると古い値が残り続ける。TTLと組み合わせて上限を設けるとよい
  - 読み側のCache-Asideと書き側の戦略は対で設計し、ずれの許容範囲を決める
---

## 概要

キャッシュは読みを速くする仕組みだが、書き込みのときにキャッシュとDBのどちらをどう更新するかで、古い値が残るかどうかと速度が変わる。代表的な3戦略がライトスルー、ライトバック、ライトアラウンド。

## 仕組み

- ライトスルー: キャッシュとDBの両方を書いてから完了を返す。ずれにくいが書き込みは遅くなる
- ライトバック: キャッシュだけ書いて返し、DBへは後から反映する。速いが、反映前の障害で書き込みを失いうる
- ライトアラウンド: DBへ直接書き、キャッシュは無効化する。読み直されるまでキャッシュに入らない

```python
db = {"price": 100}
cache = {}

def write_through(value):  # ライトスルーの単純化
    cache["price"] = value
    db["price"] = value

write_through(120)
print(cache, db)  # {'price': 120} {'price': 120}
```

## つまずきやすい点

- 「キャッシュに入れたから保存できた」とは限らない。ライトバックでは永続化はまだ先
- 無効化方式では、消し忘れや競合で古い値が復活することがある。TTLで寿命の上限を付けるのが定石
- 戦略はデータごとに変えてよい。失って困る値と、多少古くてよい値を分けて考える

## まとめ

書き込み戦略は「ずれ・速度・喪失リスク」の交換条件。データの性質ごとに選び、許容できる古さと喪失を先に決めることが大切。
