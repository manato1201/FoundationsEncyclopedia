---
name: "トランザクション分離レベルの基礎"
category: IT知識
subcategory: データベース
summary: "同時に走るトランザクションが、互いの途中経過をどこまで見てよいかを決める4段階の設定。"
operationSteps:
  - label: "未確定の変更を書く"
    note: "T1が在庫を10から9に変え、まだ確定していない"
  - label: "別のトランザクションが読む"
    note: "T2が在庫を読む。9が見えるかどうかが分離レベルで変わる"
  - label: "T1が取り消す"
    note: "ROLLBACKで在庫は10に戻る"
  - label: "読んだ値の扱いを見る"
    note: "9を読んでいたら、存在しなかった値を読んだことになる"
  - label: "レベルを選ぶ"
    note: "防ぎたい異常と、待ちや再試行のコストで選ぶ"
visual:
  kind: sequence
  question: "確定前の9を、別のトランザクションは読める?"
  legend:
    - { key: write, label: "未確定の書き込み", tone: amber, mark: "書" }
    - { key: read, label: "読み取り", tone: blue, mark: "読" }
    - { key: danger, label: "存在しない値", tone: pink, mark: "×" }
  actors:
    - { id: t1, label: "T1", note: "在庫を減らす" }
    - { id: db, label: "データベース", note: "在庫は10" }
    - { id: t2, label: "T2", note: "在庫を確認する" }
  messages:
    - { id: w, from: t1, to: db, label: "在庫を9に更新", note: "まだCOMMIT前", key: write }
    - { id: r, from: t2, to: db, label: "在庫を読む", key: read }
    - { id: dirty, from: db, to: t2, label: "在庫9を返す", note: "READ UNCOMMITTEDの場合", key: danger }
    - { id: rb, from: t1, to: db, label: "ROLLBACK", note: "在庫は10に戻る" }
    - { id: again, from: t2, to: db, label: "もう一度読む", key: read }
    - { id: ten, from: db, to: t2, label: "在庫10を返す", key: read }
  steps:
    - short: 未確定の変更
      send: [w]
      verdict: "T1が在庫を10から9に変えたが、まだ確定していない"
    - short: T2が読む
      send: [r, dirty]
      verdict: "READ UNCOMMITTEDでは、確定前の9がT2に見える(ダーティリード)"
    - short: T1が取り消す
      send: [rb]
      verdict: "T1がROLLBACKすると在庫は10に戻る"
    - short: 読んだ値を見る
      send: [again, ten]
      verdict: "× T2が読んだ9は、確定したことのない値だった"
    - short: レベルを選ぶ
      verdict: "○ READ COMMITTED以上では確定前の値は見えない。強いほど待ちや再試行が増える"
  summary:
    columns: ["ダーティリード", "再読で値が変わる", "行が増減して見える"]
    rows:
      - { label: "READ UNCOMMITTED", cells: ["起きる", "起きる", "起きる"] }
      - { label: "READ COMMITTED", cells: ["○ 防ぐ", "起きる", "起きる"] }
      - { label: "REPEATABLE READ", cells: ["○ 防ぐ", "○ 防ぐ", "起きる"] }
      - { label: "SERIALIZABLE", cells: ["○ 防ぐ", "○ 防ぐ", "○ 防ぐ"] }
    note: "SQL標準の表。実際の製品では実装により振る舞いが異なる場合がある"
tips:
  - "既定の分離レベルは製品ごとに違う。移行時は既定値と異常の防ぎ方を両方確かめる"
  - "SERIALIZABLEでは直列化失敗で再試行が必要になることがある。再試行を前提に処理を書く"
  - "分離レベルを上げる前に、トランザクションを短くして競合の窓を狭める方が効くことが多い"
---

## 概要

複数のトランザクションが同時に走るとき、互いの途中経過をどこまで見せてよいかを決めるのが分離レベル。弱いほど並行に進めやすいが、変な読み方(異常)が起きる。強いほど安全だが、待ちや失敗・再試行が増える。

## 仕組み

代表的な異常は3つある。

- ダーティリード: 確定前の変更を読む。書き手が取り消すと、存在しなかった値を読んだことになる
- 反復不能読み取り: 同じ行を2回読むと値が変わっている(間に別のトランザクションが確定した)
- ファントムリード: 同じ条件で2回読むと、行数が増減している

SQL標準では、4つのレベルで防げる異常が段階的に増える(図の表)。ただし実際の製品では、同じ名前でも実装の振る舞いが標準と異なる場合がある。例えばスナップショット方式の製品では、REPEATABLE READでもファントムが起きないことがある。名前だけで判断せず、使う製品の仕様で確かめる。

## つまずきやすい点

- 既定のレベルは製品ごとに違う。同じアプリでも移行先で読み方の前提が崩れることがある
- 強いレベルでは、競合したトランザクションがエラーで失敗し、再試行が必要になることがある。再試行できない処理のままレベルだけ上げない
- 分離レベルは「読み方の約束」であって、アプリの競合そのものを消すものではない。在庫の二重引き当てなどは、制約や更新条件の工夫と組み合わせる

## 操作例

```sql
-- 分離レベルの指定方法と書く位置は製品ごとに違う。以下は一例
SET TRANSACTION ISOLATION LEVEL REPEATABLE READ;
BEGIN;
SELECT stock FROM items WHERE id = 1;
-- 同じトランザクション内では、再読しても同じ値が見える前提で処理する
COMMIT;
```

上の文法がそのまま使えるかは製品による。使う製品のマニュアルで、指定方法と既定値、防げる異常を確認してから使う。
