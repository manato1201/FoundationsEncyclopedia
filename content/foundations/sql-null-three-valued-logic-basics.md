---
name: "NULLと3値論理の基礎"
category: プログラミング言語
subcategory: SQL
summary: "NULLは0でも空文字でもなく「値が分からない」。比較は真・偽・不明の3値になり、WHEREは真の行だけ残す。"
operationSteps:
  - label: "NULLと比較してみる"
    note: "price = NULL は真にならず、0行しか返らない"
  - label: "IS NULLで判定する"
    note: "値なしの行は IS NULL でだけ拾える"
  - label: "否定でも残らない行を見る"
    note: "price <> 100 でも NULL の行は残らない"
  - label: "集計での扱いを見る"
    note: "COUNT(*) は5、COUNT(price) は4"
  - label: "COALESCEで置き換える"
    note: "表示や計算の前に NULL を既定値に変える"
visual:
  kind: grid
  question: "NULLが混ざると、条件と集計はどう変わる?"
  legend:
    - { key: true_, label: "真で残る", tone: green, mark: "○" }
    - { key: unknown, label: "不明で落ちる", tone: amber, mark: "?" }
  rows: ["id=1 pen", "id=2 book", "id=3 bag", "id=4 apple", "id=5 milk"]
  cols: ["price", "price <> 100"]
  rowLabel: items
  colLabel: 判定
  steps:
    - short: "= NULL は0行"
      values: { "0,0": "100", "1,0": "150", "2,0": "300", "3,0": "200", "4,0": "NULL" }
      callout: { value: "0行", label: "price = NULL" }
      verdict: "NULLとの比較は真にならない。price = NULL では1行も返らない"
    - short: IS NULL
      cells: { "4,0": true_ }
      focus: ["4,0"]
      verdict: "price IS NULL なら milk の1行が拾える"
    - short: 否定でも落ちる
      values: { "0,1": "偽", "1,1": "真", "2,1": "真", "3,1": "真", "4,1": "不明" }
      cells: { "4,0": unknown, "1,1": true_, "2,1": true_, "3,1": true_, "4,1": unknown }
      verdict: "price <> 100 は3行。milk は不明で落ち、pen は偽で落ちる"
    - short: 集計の扱い
      callout: { value: "5 と 4", label: "COUNT(*) と COUNT(price)" }
      verdict: "COUNT(*) は全5行、COUNT(price) はNULLを除く4行。AVG もNULLを除く"
    - short: COALESCE
      values: { "4,0": "0に置換", "4,1": "真" }
      cells: { "4,0": true_, "4,1": true_ }
      verdict: "○ COALESCE(price, 0) で milk は0として扱える。置換は表示と計算の直前に"
  summary: "NULLとの比較は不明になりWHEREで落ちる。判定はIS NULL、置換はCOALESCE、集計はNULLを除く。"
tips:
  - "NOT INの候補にNULLが1つ混ざると結果が空になりうる。NOT EXISTSへの書き換えを検討する"
  - "NULLを許す列は「未入力」と「該当なし」を区別できない。意味が2つあるなら列や状態を分ける"
  - "一意制約でNULL同士は重複とみなされない製品が多い。重複を許したくない列はNOT NULLも付ける"
---

## 概要

NULLは「値が分からない・入っていない」ことを表す特別な印で、0でも空文字でもない。NULLが混ざった比較の結果は真でも偽でもない「不明」になり、条件は真・偽・不明の3値で動く。`WHERE`は真の行だけを残すので、不明の行は静かに落ちる。

## 基礎文法

```sql
SELECT id FROM items WHERE price = NULL;     -- 0行(真にならない)
SELECT id FROM items WHERE price IS NULL;    -- 5
SELECT id FROM items WHERE price <> 100;     -- 2, 3, 4(milkは不明で落ちる)
SELECT COUNT(*), COUNT(price) FROM items;    -- 5, 4
SELECT COALESCE(price, 0) FROM items;        -- NULLは0として表示
```

- 判定は`IS NULL` / `IS NOT NULL`。`= NULL`や`<> NULL`は使わない
- `不明 OR 真`は真、`不明 AND 偽`は偽、それ以外に不明が混ざると不明のまま
- 集計関数は原則NULLを除いて計算する。`SUM(price)`は750、`AVG(price)`はNULLを除く4行の平均187.5
- `COALESCE(列, 既定値)`は、NULLのときだけ既定値に置き換える

## つまずきやすい点

- 「100でない行」を`price <> 100`で取ると、NULLの行が漏れる。含めたいなら`price <> 100 OR price IS NULL`と明示する
- `id NOT IN (1, NULL)`は1行も返らない。不明が混ざるためで、候補にNULLが入りうる場合は`NOT EXISTS`が安全
- 空文字`''`とNULLは別物。どちらで「未入力」を表すか、列ごとに決めて混ぜない

## 実装例(コード)

```sql
CREATE TABLE items (id INTEGER, name TEXT, price INTEGER);
INSERT INTO items VALUES
  (1, 'pen', 100), (2, 'book', 150), (3, 'bag', 300),
  (4, 'apple', 200), (5, 'milk', NULL);

SELECT id FROM items WHERE price <> 100 ORDER BY id;  -- 2, 3, 4
SELECT id FROM items WHERE price <> 100 OR price IS NULL ORDER BY id;  -- 2, 3, 4, 5
SELECT COUNT(*), COUNT(price), SUM(price), AVG(price) FROM items;
-- 5|4|750|187.5
```
