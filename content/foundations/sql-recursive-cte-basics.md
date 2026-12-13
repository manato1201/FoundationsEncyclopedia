---
name: "再帰CTE(WITH RECURSIVE)の基礎"
category: プログラミング言語
subcategory: SQL
summary: "組織図やカテゴリ階層のように、親子をたどる問い合わせをSQLの中で繰り返す書き方。"
operationSteps:
  - label: "起点の行を決める"
    note: "manager_id が NULL の社長が深さ0"
  - label: "子をたどる部分を書く"
    note: "今の行を親に持つ行を、深さ+1で足す"
  - label: "UNION ALLでつなぐ"
    note: "起点と繰り返し部分を WITH RECURSIVE で束ねる"
  - label: "深さごとに広がる様子を見る"
    note: "深さ1が1人、深さ2が2人、深さ3が1人"
  - label: "終了条件と循環を確認する"
    note: "子がいなくなれば止まる。循環データでは止まらない"
visual:
  kind: tree
  mode: tree
  question: "社長から部下をたどると、深さはどう増える?"
  legend:
    - { key: start, label: "起点", tone: amber, mark: "始" }
    - { key: found, label: "たどって見つけた", tone: green, mark: "○" }
  valueLabel: 深さ
  items:
    - { id: pres, label: "社長", tag: "起点" }
    - { id: mgr, label: "部長", parent: pres, hidden: true }
    - { id: chief, label: "課長", parent: mgr, hidden: true }
    - { id: staff2, label: "担当2", parent: mgr, hidden: true }
    - { id: staff, label: "担当", parent: chief, hidden: true }
  steps:
    - short: 起点を決める
      values: { pres: "深さ0" }
      state: { pres: start }
      verdict: "manager_id IS NULL の社長が起点で深さ0"
    - short: 子をたどる
      reveal: [mgr]
      values: { mgr: "深さ1" }
      state: { mgr: found }
      verdict: "社長を親に持つ部長が深さ1で足される"
    - short: つないで繰り返す
      reveal: [chief, staff2]
      values: { chief: "深さ2", staff2: "深さ2" }
      state: { chief: found, staff2: found }
      verdict: "部長の子である課長と担当2が深さ2で足される"
    - short: 深さごとに広がる
      reveal: [staff]
      values: { staff: "深さ3" }
      state: { staff: found }
      callout: { value: "5人", label: "全員そろった" }
      verdict: "課長の子の担当が深さ3。合計5人全員がそろう"
    - short: 終了を確認
      focus: [staff, staff2]
      verdict: "○ 担当と担当2に子はいないので止まる。親子が循環すると終わらない"
  summary: "起点の行と、子を足す部分をUNION ALLでつなぐ。子がなくなれば止まる。"
tips:
  - "経路文字列を一緒に運ぶと、組織図のパス表示や循環検出に使える。区切り文字の衝突に注意する"
  - "深さに上限を付けておくと、循環データが混ざっても無限に回らない"
  - "階層が浅く固定なら自己JOINの繰り返しでも書ける。深さが可変なときだけ再帰CTEを使う"
---

## 概要

組織図、カテゴリの親子、部品表のように「親をたどると子がいて、その子にも子がいる」データは、段数が決まっていない。再帰CTEは、起点の行を取り、そこから子を足す処理を繰り返す書き方で、段数が可変でも1つのクエリでたどれる。

## 基礎文法

```sql
WITH RECURSIVE org (id, name, depth) AS (
  -- 起点: 社長
  SELECT id, name, 0 FROM emp WHERE manager_id IS NULL
  UNION ALL
  -- 繰り返し: 今の行を親に持つ子を足す
  SELECT e.id, e.name, o.depth + 1
  FROM emp AS e JOIN org AS o ON e.manager_id = o.id
)
SELECT id, name, depth FROM org ORDER BY depth, id;
```

- 前半が起点、後半が繰り返し部分。後半の中でCTE自身(`org`)を参照するのが再帰の印
- 新しい行が足されなくなった時点で止まる
- 連番生成にも使える。起点`SELECT 1`、繰り返し`SELECT x + 1 FROM n WHERE x < 5`で1から5が得られる

## つまずきやすい点

- 親子関係に循環があると、行が増え続けて終わらない。深さの上限(繰り返し部分で`WHERE o.depth < 100`など)を保険として付ける
- `UNION ALL`の代わりに`UNION`を使うと重複が除かれる。深さのような増え続ける列がなければ循環でも止まる場合があるが、意味が変わる
- 製品によっては`RECURSIVE`キーワードが不要、または上限の指定方法が違う。移植時に確かめる

## 実装例(コード)

```sql
CREATE TABLE emp (id INTEGER, name TEXT, manager_id INTEGER);
INSERT INTO emp VALUES
  (1, '社長', NULL), (2, '部長', 1), (3, '課長', 2),
  (4, '担当', 3), (5, '担当2', 2);

WITH RECURSIVE org (id, name, depth) AS (
  SELECT id, name, 0 FROM emp WHERE manager_id IS NULL
  UNION ALL
  SELECT e.id, e.name, o.depth + 1
  FROM emp AS e JOIN org AS o ON e.manager_id = o.id
)
SELECT id, name, depth FROM org ORDER BY depth, id;
-- 1|社長|0, 2|部長|1, 3|課長|2, 5|担当2|2, 4|担当|3
```
