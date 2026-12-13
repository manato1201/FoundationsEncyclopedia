---
name: "CASE式の基礎"
category: プログラミング言語
subcategory: SQL
summary: "条件で値を切り替える式。SELECTの列だけでなく、集計や並び替えの中でも使える。"
operationSteps:
  - label: "分けたい区分を決める"
    note: "価格で 高・中・低・未定 に分ける"
  - label: "WHENを上から並べる"
    note: "最初に真になった WHEN の値が採用される"
  - label: "NULLの分岐を書く"
    note: "比較が不明になるNULLをIS NULLで拾う"
  - label: "ELSEで残りを受ける"
    note: "どれにも合わない行は ELSE の値になる"
  - label: "結果の列を確認する"
    note: "5行それぞれの区分を確かめる"
visual:
  kind: grid
  question: CASEは5行を、どの区分に分ける?
  legend:
  - key: mid
    label: 中
    tone: blue
    mark: 中
  - key: low
    label: 低
    tone: amber
    mark: 低
  - key: unknown
    label: 未定
    tone: violet
    mark: '?'
  rows:
  - red pen
  - blue pen
  - notebook
  - apple
  - milk
  cols:
  - price
  - 判定
  - rank
  rowLabel: 行
  colLabel: 列
  initial:
  - - '100'
    - ''
    - ''
  - - '150'
    - ''
    - ''
  - - '300'
    - ''
    - ''
  - - '200'
    - ''
    - ''
  - - 'NULL'
    - ''
    - ''
  steps:
  - short: 区分を決める
    focus:
    - 0,0
    - 1,0
    - 2,0
    - 3,0
    - 4,0
    verdict: 価格で高・中・低・未定の4区分に分ける
  - short: WHENを並べる
    cells:
      2,1: mid
      2,2: mid
      3,1: mid
      3,2: mid
    values:
      2,1: '>=200 ✓'
      2,2: 中
      3,1: '>=200 ✓'
      3,2: 中
    focus:
    - 2,2
    - 3,2
    verdict: WHENは上から判定。notebook 300とapple 200は中になる
  - short: NULLの分岐
    cells:
      4,1: unknown
      4,2: unknown
    values:
      4,1: IS NULL ✓
      4,2: 未定
    focus:
    - 4,2
    verdict: milkは価格比較が不明になるため、IS NULLの分岐で未定にする
  - short: ELSEで受ける
    cells:
      0,1: low
      0,2: low
      1,1: low
      1,2: low
    values:
      0,1: ELSE
      0,2: 低
      1,1: ELSE
      1,2: 低
    focus:
    - 0,2
    - 1,2
    verdict: 100と150はどのWHENにも合わず、ELSEの低になる
  - short: 結果を確認
    focus:
    - 0,2
    - 1,2
    - 2,2
    - 3,2
    - 4,2
    callout:
      value: 中2・低2・未定1
      label: 5行の内訳(高は0行)
    verdict: ○ ELSEを省くと合わない行はNULLになる
  summary: CASEは上から判定して最初に真になった値を返す。ELSEを省くと合わない行はNULLになる。
tips:
  - "条件付き集計はSUM(CASE WHEN 条件 THEN 1 ELSE 0 END)で書ける。区分ごとの件数を1行に並べられる"
  - "WHENの順序が結果を決める。広い条件を先に書くと狭い条件に到達しない"
  - "CASEの各分岐の型はそろえる。文字列と数値を混ぜると製品により変換やエラーになる"
---

## 概要

`CASE`は、条件によって返す値を切り替える式。文ではなく式なので、`SELECT`の列、`WHERE`、`ORDER BY`、集計関数の引数など、式が書ける多くの場所に置ける。

## 基礎文法

```sql
CASE
  WHEN price >= 1000 THEN '高'
  WHEN price >= 200  THEN '中'
  WHEN price IS NULL THEN '未定'
  ELSE '低'
END
```

- `WHEN`は上から順に判定し、最初に真になった`THEN`の値が結果になる
- どれにも合わなければ`ELSE`の値。`ELSE`を省くとNULLになる
- 1つの列と比べるだけなら`CASE status WHEN 'active' THEN ...`という短い形もある。この形ではNULLとの比較ができないため、NULL判定が要る場合は上の形を使う

## つまずきやすい点

- 順序を間違えると到達しない分岐ができる。`WHEN price >= 200`を先に書くと、`>= 1000`の行もそこで決まってしまう
- NULLの行は価格比較が不明になり、どの`WHEN`にも合わない。未定として分けたいなら`WHEN price IS NULL`を明示する
- 分岐ごとに型が違うと、製品によって暗黙変換されたりエラーになったりする。返す型はそろえる

## 実装例(コード)

```sql
CREATE TABLE items (id INTEGER, name TEXT, price INTEGER);
INSERT INTO items VALUES
  (1, 'red pen', 100), (2, 'blue pen', 150), (3, 'notebook', 300),
  (4, 'apple', 200), (5, 'milk', NULL);

SELECT name,
  CASE
    WHEN price >= 1000 THEN '高'
    WHEN price >= 200  THEN '中'
    WHEN price IS NULL THEN '未定'
    ELSE '低'
  END AS rank
FROM items ORDER BY id;
-- red pen|低, blue pen|低, notebook|中, apple|中, milk|未定

-- 条件付き集計: 200以上の件数
SELECT SUM(CASE WHEN price >= 200 THEN 1 ELSE 0 END) FROM items;  -- 2
```
