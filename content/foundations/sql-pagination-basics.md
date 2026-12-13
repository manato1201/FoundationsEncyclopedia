---
name: "ページング(LIMIT・OFFSETとキーセット)の基礎"
category: プログラミング言語
subcategory: SQL
summary: "一覧を少しずつ取る2つの方法。OFFSETは深いページほど読み飛ばしが増え、キーセットは前回の続きから読む。"
operationSteps:
  - label: "並び順を一意に決める"
    note: "created だけでは同値が並ぶため id を足す"
  - label: "1ページ目を取る"
    note: "LIMIT 2 で id 1、2 が返る"
  - label: "OFFSETで2ページ目を取る"
    note: "LIMIT 2 OFFSET 2 で id 3、4"
  - label: "キーセットで続きを取る"
    note: "前回の最後の (created, id) より後を条件にする"
  - label: "深いページの読み量を比べる"
    note: "図では1ページ10件として、1000件飛ばすとOFFSETは1010行分を読む"
visual:
  kind: compare
  question: "深いページほど、OFFSETは何行読み飛ばす?"
  approx: "点灯数は対数目盛の模式(10行=21マス、20行=28マス、1010行=64マス)"
  columns:
    - { id: offset, label: "OFFSET方式", tag: "先頭から数える", tone: pink, units: { count: 64, cols: 8, label: "読む行(対数目盛)" } }
    - { id: keyset, label: "キーセット方式", tag: "続きから読む", tone: green, units: { count: 64, cols: 8, label: "読む行(対数目盛)" } }
  steps:
    - short: "並びを一意に"
      cells:
        offset: { lit: 0, order: all, text: "ORDER BY created, id" }
        keyset: { lit: 0, order: all, text: "前回の最後のキーを保持" }
      verdict: "ORDER BY created, idと主キーを足して順序を一意にする"
    - short: "1ページ目"
      cells:
        offset: { lit: 21, order: all, text: "10行読む" }
        keyset: { lit: 21, order: all, text: "10行読む" }
      verdict: "1ページ目はどちらも先頭10件を読むだけ"
    - short: "OFFSETで次へ"
      cells:
        offset: { lit: 28, order: row, text: "10行飛ばし+10行=20行" }
        keyset: { lit: 21, order: all, text: "続きの10行だけ" }
      verdict: "2ページ目は10件読み飛ばして次の10件。合計20行分を読む"
    - short: "キーセットで次へ"
      cells:
        offset: { lit: 28, order: all, text: "深くなるほど増える" }
        keyset: { lit: 21, order: all, mark: good, text: "条件で続きから10行" }
      verdict: "前回の最後のキーより後、という条件で続きから10件だけ読む"
    - short: "深いページ"
      cells:
        offset: { lit: 64, order: row, mark: poor, text: "101ページ目で1010行" }
        keyset: { lit: 21, order: all, mark: good, text: "深さによらず10行程度" }
      callout: { value: "1010 対 10", label: "読む行数" }
      verdict: "○ 101ページ目ではOFFSETが1000件読み飛ばす。キーセットは索引があれば深さによらず10件程度"
  summary: "OFFSETは深いページほど読み飛ばしが増える。キーセットは前回の最後のキーから続きを読む。"
tips:
  - "キーセットは任意のページへ飛べない。ページ番号で飛ぶUIならOFFSETと総件数の表示が要る"
  - "並び順の列に索引がないと、どちらの方式でも並び替え自体が重くなる"
  - "OFFSET方式は取得の間に挿入があると行が重複・欠落しうる。キーセットはその影響を受けにくい"
---

## 概要

一覧を1ページ分ずつ取る方法は大きく2つ。先頭から数えて飛ばす`LIMIT ... OFFSET ...`と、前回の最後の行のキーを覚えて「その次から」と条件で絞るキーセット方式。浅いページでは差がないが、深くなるほど読み飛ばしの量が変わる。

## 基礎文法

```sql
-- OFFSET方式: 2ページ目(1ページ2件)
SELECT id, created, title FROM posts
ORDER BY created, id LIMIT 2 OFFSET 2;

-- キーセット方式: 前回の最後が (created='2026-01-01', id=2)
SELECT id, created, title FROM posts
WHERE (created, id) > ('2026-01-01', 2)
ORDER BY created, id LIMIT 2;
```

- どちらの方式でも、並び順は一意でなければならない。同値が並ぶ列だけだと、ページの境目で行が重複・欠落する
- キーセットのタプル比較`(created, id) > (?, ?)`が使えるかは製品による。使えない場合は`created > ? OR (created = ? AND id > ?)`と展開する
- `LIMIT`の書き方は製品で違う場合がある

## つまずきやすい点

- OFFSETは、飛ばす行も一度読んで数える。101ページ目(1ページ10件)では1000件を読み飛ばして10件を返す
- 取得の合間に新しい行が入ると、OFFSET方式では同じ行が次のページにも現れたり、飛ばされたりする
- キーセットは「前回の続き」専用で、任意のページ番号へ直接飛べない。UIの要件で選ぶ

## 実装例(コード)

```sql
CREATE TABLE posts (id INTEGER PRIMARY KEY, created TEXT, title TEXT);
INSERT INTO posts VALUES
  (1, '2026-01-01', 'a'), (2, '2026-01-01', 'b'), (3, '2026-01-01', 'c'),
  (4, '2026-01-02', 'd'), (5, '2026-01-02', 'e');

SELECT id FROM posts ORDER BY created, id LIMIT 2;
-- 1, 2
SELECT id FROM posts ORDER BY created, id LIMIT 2 OFFSET 2;
-- 3, 4
SELECT id FROM posts
WHERE (created, id) > ('2026-01-01', 2)
ORDER BY created, id LIMIT 2;
-- 3, 4
```
