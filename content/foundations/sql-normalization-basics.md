---
name: 正規化の基礎
category: プログラミング言語
subcategory: SQL
masteryBadge: next
summary: データの重複と更新時の矛盾を防ぐため、テーブルを段階的に分割していく設計手法。
operationSteps:
  - label: "重複と矛盾の問題を見つける"
    note: "同じ情報が、複数の行にあると、更新で食い違う"
  - label: "第1正規形: 1つのセルに1つの値"
    note: "繰り返しや、複数の値を、1つのセルに入れない"
  - label: "第2正規形: 部分的な依存をなくす"
    note: "主キーの一部にだけ、依存する列を、分ける"
  - label: "第3正規形: 推移的な依存をなくす"
    note: "主キー以外の列に依存する列を、分ける"
  - label: "必要に応じて非正規化する"
    note: "速度のために、あえて、重複を許す場合もある"
visual:
  kind: grid
  question: Aliceのメールが2行にある表は、どう分けて直す?
  legend:
    - key: dup
      label: 重複した値
      tone: pink
      mark: 重
    - key: key
      label: キーで参照
      tone: blue
      mark: 鍵
    - key: ok
      label: 1か所だけ
      tone: green
      mark: ○
  rows:
    - 行1
    - 行2
  cols:
    - order_id
    - user_name
    - user_email
    - product
  rowLabel: orders(正規化前)
  colLabel: 列
  steps:
    - short: 重複を見つける
      values:
        0,0: '1'
        0,1: Alice
        0,2: alice@x.com
        0,3: Sword
        1,0: '2'
        1,1: Alice
        1,2: alice@x.com
        1,3: Shield
      cells:
        0,1: dup
        0,2: dup
        1,1: dup
        1,2: dup
      verdict: △ 名前とメールが2行に重複。片方だけ直すと食い違う
    - short: 第1正規形
      focus:
        - 0,3
        - 1,3
      verdict: 1つのセルに1つの値。商品を複数詰め込まない
    - short: 第2正規形
      cells:
        0,1: key
        0,2: key
        1,1: key
        1,2: key
      values:
        0,1: user_id=1
        0,2: →users
        1,1: user_id=1
        1,2: →users
      verdict: ユーザーにだけ依存する列を分け、ordersはuser_idで参照する
    - short: 第3正規形
      cells:
        0,1: ok
        1,1: ok
      values:
        0,2: users:1行
        1,2: users:1行
      verdict: ○ メールはusersテーブルの1行だけ。更新は1か所で済む
    - short: 非正規化も
      values:
        0,3: Sword
        1,3: Shield
      verdict: △ 速度のため集計列などをあえて重複させる場合もある。更新の手間と引き換え
  summary: 重複を分けて参照に変えると、更新は1か所で済む。分けすぎるとJOINが増える。
tips:
  - 同じ値が複数行にある列を見たら、別テーブルへ分けてキー参照にできないか考えるとよい
  - 分割しすぎてJOINだらけになったら、読み取り頻度を見て非正規化も検討するとよい
  - 正規形は機械的に当てるのではなく、更新頻度と読み取り方で判断するとよい
---

## 概要

正規化(normalization)は、リレーショナルデータベースのテーブル設計において、データの重複を排除し、更新時の不整合(同じデータが複数箇所にあり片方だけ更新されてしまう問題)を防ぐための段階的な設計手法。第1正規形から第3正規形まで、代表的な基準が広く知られている。

## 基礎文法

正規化前(重複あり):

```
| order_id | user_name | user_email      | product |
|----------|-----------|------------------|---------|
| 1        | Alice     | alice@x.com      | Sword   |
| 2        | Alice     | alice@x.com      | Shield  |
```

正規化後(usersテーブルとordersテーブルに分割):

```
users:  id, name, email
orders: id, user_id, product
```

同じユーザーの名前・メールアドレスが複数行に重複しなくなり、更新は`users`テーブルの1行を直すだけで済む。

## つまずきやすい点

- 正規化を進めすぎる(テーブルを細かく分割しすぎる)と、データを取り出す際に多数の[JOIN](/foundations/sql-joins-basics)が必要になり、クエリが複雑化しパフォーマンスが低下することがある。読み取り性能を優先してあえて重複を許す「非正規化」を行うこともある
- 「正規化されているかどうか」は形式的なルールだけでなく、実際のデータの使われ方(更新頻度、読み取りパターン)を踏まえて判断する必要がある。教科書的な正規形を機械的に適用するだけでは最適な設計にならないことがある
- 正規化はリレーショナルデータベース特有の考え方であり、NoSQLデータベース(ドキュメント指向DB等)では、むしろ意図的にデータを重複させて読み取りを高速化する設計が好まれることが多い

## 実装例(コード)

```sql
-- 非正規化の例: レポート用に集計済みの列をあえて重複して持たせる
ALTER TABLE users ADD COLUMN total_orders INT DEFAULT 0;
-- 注文が発生するたびにこのカラムを更新するトレードオフを受け入れる
```
