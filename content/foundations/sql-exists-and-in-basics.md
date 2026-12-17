---
name: EXISTSとINの基礎
category: プログラミング言語
subcategory: SQL
summary: 候補の一覧に含まれるかはIN、対応する行が存在するかはEXISTS。NOT INはNULLで結果が消える罠がある。
operationSteps:
  - label: INで候補と照合する
    note: 値の一覧やサブクエリの結果に含まれるかを見る
  - label: EXISTSで存在を確かめる
    note: 外側の行に対応する行が1件でもあれば真
  - label: 外側の列を参照する
    note: 相関サブクエリで、行ごとに条件が変わる
  - label: NOT INの罠を知る
    note: 一覧にNULLがあると結果が空になる
  - label: NOT EXISTSで置き換える
    note: 対応行が無いことをNULLに影響されず判定する
visual:
  kind: grid
  question: 注文のある顧客だけ残すとき、EXISTSは行ごとに何を確かめる?
  legend:
    - { key: hit, label: "真・残る", tone: green, mark: "有" }
    - { key: miss, label: "偽・落ちる", tone: amber, mark: "無" }
  rows: ["顧客A", "顧客B", "顧客D"]
  cols: ["ordersに対応行", "外側の行"]
  rowLabel: customers
  colLabel: 行ごとの判定
  initial:
    - ["?", "候補"]
    - ["?", "候補"]
    - ["?", "候補"]
  steps:
    - short: INで照合
      focus: ["0,0", "1,0", "2,0"]
      verdict: "INなら name IN (SELECT customer FROM orders) で一覧と照合する"
    - short: EXISTSで確認
      cells: { "0,0": hit, "0,1": hit }
      values: { "0,0": "ある", "0,1": "残る" }
      focus: ["0,0", "0,1"]
      verdict: Aに対応する注文が見つかり、EXISTSは真でAが残る
    - short: 行ごとに参照
      cells: { "1,0": hit, "1,1": hit }
      values: { "1,0": "ある", "1,1": "残る" }
      focus: ["1,0", "1,1"]
      verdict: 外側のnameを参照するので、Bの行では条件がcustomer = 'B'に変わる
    - short: NOT INの罠
      cells: { "2,0": miss, "2,1": miss }
      values: { "2,0": "ない", "2,1": "落ちる" }
      focus: ["2,0", "2,1"]
      verdict: Dには注文が無い。ただしNOT INは一覧にNULLがあると誰も残らない
    - short: NOT EXISTS
      cells: { "0,1": miss, "1,1": miss, "2,1": hit }
      values: { "0,1": "落ちる", "1,1": "落ちる", "2,1": "残る" }
      focus: ["2,0", "2,1"]
      verdict: "○ NOT EXISTSならNULLに影響されず、注文の無いDだけが残る"
  summary: 一覧との照合はIN、対応行の有無はEXISTS。否定はNOT EXISTSが安全。
tips:
  - EXISTSのSELECTには1と書くのが慣習で、列の中身は使われない。
  - INの一覧が固定の少数なら、サブクエリでなく値の列挙で十分なことが多い。
  - 否定条件を書くときは、対象列にNULLが入りうるかを先に確かめる。
---

## 概要

`IN`は「値が候補の一覧に含まれるか」、`EXISTS`は「条件に合う行が存在するか」を判定する。どちらもサブクエリと組み合わせられるが、否定形の`NOT IN`にはNULLがらみの罠がある。

## 基礎文法

```sql
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT);
INSERT INTO customers VALUES (1, 'A'), (2, 'B'), (3, 'D');
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer TEXT, amount INTEGER);
INSERT INTO orders VALUES (1, 'A', 300), (2, 'B', 100);

-- IN: 注文した顧客名の一覧に含まれるか
SELECT name FROM customers
WHERE name IN (SELECT customer FROM orders);
-- A / B

-- EXISTS: その顧客の注文が1件でもあるか
SELECT name FROM customers
WHERE EXISTS (SELECT 1 FROM orders WHERE orders.customer = customers.name);
-- A / B
```

- `EXISTS`のサブクエリは外側の列(`customers.name`)を参照でき、行ごとに条件が変わる(相関サブクエリ)
- `EXISTS`は1件見つかれば真になるため、列の中身は関係ない。`SELECT 1`と書くのが慣習

## つまずきやすい点

- `NOT IN`の候補一覧にNULLが1つでもあると、比較が不定になり結果が空になる。「注文の無い顧客」が誰も返らない、という形で現れる
- 同じ判定を`NOT EXISTS`で書くと、NULLの影響を受けず正しく返る
- `IN`のサブクエリは通常1列を返す(複数列の行値比較に対応する製品もある)。複数列の照合は`EXISTS`側で条件を書くと製品差を避けやすい

## 実装例(コード)

```sql
INSERT INTO orders VALUES (3, NULL, 10); -- 顧客不明の注文

SELECT name FROM customers
WHERE name NOT IN (SELECT customer FROM orders);
-- (0行。NULLがあるためDも返らない)

SELECT name FROM customers
WHERE NOT EXISTS (SELECT 1 FROM orders WHERE orders.customer = customers.name);
-- D
```

## まとめ

肯定形では`IN`でも`EXISTS`でも書けることが多い。否定形ではNULLの罠を避けるため`NOT EXISTS`を既定にする。
