---
name: SELECT文の基礎
category: プログラミング言語
subcategory: SQL
masteryBadge: done
summary: テーブルからデータを取り出す最も基本的な命令。WHERE/ORDER BY/LIMITとの組み合わせが土台になる。
operationSteps:
  - label: "取得する列とテーブルを決める"
    note: "SELECT 列 FROM テーブル"
  - label: "WHEREで行を絞る"
    note: "条件に合う行だけを、取り出す"
  - label: "ORDER BYで並べ替える"
    note: "指定した列で、昇順または降順に並べる"
  - label: "LIMITで件数を絞る"
    note: "先頭から、指定した件数だけを取得する"
  - label: "結果を確認する"
    note: "意図した行と列が、返っているかを確かめる"
visual:
  kind: grid
  question: WHERE・ORDER BY・LIMITで、行はどう絞られて並ぶ?
  legend:
    - key: keep
      label: 残る行
      tone: green
      mark: ○
    - key: drop
      label: 落ちる行
      tone: gray
      mark: ×
  rows:
    - 行1
    - 行2
    - 行3
    - 行4
    - 行5
  cols:
    - name
    - category
  rowLabel: foundations_entries
  colLabel: 列
  steps:
    - short: 列と表を決める
      values:
        0,0: SQL
        0,1: 言語
        1,0: DNS
        1,1: IT知識
        2,0: CSS
        2,1: 言語
        3,0: Rig
        3,1: DCC
        4,0: HTML
        4,1: 言語
      verdict: SELECT name, category FROM foundations_entriesで2列を取り出す
    - short: WHEREで絞る
      cells:
        0,0: keep
        0,1: keep
        1,0: drop
        1,1: drop
        2,0: keep
        2,1: keep
        3,0: drop
        3,1: drop
        4,0: keep
        4,1: keep
      callout:
        value: 5→3 行
      verdict: WHERE category='言語'で、合う3行だけが残る
    - short: ORDER BY
      values:
        0,0: CSS
        0,1: 言語
        1,0: HTML
        1,1: 言語
        2,0: SQL
        2,1: 言語
        3,0: ''
        3,1: ''
        4,0: ''
        4,1: ''
      cells:
        0,0: keep
        0,1: keep
        1,0: keep
        1,1: keep
        2,0: keep
        2,1: keep
      verdict: ORDER BY name ASCでCSS、HTML、SQLの順に並ぶ
    - short: LIMIT
      cells:
        2,0: drop
        2,1: drop
      callout:
        value: 2 行
      verdict: LIMIT 2なら先頭のCSSとHTMLだけが返る
    - short: 結果を確認
      focus:
        - 0,0
        - 1,0
      verdict: ○ 意図した行と列が返っているか確かめる。列は必要な分だけ書く
  summary: WHEREで絞り、ORDER BYで並べ、LIMITで先頭だけ取る。
tips:
  - 本番のクエリではSELECT *ではなく、必要な列だけを明示すると変更の影響を追いやすい
  - ページングではORDER BYに主キーを含めて順序を一意にすると、同順位による順序の不定を防げる
  - 文字列の一致が想定と違うときは、照合順序で大文字小文字の扱いを確かめる
---

## 概要

`SELECT`文は、データベースのテーブルから条件に合う行を取り出すためのSQLの基本命令。「どの列を」「どのテーブルから」「どんな条件で」「どんな順序で」取り出すかを宣言的に書く。

## 基礎文法

```sql
SELECT name, category, mastery_badge
FROM foundations_entries
WHERE category = 'プログラミング言語'
ORDER BY name ASC
LIMIT 10;
```

- `SELECT`: 取り出す列を指定する(`*`で全列)
- `FROM`: 対象のテーブルを指定する
- `WHERE`: 行を絞り込む条件
- `ORDER BY`: 並び替え(`ASC`昇順/`DESC`降順)
- `LIMIT`: 取得する行数の上限

## つまずきやすい点

- `SELECT *`は開発中は便利だが、本番のクエリでは必要な列だけを明示的に指定する方が、転送量の削減やテーブル構造変更時の影響範囲の把握という点で望ましい
- `WHERE`句での文字列比較は、データベースの照合順序(collation)によって大文字小文字を区別するかどうかが変わる。想定と異なるヒット件数になった場合、この設定を疑うとよい
- `LIMIT`だけで「10件目以降」のようなページングをすると、元のデータが更新された際に重複や欠落が起きうる。安定したページングには`ORDER BY`の一意性(主キー等を含める)が重要

## 実装例(コード)

```sql
-- ページング(2ページ目、1ページ10件)
SELECT * FROM foundations_entries
ORDER BY id ASC
LIMIT 10 OFFSET 10;
```
