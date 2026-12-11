---
name: N+1クエリ問題
category: IT知識
subcategory: データベース
summary: 一覧を取る1回のクエリのあとに、各行ごとに追加のクエリがN回走って遅くなる問題。
claim: "N+1問題は、1回で済むクエリを、N+1回に増やしてしまう。"
operationSteps:
  - label: 一覧を取得する(1回)
    note: たとえば、記事の一覧をN件取得する
  - label: 各行の関連データを1件ずつ取得する(N回)
    note: 記事ごとに、著者を取得するクエリを発行してしまう
  - label: クエリが合計N+1回になる
    note: 件数が増えるほど、データベースへの往復が増えて遅くなる
  - label: まとめて取得する形に直す
    note: JOINや、関連データの一括読み込み(eager loading)で、取得をまとめる
  - label: クエリの回数を確認する
    note: ログやツールで、発行されたクエリの数を数えて、改善を確かめる
quiz:
  - question: "100件の記事とその著者を取得するとき、N+1問題が起きた場合のクエリ回数はどれか"
    choices:
      - "1回"
      - "2回"
      - "101回"
    answer: 2
    explanation: "一覧の取得1回に加え、記事ごとに著者を取得する100回が発生し、合計101回になる。"
visual:
  kind: bars
  max: 101
  unit: 回
  scaleLabel: 発行されるクエリの回数(記事100件)
  question: 記事100件と著者を取ると、クエリは何回走る?
  legend:
    - key: bad
      label: N+1が起きている
      tone: pink
      mark: ×
    - key: good
      label: まとめて取得
      tone: green
      mark: ○
  bars:
    - id: list
      label: 一覧の取得
      tone: blue
    - id: each
      label: 各行の著者
      tone: pink
    - id: total
      label: 合計
      tone: amber
    - id: fixed
      label: 直した後
      tone: green
  steps:
    - short: 一覧を取る
      values:
        list: 1
        each: 0
        total: 1
        fixed: 0
      verdict: 記事100件の一覧は1回のクエリで取れる
    - short: 1件ずつ取る
      values:
        each: 100
        total: 101
      state:
        each: bad
        total: bad
      focus:
        - each
      verdict: × 著者を記事ごとに取ると100回追加され、合計101回になる
    - short: 合計N+1回
      focus:
        - total
      callout:
        value: 101回
        label: 1 + 100。件数に比例して増える
      verdict: 件数が増えるほど往復が増える。開発中の少ない件数では気づきにくい
    - short: まとめて取る
      values:
        fixed: 2
      state:
        fixed: good
      focus:
        - fixed
      verdict: ○ JOINかIN句の一括取得で1〜2回にまとめる
    - short: 回数を確認
      labels:
        fixed: 2回を確認
      verdict: ○ ログで発行回数を数え、101回から2回に減ったことを確かめる
  summary: 1回で済む取得が1+N回に増える問題。まとめて取得し、ログで回数が減ったことを確認する。
tips:
  - 一覧画面のクエリ回数をログで数える習慣を付け、件数を増やした状態でも測る
  - まとめて取る範囲は画面で使う関連だけに絞り、使わないデータまで読み込まない
  - ORMの遅延読み込みがどこで走るか把握し、ループの中で関連を触らない形にする
---

## 概要

N+1問題は、一覧を取得する1回のクエリのあと、一覧の各行(N件)について、関連するデータを取得するクエリが1回ずつ発行されてしまう問題。件数が増えるほどクエリが増え、応答が遅くなる。ORMを使うと、気づかないうちに起きやすい。

## 基礎文法

| 状態 | クエリの回数 |
| --- | --- |
| N+1が起きている | 1回(一覧) + N回(各行の関連データ) |
| まとめて取得した | 1〜2回(JOINや、IN句での一括取得) |

## つまずきやすい点

- 件数が少ない開発中は気づきにくく、データが増えた本番で遅くなる
- 解決は「JOINで1回にする」か「関連データをIN句でまとめて取る」。どちらが良いかは、データの形とORMの機能による
- まとめて取得しすぎると、使わないデータまで読み込んで、別の無駄が生まれる。必要な列と関連だけを取る

## 実装例(コード)

```sql
-- N+1: 一覧のあとに、記事ごとに1回ずつ
SELECT * FROM posts;
SELECT * FROM users WHERE id = 1;
SELECT * FROM users WHERE id = 2;

-- まとめて取得(JOIN)
SELECT posts.*, users.name
FROM posts
JOIN users ON users.id = posts.user_id;
```
