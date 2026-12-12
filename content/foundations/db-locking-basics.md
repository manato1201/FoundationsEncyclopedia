---
name: "データベースのロック(楽観的・悲観的)の基礎"
category: IT知識
subcategory: "データベース"
summary: "同じデータを同時に更新して壊れないように、順番を守らせる。事前に止めるか、あとで確認するか。"
claim: "悲観的ロックは先に押さえ、楽観的ロックはあとで衝突を確認する。"
operationSteps:
  - label: "同時更新の問題を確認する"
    note: "2人が同じデータを読み、それぞれ書き換えると、片方の更新が消える(更新の消失)"
  - label: "悲観的ロック: 読むときに押さえる"
    note: "読む時点でロックをかけ、ほかの人の更新を待たせる"
  - label: "楽観的ロック: 版を持たせる"
    note: "データにバージョン番号を持たせ、読んだ時点の値を覚えておく"
  - label: "更新時にバージョンを確認する"
    note: "更新するとき、バージョンが読んだときと同じかを確かめる"
  - label: "衝突したらやり直す"
    note: "バージョンが変わっていたら、更新を拒否して、読み直してからやり直す"
quiz:
  - question: "楽観的ロックで、衝突を見つける方法はどれか"
    choices:
      - "更新時に、バージョンが読んだときと同じかを確認する"
      - "読む前に、必ずロックする"
      - "更新を禁止する"
    answer: 0
    explanation: "バージョンが変わっていれば、他の人が先に更新したと分かる。"
visual:
  kind: sequence
  question: 2人が同じ残高1000を同時に書き換えたら、どうなる?
  legend:
    - key: read
      label: 読む
      tone: blue
      mark: 読
    - key: lost
      label: 更新の消失
      tone: pink
      mark: ×
    - key: lock
      label: 悲観的ロック
      tone: amber
      mark: 錠
    - key: ver
      label: バージョン確認
      tone: cyan
      mark: 版
    - key: retry
      label: 読み直して再試行
      tone: green
      mark: ○
  actors:
    - id: a
      label: 処理A
      note: 100円引く
    - id: b
      label: 処理B
      note: 200円引く
    - id: db
      label: 口座の行
      note: 残高1000
  messages:
    - id: ra
      from: a
      to: db
      label: 残高1000を読む
      key: read
    - id: rb
      from: b
      to: db
      label: 残高1000を読む
      key: read
    - id: wa
      from: a
      to: db
      label: 900と書く
      key: lost
    - id: wb
      from: b
      to: db
      label: 800と書く
      note: Aの更新が消える
      key: lost
    - id: lk
      from: a
      to: db
      label: FOR UPDATEで押さえる
      note: 同じ行を更新・FOR UPDATEで読むBは待たされる
      key: lock
    - id: vr
      from: b
      to: db
      label: version=3を覚える
      key: ver
    - id: vc
      from: b
      to: db
      label: version=3のときだけ更新
      note: 既に4なら0行更新
      key: ver
    - id: rt
      from: b
      to: db
      label: 読み直してやり直す
      key: retry
  steps:
    - short: 同時更新
      send:
        - ra
        - rb
        - wa
        - wb
      state:
        db: lost
      verdict: × 両方が1000を読んで書くと、最後の800だけが残りAの100円引きが消える
    - short: 悲観的
      send:
        - lk
      state:
        db: lock
      verdict: 読む時点で押さえれば、同じ行を更新しようとするBは待つ。衝突が多い・失敗が許されない場面向き
    - short: 楽観的
      send:
        - vr
      state:
        db: ver
      verdict: 押さえずにversion=3を覚えておく。待たせない代わりに確認は後回し
    - short: 版を確認
      send:
        - vc
      verdict: 更新時にversionが3のままか確かめる。4に変わっていれば他の人が先に更新した
    - short: やり直す
      send:
        - rt
      state:
        db: retry
      verdict: ○ 衝突したら拒否して読み直す。やり直しの処理まで用意して初めて完成する
  summary: 悲観的ロックは先に押さえて待たせ、楽観的ロックはバージョンで後から衝突を見つけてやり直す。
tips:
  - 複数の行をロックするときは取る順序を全処理でそろえ、デッドロックを避ける
  - 楽観的ロックの更新結果が0行だった場合の扱いを決め、無言で成功扱いにしない
  - 衝突の頻度を測ってから方式を選ぶ。多いのに楽観的にすると再試行だらけになる
---

## 概要

複数の処理が同じデータを同時に更新すると、片方の更新が失われることがある。これを防ぐ方法が、**悲観的ロック**と**楽観的ロック**。前者は「衝突が起きるものとして」先にロックをかけ、後者は「あまり起きないものとして」、更新時に衝突を確認する。

## 基礎文法

| 方式 | 考え方 | 向く場面 |
| --- | --- | --- |
| 悲観的ロック | 先にロックして、ほかを待たせる | 衝突が多い・失敗が許されない |
| 楽観的ロック | 更新時に衝突を確認する | 衝突が少ない・待たせたくない |

## つまずきやすい点

- 悲観的ロックは、長く保持すると、ほかの処理が待たされる。ロックの時間を短くする
- 複数のロックを違う順序で取ると、デッドロックになる場合がある
- 楽観的ロックは、衝突したときに、やり直す処理を用意する必要がある

## 実装例(コード)

```sql
-- 悲観的ロック: 読むときに行をロックする
SELECT * FROM accounts WHERE id = 1 FOR UPDATE;

-- 楽観的ロック: バージョンが同じときだけ更新する
UPDATE accounts SET balance = 900, version = version + 1
WHERE id = 1 AND version = 3;
```
