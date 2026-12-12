---
name: JOINの基礎
category: プログラミング言語
subcategory: SQL
masteryBadge: review
summary: 複数のテーブルを共通のキーで結合し、1つの結果として取り出すための操作。
operationSteps:
  - label: "結合したい2つのテーブルを決める"
    note: "共通のキーを持つ、テーブルを選ぶ"
  - label: "結合の条件を書く"
    note: "ON で、どの列どうしを、結びつけるかを指定する"
  - label: "INNER JOINは両方にある行だけ"
    note: "条件に合う、両方の行だけを返す"
  - label: "LEFT JOINは左の行を全て残す"
    note: "右に、対応がなければ、NULLで埋める"
  - label: "結果の行数を確認する"
    note: "意図しない重複が、ないかを確かめる"
visual:
  kind: grid
  question: 注文のないユーザーは、INNERとLEFTでどう違う?
  legend:
    - key: match
      label: 一致した行
      tone: green
      mark: ○
    - key: 'null'
      label: NULLで埋めた行
      tone: amber
      mark: 空
  rows:
    - 結果1
    - 結果2
    - 結果3
    - 結果4
  cols:
    - users.name
    - orders.total
  rowLabel: 結合結果
  colLabel: '列(users: A,B,C / orders: A=500, A=300)'
  steps:
    - short: 2表を決める
      values:
        0,0: A
        0,1: '500'
        1,0: A
        1,1: '300'
        2,0: B
        2,1: —
        3,0: C
        3,1: —
      verdict: users(A,B,C)とorders(Aの注文2件)を結びつける
    - short: 条件を書く
      focus:
        - 0,0
        - 1,0
      verdict: ON users.id=orders.user_idで、どの列どうしを結ぶか決める
    - short: INNER JOIN
      cells:
        0,0: match
        0,1: match
        1,0: match
        1,1: match
      values:
        2,0: (消える)
        2,1: ''
        3,0: (消える)
        3,1: ''
      callout:
        value: 2 行
      verdict: △ 両方にある行だけ残る。注文のないBとCは結果から消える
    - short: LEFT JOIN
      cells:
        2,0: 'null'
        2,1: 'null'
        3,0: 'null'
        3,1: 'null'
      values:
        2,0: B
        2,1: 'NULL'
        3,0: C
        3,1: 'NULL'
      callout:
        value: 4 行
      verdict: 左の行は全て残り、対応のないBとCはNULLで埋まる
    - short: 行数を確認
      focus:
        - 0,1
        - 1,1
      verdict: ○ Aは注文2件で2行になる。意図しない重複がないか行数を確かめる
  summary: INNERは両方にある行だけ、LEFTは左を全て残してNULLで埋める。
tips:
  - 注文のないユーザーも出したい一覧では、INNERで消えていないか先に確かめる
  - 行数が爆発したときは、ONの条件が直積になっていないか疑うとよい
  - 結合を重ねるときは、1段ごとに結果の行数を確認しながら足すとよい
---

## 概要

`JOIN`は、正規化によって分割された複数のテーブル(例: `users`テーブルと`orders`テーブル)を、共通のキー(外部キー)で結びつけて1つの結果として取得するための操作。代表的な種類として`INNER JOIN`と`LEFT JOIN`がある。

## 基礎文法

```sql
-- INNER JOIN: 両方のテーブルに一致する行だけを取得
SELECT users.name, orders.total
FROM users
INNER JOIN orders ON users.id = orders.user_id;

-- LEFT JOIN: 左側(users)の全行を取得し、一致するordersがなければNULLで埋める
SELECT users.name, orders.total
FROM users
LEFT JOIN orders ON users.id = orders.user_id;
```

## つまずきやすい点

- `INNER JOIN`は「両方に一致する行だけ」を返すため、注文履歴が1件もないユーザーは結果から消えてしまう。「注文がないユーザーも含めて一覧したい」場合は`LEFT JOIN`を使う必要がある
- 結合条件(`ON`句)を書き間違えると、意図せず全行×全行の組み合わせ(直積、デカルト積)に近い結果になり、行数が爆発的に増えることがある
- 複数のテーブルを何段も`JOIN`すると、それぞれの結合が正しく絞り込まれているかを追うのが難しくなる。`WHERE`句とは異なるタイミング(結合そのものの条件)で絞り込みを行っていることを意識しないと、意図しない行が紛れ込むことがある

## 実装例(コード)

```sql
-- 3テーブルの結合例
SELECT foundations_entries.name, categories.label
FROM foundations_entries
INNER JOIN categories ON foundations_entries.category_id = categories.id
LEFT JOIN mastery_records ON foundations_entries.id = mastery_records.entry_id;
```
