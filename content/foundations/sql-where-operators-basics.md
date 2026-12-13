---
name: "WHEREの演算子(LIKE・IN・BETWEEN)の基礎"
category: プログラミング言語
subcategory: SQL
summary: "部分一致のLIKE、候補一覧のIN、範囲のBETWEEN、NULL判定のIS NULL。ANDとORの優先順位にも注意する。"
operationSteps:
  - label: "LIKEで部分一致を探す"
    note: "name LIKE '%pen' は末尾が pen の行"
  - label: "INで候補から選ぶ"
    note: "category IN ('食品') の行"
  - label: "BETWEENで範囲を取る"
    note: "price が100以上200以下。両端を含む"
  - label: "IS NULLで値なしを探す"
    note: "= NULL では見つからない"
  - label: "ANDとORはかっこで明示する"
    note: "AND が先に結びつくため、意図をかっこで固定する"
visual:
  kind: grid
  question: "LIKE・IN・BETWEEN・IS NULLは、どの行を選ぶ?"
  legend:
    - { key: hit, label: "条件に合う行", tone: green, mark: "○" }
    - { key: miss, label: "合わない行", tone: gray, mark: "×" }
  rows: ["id=1", "id=2", "id=3", "id=4", "id=5"]
  cols: ["name", "price", "category"]
  rowLabel: items
  colLabel: 列
  steps:
    - short: LIKE
      values:
        "0,0": "red pen"
        "0,1": "100"
        "0,2": "文具"
        "1,0": "blue pen"
        "1,1": "150"
        "1,2": "文具"
        "2,0": "notebook"
        "2,1": "300"
        "2,2": "文具"
        "3,0": "apple"
        "3,1": "200"
        "3,2": "食品"
        "4,0": "milk"
        "4,1": "NULL"
        "4,2": "食品"
      cells: { "0,0": hit, "1,0": hit }
      callout: { value: "2行", label: "LIKE '%pen'" }
      verdict: "% は任意の文字列。'%pen' に合うのは red pen と blue pen の2行"
    - short: IN
      cells: { "0,0": miss, "1,0": miss, "3,2": hit, "4,2": hit }
      callout: { value: "2行", label: "IN ('食品')" }
      verdict: "category IN ('食品') は apple と milk の2行"
    - short: BETWEEN
      cells: { "3,2": miss, "4,2": miss, "0,1": hit, "1,1": hit, "3,1": hit }
      callout: { value: "3行", label: "100〜200" }
      verdict: "BETWEEN 100 AND 200 は両端を含む。100、150、200 の3行"
    - short: IS NULL
      cells: { "0,1": miss, "1,1": miss, "3,1": miss, "4,1": hit }
      verdict: "price IS NULL は milk の1行。price = NULL では0行になる"
    - short: かっこで明示
      cells: { "4,1": miss, "0,0": hit, "1,0": hit }
      callout: { value: "2行", label: "かっこ付き" }
      verdict: "○ (食品 OR 文具) AND price<200 は2行。かっこなしだと食品が無条件に残り4行"
  summary: "LIKEは部分一致、INは候補、BETWEENは両端を含む範囲、NULLはIS NULL。ANDとORはかっこで固定する。"
tips:
  - "LIKEの先頭ワイルドカード('%pen')は通常の索引を使いにくい。件数が多い表では実行計画を見る"
  - "INの候補が空になる場合は文法エラーになる製品が多い。アプリ側で空一覧を先に弾く"
  - "日付のBETWEENは終端の時刻で取りこぼしやすい。>= 開始 AND < 翌日 の形が安全なことが多い"
---

## 概要

`WHERE`の条件は、等号と比較だけではない。文字列の部分一致、一覧の中のどれか、範囲、値なしの判定には専用の書き方がある。どれも「行ごとに真か偽かを判定する」という点は同じ。

## 基礎文法

```sql
SELECT id FROM items WHERE name LIKE '%pen';              -- 1, 2
SELECT id FROM items WHERE category IN ('食品');           -- 4, 5
SELECT id FROM items WHERE price BETWEEN 100 AND 200;      -- 1, 2, 4
SELECT id FROM items WHERE price IS NULL;                  -- 5
```

- `LIKE`: `%`は任意の長さの文字列、`_`は任意の1文字。`'___ pen'`は red pen だけに合う
- `IN (a, b, ...)`: どれかと等しければ真。NULLが混ざる場合は`OR`展開と同様に不明になりうる
- `BETWEEN 下限 AND 上限`: 両端を含む。`price >= 100 AND price <= 200`と同じ
- `IS NULL` / `IS NOT NULL`: NULLの判定専用。`= NULL`は常に真にならない
- `AND`は`OR`より先に結びつく。混ぜるときはかっこで意図を固定する

## つまずきやすい点

- かっこの有無で結果が変わる。`category='食品' OR category='文具' AND price<200`は4行、`(category='食品' OR category='文具') AND price<200`は2行になる
- `LIKE`の大文字・小文字の区別は製品と照合順序で違う。同じクエリでも環境で結果が変わりうる
- `NOT IN`の一覧にNULLが混ざると結果が空になることがある([NULLと3値論理](/foundations/sql-null-three-valued-logic-basics))

## 実装例(コード)

```sql
CREATE TABLE items (id INTEGER, name TEXT, price INTEGER, category TEXT);
INSERT INTO items VALUES
  (1, 'red pen', 100, '文具'), (2, 'blue pen', 150, '文具'),
  (3, 'notebook', 300, '文具'), (4, 'apple', 200, '食品'),
  (5, 'milk', NULL, '食品');

SELECT id FROM items WHERE name LIKE '%pen' ORDER BY id;   -- 1, 2
SELECT id FROM items WHERE price BETWEEN 100 AND 200 ORDER BY id;  -- 1, 2, 4
SELECT id FROM items
WHERE (category = '食品' OR category = '文具') AND price < 200
ORDER BY id;                                               -- 1, 2
```
