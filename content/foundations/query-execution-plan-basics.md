---
name: "実行計画(EXPLAIN)の読み方"
category: IT知識
subcategory: "データベース"
summary: "データベースがSQLをどう実行するかの計画を表示して、遅い原因を調べる。"
claim: "実行計画は、データベースがクエリをどう実行するかの設計図。"
operationSteps:
  - label: "遅いクエリを特定する"
    note: "遅いSQLを、ログや監視から見つける"
  - label: "EXPLAINで実行計画を表示する"
    note: "SQLの前にEXPLAINを付けて、どう実行されるかの計画を出す"
  - label: "テーブルの読み方を確認する"
    note: "全件を読んでいる(全表スキャン)か、インデックスを使っているかを見る"
  - label: "返す行数の見積もりを確認する"
    note: "条件に合って返る行数の見積もりが、想定とずれていないかを見る"
  - label: "インデックスなどを直して再確認する"
    note: "改善したら、もう一度EXPLAINで、計画が変わったことを確かめる"
quiz:
  - question: "EXPLAINで確認できるものはどれか"
    choices:
      - "SQLの実行計画"
      - "パスワード"
      - "画面の見た目"
    answer: 0
    explanation: "データベースがクエリをどう実行するかが分かる。"
visual:
  kind: grid
  question: user_id=100の注文を探すとき、表の何行を読む?
  legend:
    - key: scan
      label: 読んだが合わない
      tone: gray
      mark: ・
    - key: unread
      label: 読んでいない
      tone: gray
      mark: −
    - key: hit
      label: 条件に合う行
      tone: green
      mark: ○
    - key: plan
      label: 計画の表示
      tone: amber
      mark: 計
  rows:
    - 行1
    - 行2
    - 行3
    - 行4
    - 行5
    - 行6
    - 行7
    - 行8
  cols:
    - id
    - user_id
    - 計画
  rowLabel: orders
  colLabel: WHERE user_id = 100
  steps:
    - short: 遅いクエリ
      cells:
        0,1: hit
        1,1: scan
        2,1: scan
        3,1: hit
        4,1: scan
        5,1: hit
        6,1: scan
        7,1: scan
      values:
        0,0: '1'
        1,0: '2'
        2,0: '3'
        3,0: '4'
        4,0: '5'
        5,0: '6'
        6,0: '7'
        7,0: '8'
        0,1: '100'
        1,1: '201'
        2,1: '202'
        3,1: '100'
        4,1: '204'
        5,1: '100'
        6,1: '206'
        7,1: '207'
      callout:
        value: 8行すべて
        label: 合うのは3行だけなのに全行を読む
      verdict: 遅いSQLをログや監視から見つける。合う行は3行だけのはず
    - short: EXPLAIN
      cells:
        0,2: plan
        1,2: plan
      values:
        0,2: Seq Scan
        1,2: on orders
      focus:
        - 0,2
      verdict: SQLの前にEXPLAINを付けると、どう実行されるかの計画が出る
    - short: 読み方を見る
      focus:
        - 0,2
        - 0,1
        - 3,1
        - 5,1
      verdict: × Seq Scanは全表スキャン。インデックスを使わず8行すべてを読んでいる
    - short: 行数の見積もり
      cells:
        2,2: plan
      values:
        2,2: rows=3
      focus:
        - 2,2
      verdict: rows=3は条件に合って返る行数の見積もり。全8行を読むかどうかはSeq Scanという読み方で見る
    - short: 直して再確認
      cells:
        0,1: hit
        3,1: hit
        5,1: hit
        1,1: unread
        2,1: unread
        4,1: unread
        6,1: unread
        7,1: unread
        0,2: plan
        1,2: plan
        2,2: plan
      values:
        0,2: Index Scan
        1,2: using idx
        2,2: rows=3
      focus:
        - 0,2
        - 2,2
      callout:
        value: 3行
        label: 読む行(改善後)
      verdict: ○ 行数が多く合う行が少ない表では、インデックスでIndex Scanに変わることがある。再度EXPLAINで確かめる（この図は変わった場合の例）
  summary: EXPLAINで読み方(全表スキャンか索引か)と見積もり行数を見て、直したら計画が変わったことを再確認する。
tips:
  - 計画はデータ量や偏りで変わるため、開発の少量データではなく本番に近い量で確かめる
  - 列に関数をかけた条件は索引が使われないことがあるので、条件の書き方も一緒に見る
  - 表示形式は製品ごとに違うため、Seq Scanなど自製品の用語の意味を先に押さえる
---

## 概要

データベースは、SQLを受け取ると、どのインデックスを使い、どの順にテーブルを結合するかの**実行計画**を立てる。`EXPLAIN` を付けると、その計画を見られる。遅いクエリの原因を探す、最初の手がかりになる。

## 基礎文法

| 見るところ | 意味 |
| --- | --- |
| 全表スキャン | テーブルの全行を読んでいる(遅くなりやすい) |
| インデックスの使用 | インデックスで絞り込んでいる |
| 見積もりの行数 | 条件に合って返る行数の見込み（読む行数とは別） |

## つまずきやすい点

- 表示の形式や項目は、データベースの種類によって異なる。使うものの説明を確認する
- インデックスがあっても、条件の書き方(列に関数をかけるなど)で、使われないことがある
- データの量や偏りで、計画は変わる。本番に近いデータで確認する

## 実装例(コード)

```sql
EXPLAIN SELECT * FROM orders WHERE user_id = 100;
-- 結果で、インデックスが使われているか、全表スキャンかを確認する
```
