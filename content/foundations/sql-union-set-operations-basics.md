---
name: "UNIONと集合演算の基礎"
category: プログラミング言語
subcategory: SQL
summary: "2つのSELECT結果を縦に積むUNION、重複を残すUNION ALL、共通部分のINTERSECT、差のEXCEPT。"
operationSteps:
  - label: "2つの結果を用意する"
    note: "t1 は 1、2、2。t2 は 2、3"
  - label: "UNIONで積んで重複を消す"
    note: "結果は 1、2、3 の3行"
  - label: "UNION ALLで重複を残す"
    note: "結果は5行。2が3つ残る"
  - label: "INTERSECTとEXCEPTを見る"
    note: "共通は2だけ、t1だけにあるのは1だけ"
  - label: "列数と型をそろえて使う"
    note: "列名は先頭のSELECTのものになる"
visual:
  kind: zones
  question: "UNIONとUNION ALLで、重複した2はどうなる?"
  legend:
    - { key: kept, label: "結果に残る", tone: green, mark: "○" }
  zones:
    - { id: t1, label: "t1", note: "1、2、2" }
    - { id: t2, label: "t2", note: "2、3" }
    - { id: result, label: "結果", note: "縦に積んだもの" }
  arrows: false
  items:
    - { id: one, label: "1" }
    - { id: two_a, label: "2 (t1)" }
    - { id: two_b, label: "2 (t1の重複)" }
    - { id: two_c, label: "2 (t2)" }
    - { id: three, label: "3" }
  steps:
    - short: 2つの結果
      place: { one: t1, two_a: t1, two_b: t1, two_c: t2, three: t2 }
      verdict: "t1 は1、2、2の3行。t2 は2、3の2行"
    - short: UNION
      place: { one: result, two_a: result, three: result, two_b: null, two_c: null }
      state: { one: kept, two_a: kept, three: kept }
      callout: { value: "3行", label: "UNIONの結果" }
      verdict: "UNIONは重複を取り除く。1、2、3の3行になる"
    - short: UNION ALL
      place: { two_b: result, two_c: result }
      state: { two_b: kept, two_c: kept }
      callout: { value: "5行", label: "UNION ALLの結果" }
      verdict: "UNION ALLは重複を残す。2が3つある5行になる"
    - short: 共通と差
      place: { one: null, three: null, two_b: null, two_c: null }
      verdict: "図に残したのはINTERSECTの共通部分2だけ。EXCEPT(t1だけにある行)は1だけになる"
    - short: そろえて使う
      place: { one: t1, two_a: t1, two_b: t1, two_c: t2, three: t2 }
      verdict: "○ 列数と型をそろえる。重複除去が不要ならUNION ALLの方が余分な処理がない"
  summary: "UNIONは重複を消して積み、UNION ALLはそのまま積む。INTERSECTは共通、EXCEPTは差。"
tips:
  - "全体の並び替えは最後にORDER BYを1つ書く。途中のSELECTに付けた順序は保証されない"
  - "UNIONの重複除去は全列の組み合わせで判定される。1列でも違えば別の行として残る"
  - "型の違う列を積むと暗黙変換されるかエラーになる。CASTで型をそろえてから積む"
---

## 概要

集合演算は、2つの`SELECT`の結果を縦方向に組み合わせる書き方。`JOIN`が列を横に増やすのに対し、こちらは行を積む・共通を取る・差を取る。

## 基礎文法

```sql
SELECT x FROM t1 UNION     SELECT x FROM t2;  -- 1, 2, 3(重複除去)
SELECT x FROM t1 UNION ALL SELECT x FROM t2;  -- 1, 2, 2, 2, 3
SELECT x FROM t1 INTERSECT SELECT x FROM t2;  -- 2
SELECT x FROM t1 EXCEPT    SELECT x FROM t2;  -- 1
```

- 両側の列数と、対応する列の型をそろえる。結果の列名は先頭の`SELECT`のもの
- `UNION`の重複除去は全列の組み合わせで判定し、NULL同士も同じものとして扱われる
- `INTERSECT`と`EXCEPT`の有無や名前は製品で違う場合がある(差を`MINUS`と呼ぶ製品もある)

## つまずきやすい点

- 重複を消す必要がないのに`UNION`を使うと、除去のための処理が余分にかかる。既定は`UNION ALL`で考え、消したいときだけ`UNION`
- 並び順は保証されない。必要な場合は全体の最後に`ORDER BY`を書く
- `EXCEPT`は左右で意味が逆になる。`t1 EXCEPT t2`は「t1にあってt2にない行」

## 実装例(コード)

```sql
CREATE TABLE t1 (x INTEGER);
CREATE TABLE t2 (x INTEGER);
INSERT INTO t1 VALUES (1), (2), (2);
INSERT INTO t2 VALUES (2), (3);

SELECT x FROM t1 UNION SELECT x FROM t2 ORDER BY x;      -- 1, 2, 3
SELECT x FROM t1 UNION ALL SELECT x FROM t2 ORDER BY x;  -- 1, 2, 2, 2, 3
SELECT x FROM t1 INTERSECT SELECT x FROM t2;             -- 2
SELECT x FROM t1 EXCEPT SELECT x FROM t2;                -- 1
```
