---
name: "ウィンドウ関数の基礎"
category: プログラミング言語
subcategory: SQL
summary: "行をまとめずに、グループ内の順位や合計を各行に付け足す。OVER (PARTITION BY ... ORDER BY ...) が核。"
operationSteps:
  - label: "PARTITION BYで区切る"
    note: "部署ごとに計算の範囲を分ける。行は減らない"
  - label: "ORDER BYで並べる"
    note: "区切りの中で amount の降順に順位を付ける"
  - label: "順位の付け方を選ぶ"
    note: "ROW_NUMBER・RANK・DENSE_RANK は同順位の扱いが違う"
  - label: "グループ合計を付ける"
    note: "SUM(amount) OVER (...) で部署合計を各行に添える"
  - label: "行数と値を確認する"
    note: "5行のまま、順位と合計が付いているか見る"
visual:
  kind: grid
  question: "同額300が2人いると、順位はどう付く?"
  legend:
    - { key: top, label: "部署内1位", tone: green, mark: "1" }
    - { key: tied, label: "同順位", tone: amber, mark: "=" }
  rows: ["A a1", "A a2", "A a3", "B b1", "B b2"]
  cols: ["amount", "ROW_NUMBER", "RANK", "部署合計"]
  rowLabel: sales
  colLabel: 列
  steps:
    - short: 区切る
      values:
        "0,0": "300"
        "1,0": "300"
        "2,0": "100"
        "3,0": "200"
        "4,0": "50"
      verdict: "PARTITION BY dept でA部署3行、B部署2行に区切る。行は5行のまま"
    - short: 並べる
      focus: ["0,0", "1,0"]
      verdict: "区切りの中で amount 降順。A部署は300、300、100の順"
    - short: 順位を選ぶ
      values:
        "0,1": "1"
        "1,1": "2"
        "2,1": "3"
        "3,1": "1"
        "4,1": "2"
        "0,2": "1"
        "1,2": "1"
        "2,2": "3"
        "3,2": "1"
        "4,2": "2"
      cells: { "0,2": tied, "1,2": tied, "3,2": top }
      verdict: "ROW_NUMBERは同額でも1、2。RANKは両方1位で次は3位になる"
    - short: 合計を付ける
      values: { "0,3": "700", "1,3": "700", "2,3": "700", "3,3": "250", "4,3": "250" }
      verdict: "SUM(amount) OVER (PARTITION BY dept) でA部署700、B部署250が各行に付く"
    - short: 確認する
      focus: ["0,2", "1,2", "2,2"]
      verdict: "○ GROUP BYと違い行は減らない。DENSE_RANKなら同順位の次は2位になる"
  summary: "PARTITION BYで区切り、ORDER BYで並べ、順位や合計を行ごとに付け足す。行は減らない。"
tips:
  - "部署ごとの上位1件は、順位を付けた結果を外側でWHERE rn = 1と絞る。同順位を残すか先に決める"
  - "累計はSUM(x) OVER (ORDER BY 日付)で書ける。同日の行の扱いはフレーム指定で変わる"
  - "前行との差はLAG、次行はLEAD。OVER内のORDER BYで並びを決めないと前後の意味が不定になる"
---

## 概要

ウィンドウ関数は、行を1つにまとめずに「グループの中での順位」「グループの合計」「前行の値」を各行に付け足す仕組み。`GROUP BY`がグループごとに1行へ潰すのに対し、こちらは元の行数がそのまま残る。

## 基礎文法

```sql
SELECT dept, name, amount,
  ROW_NUMBER() OVER (PARTITION BY dept ORDER BY amount DESC, name) AS rn,
  RANK()       OVER (PARTITION BY dept ORDER BY amount DESC) AS rk,
  SUM(amount)  OVER (PARTITION BY dept) AS dept_total
FROM sales;
```

- `PARTITION BY`: 計算の範囲を区切る。省略すると全行が1つの範囲
- `ORDER BY`(OVERの中): 区切りの中の並び順。順位や前後参照で使う
- `ROW_NUMBER`: 同額でも1、2、3と一意な番号
- `RANK`: 同額は同順位で、次は飛ぶ(1、1、3)
- `DENSE_RANK`: 同額は同順位で、次は飛ばない(1、1、2)
- `LAG(列)` / `LEAD(列)`: 前の行・次の行の値

## つまずきやすい点

- ウィンドウ関数の結果は、同じ`SELECT`の`WHERE`では絞れない。サブクエリやCTEで一度計算してから外側で絞る
- `ROW_NUMBER`の同額の順序は不定。安定させたい場合は`ORDER BY amount DESC, id`のように一意な列を足す
- 累計`SUM(x) OVER (ORDER BY 日付)`は、同順位の行の扱いが既定のフレームで決まる。製品と指定方法で結果が変わるため、意図を明示する

## 実装例(コード)

```sql
CREATE TABLE sales (dept TEXT, name TEXT, amount INTEGER);
INSERT INTO sales VALUES
  ('A', 'a1', 300), ('A', 'a2', 300), ('A', 'a3', 100),
  ('B', 'b1', 200), ('B', 'b2', 50);

SELECT dept, name, amount,
  ROW_NUMBER() OVER (PARTITION BY dept ORDER BY amount DESC, name) AS rn,
  RANK()       OVER (PARTITION BY dept ORDER BY amount DESC) AS rk,
  SUM(amount)  OVER (PARTITION BY dept) AS dept_total
FROM sales ORDER BY dept, amount DESC, name;
-- A|a1|300|1|1|700
-- A|a2|300|2|1|700
-- A|a3|100|3|3|700
-- B|b1|200|1|1|250
-- B|b2|50|2|2|250
```
