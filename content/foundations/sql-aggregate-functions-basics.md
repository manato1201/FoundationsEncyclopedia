---
name: 集計関数の基礎
category: プログラミング言語
subcategory: SQL
summary: COUNT・SUM・AVG・MIN・MAXで複数行を1つの値へまとめる。NULLの扱いが関数ごとに違う点が要点。
operationSteps:
  - label: 行数を数える
    note: COUNT(*)はNULLを含む全行を数える
  - label: 列の値を数える
    note: COUNT(列)はNULLの行を数えない
  - label: 合計と平均を出す
    note: SUMとAVGはNULLを除いて計算する
  - label: 最小と最大を出す
    note: MINとMAXで範囲の端を取る
  - label: GROUP BYと組み合わせる
    note: グループごとに集計して複数行で返す
visual:
  kind: grid
  question: amountにNULLが1行あると、COUNTとSUMとAVGはどう数える?
  legend:
    - { key: counted, label: "数える行", tone: blue, mark: "数" }
    - { key: skipped, label: "NULLで除く", tone: gray, mark: "除" }
    - { key: result, label: "集計結果", tone: green, mark: "果" }
  rows: ["id1 A", "id2 A", "id3 B", "id4 B", "id5 C", "結果"]
  cols: ["amount", "COUNT(*)", "COUNT(amount)", "SUM / AVG"]
  rowLabel: orders
  colLabel: 列・集計
  steps:
    - short: 行数を数える
      values: { "0,0": "300", "1,0": "NULL", "2,0": "100", "3,0": "200", "4,0": "50" }
      cells: { "0,1": counted, "1,1": counted, "2,1": counted, "3,1": counted, "4,1": counted, "5,1": result }
      verdict: COUNT(*)はNULLの行も含めて5行と数える
    - short: 列を数える
      cells: { "1,2": skipped, "5,2": result }
      values: { "5,1": "5", "5,2": "4" }
      verdict: COUNT(amount)はNULLの1行を除いて4になる
    - short: 合計と平均
      cells: { "5,3": result }
      values: { "5,3": "650 / 162.5" }
      verdict: SUMは650、AVGはNULLを除く4行で割って162.5になる
    - short: 最小と最大
      focus: ["4,0", "0,0"]
      verdict: MIN(amount)は50、MAX(amount)は300
    - short: グループ別
      cells: { "5,0": result }
      values: { "5,0": "A:300 B:300 C:50" }
      verdict: "○ GROUP BY customerならAは2行で合計300、Bは2行で300、Cは1行で50"
  summary: COUNT(*)だけがNULL行も数え、他の集計はNULLを除いて計算する。
tips:
  - 平均の分母がNULLを除いた行数になることを、レポートでは明記すると誤解が減る。
  - 重複を除いて数えるならCOUNT(DISTINCT 列)と書く。
  - 集計結果で絞る条件はWHEREでなくHAVINGに書く。
---

## 概要

集計関数は、複数行を1つの値へまとめる関数。行数を数える`COUNT`、合計`SUM`、平均`AVG`、最小`MIN`、最大`MAX`が基本で、NULLの扱いが関数ごとに違う。

## 基礎文法

```sql
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer TEXT, amount INTEGER);
INSERT INTO orders VALUES
  (1, 'A', 300), (2, 'A', NULL), (3, 'B', 100), (4, 'B', 200), (5, 'C', 50);

SELECT COUNT(*),        -- 5(NULLの行も数える)
       COUNT(amount),   -- 4(NULLを除く)
       SUM(amount),     -- 650
       AVG(amount),     -- 162.5(650 / 4)
       MIN(amount),     -- 50
       MAX(amount)      -- 300
FROM orders;
```

- `COUNT(*)`だけがNULLを含む全行を数える
- `SUM` / `AVG` / `MIN` / `MAX` / `COUNT(列)`はNULLを除いて計算する
- 対象行が0件のとき、`COUNT`は0、他はNULLになる

## つまずきやすい点

- `AVG`の分母は全行数ではなくNULLを除いた行数。NULLを0として平均したいなら、置換してから計算する必要がある
- 集計関数と通常の列を`GROUP BY`なしで混ぜると、製品によってエラーになるか任意の行の値が返る
- 集計結果への条件は`WHERE`ではなく`HAVING`に書く

## 実装例(コード)

```sql
SELECT customer, COUNT(*) AS orders_count, SUM(amount) AS total
FROM orders
GROUP BY customer
ORDER BY customer;
-- A|2|300
-- B|2|300
-- C|1|50
```

## まとめ

集計関数は行の集まりを1値へ潰す。`COUNT(*)`と`COUNT(列)`の違い、つまりNULLを数えるかどうかが最初の分かれ目。
