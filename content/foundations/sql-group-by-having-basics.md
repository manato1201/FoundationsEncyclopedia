---
name: "GROUP BYとHAVINGの基礎"
category: プログラミング言語
subcategory: "SQL"
summary: "行をグループに分けて、グループごとに件数や合計を求める。行の絞り込みは WHERE、グループの絞り込みは HAVING。"
claim: "WHERE は行を絞ってからまとめる。HAVING はまとめたあとのグループを絞る。"
operationSteps:
  - label: "対象の行をWHEREで絞る"
    note: "集計の前に、不要な行を落とす(例: 取り消した注文を除く)"
  - label: "GROUP BYでまとめる"
    note: "`GROUP BY customer_id` で、同じ値の行が、顧客ごとのかたまりになる"
  - label: "集計関数でグループごとに計算する"
    note: "`COUNT(*)`・`SUM(amount)`・`AVG(amount)` などを、グループ1つにつき1回計算する"
  - label: "HAVINGでグループを絞る"
    note: "`HAVING SUM(amount) >= 1000` のように、集計の結果で、残すグループを決める"
  - label: "ORDER BYで並べる"
    note: "最後に並べ替える。結果の1行は、1つのグループに対応する"
quiz:
  - question: "「合計が1000以上の顧客」だけを残す条件は、どこに書くか"
    choices:
      - "WHERE"
      - "ORDER BY"
      - "HAVING"
    answer: 2
    explanation: "WHERE は集計の前に働くため、集計関数(SUM など)は使えない。集計後の条件は HAVING に書く。"
visual:
  kind: grid
  question: 注文5件から「合計1000以上の顧客」はどう残る?
  legend:
    - key: keep
      label: 残る行
      tone: green
      mark: ○
    - key: drop
      label: 落ちる行
      tone: gray
      mark: ×
    - key: g1
      label: 顧客1のグループ
      tone: blue
      mark: '1'
    - key: g2
      label: 顧客2のグループ
      tone: pink
      mark: '2'
    - key: g3
      label: 顧客3のグループ
      tone: amber
      mark: '3'
  rows:
    - 注文1
    - 注文2
    - 注文3
    - 注文4
    - 注文5
  cols:
    - customer
    - amount
    - status
  rowLabel: orders
  colLabel: 列
  steps:
    - short: WHEREで絞る
      values:
        0,0: '1'
        0,1: '600'
        0,2: paid
        1,0: '1'
        1,1: '700'
        1,2: paid
        2,0: '2'
        2,1: '300'
        2,2: paid
        3,0: '2'
        3,1: '900'
        3,2: cancelled
        4,0: '3'
        4,1: '1500'
        4,2: paid
      cells:
        0,0: keep
        0,1: keep
        0,2: keep
        1,0: keep
        1,1: keep
        1,2: keep
        2,0: keep
        2,1: keep
        2,2: keep
        3,0: drop
        3,1: drop
        3,2: drop
        4,0: keep
        4,1: keep
        4,2: keep
      callout:
        value: 5→4 行
      verdict: WHERE status='paid'で取り消しの注文4が先に落ちる
    - short: GROUP BY
      cells:
        0,0: g1
        0,1: g1
        1,0: g1
        1,1: g1
        2,0: g2
        2,1: g2
        4,0: g3
        4,1: g3
      verdict: 同じcustomer_idの行がかたまりになる。顧客1は2行、顧客2は1行、顧客3は1行
    - short: 集計する
      values:
        0,1: 合計1300
        1,1: 2件
        2,1: 合計300
        4,1: 合計1500
      callout:
        value: 1300 / 300 / 1500
      verdict: SUM(amount)は顧客1が1300、顧客2が300、顧客3が1500
    - short: HAVINGで絞る
      cells:
        2,0: drop
        2,1: drop
        2,2: drop
      focus:
        - 0,1
        - 4,1
      verdict: △ HAVING SUM>=1000で顧客2(300)が落ち、顧客1と3が残る
    - short: ORDER BY
      values:
        0,0: 顧客3
        0,1: '1500'
        1,0: 顧客1
        1,1: '1300'
      cells:
        0,0: g3
        0,1: g3
        1,0: g1
        1,1: g1
      verdict: ○ ORDER BY total DESCで降順に並び、顧客3(1500)、顧客1(1300)の順。1行が1グループ
  summary: WHEREは行を、HAVINGは集計後のグループを絞る。結果の1行は1グループに対応する。
tips:
  - 集計結果で絞る条件はWHEREに書けないので、HAVINGに書く癖を付けるとよい
  - 行を先に絞れる条件はWHEREに書くと、処理する行が減って速くなることが多い
  - 件数が合わないときは、COUNT(*)とCOUNT(列名)でNULLの扱いが違うことを確かめる
---

## 概要

`GROUP BY`は、指定した列の値が同じ行を1つのグループにまとめ、グループごとに集計する句。「顧客ごとの注文数」「月ごとの売上」のような問い合わせを書くときに使う。グループは、集計関数(`COUNT`・`SUM`・`AVG`・`MIN`・`MAX`)と組み合わせて意味を持つ。

## 基礎文法

```sql
SELECT customer_id, COUNT(*) AS orders, SUM(amount) AS total
FROM orders
WHERE status = 'paid'
GROUP BY customer_id
HAVING SUM(amount) >= 1000
ORDER BY total DESC;
```

- 書く順序は`SELECT`→`FROM`→`WHERE`→`GROUP BY`→`HAVING`→`ORDER BY`。処理される順序は、`FROM`→`WHERE`→`GROUP BY`→`HAVING`→`SELECT`→`ORDER BY`
- `SELECT`に書ける列は、`GROUP BY`に書いた列か、集計関数の中の列

## つまずきやすい点

- `WHERE`には集計関数を書けない(まだグループができていないため)。集計結果での絞り込みは`HAVING`に書く
- `GROUP BY`に書いていない列を、集計関数なしで`SELECT`に書くと、多くのデータベースでエラーになる。1グループに複数の値があり、どれを出すか決まらないため
- `COUNT(*)`は行数を数え、`COUNT(列名)`は`NULL`を除いて数える。結果が変わることがある
- 実行順序は`WHERE`のほうが先なので、行を先に絞れる条件は`WHERE`に書くほうが、処理する行が減って速くなることが多い

## 実装例(コード)

```sql
CREATE TABLE orders (id INTEGER, customer_id INTEGER, amount INTEGER, status TEXT);
INSERT INTO orders VALUES
  (1, 1, 600, 'paid'), (2, 1, 700, 'paid'), (3, 2, 300, 'paid'),
  (4, 2, 900, 'cancelled'), (5, 3, 1500, 'paid');

SELECT customer_id, COUNT(*) AS orders, SUM(amount) AS total
FROM orders
WHERE status = 'paid'
GROUP BY customer_id
HAVING SUM(amount) >= 1000
ORDER BY total DESC;
-- customer_id=3 (1 件, 1500) と customer_id=1 (2 件, 1300)
```
