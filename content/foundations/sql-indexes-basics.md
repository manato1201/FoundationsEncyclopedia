---
name: インデックスの基礎
category: プログラミング言語
subcategory: SQL
summary: 本の索引のように、特定の列での検索を高速化するデータベースの補助的なデータ構造。
operationSteps:
  - label: "検索が遅い列を見つける"
    note: "WHEREやJOINでよく使う列を探す"
  - label: "インデックスを作成する"
    note: "CREATE INDEX で、その列に、索引を作る"
  - label: "検索が索引を使う"
    note: "全行を読まず、索引から、目的の行へたどり着く"
  - label: "書き込みの負荷を考える"
    note: "追加・更新のたびに、索引も更新される"
  - label: "実行計画で効いているか確認する"
    note: "EXPLAINで、索引が使われているかを確かめる"
visual:
  kind: tree
  mode: tree
  question: category='IT'の行へ、索引はどうたどり着く?
  legend:
    - key: path
      label: たどる経路
      tone: amber
      mark: →
    - key: hit
      label: 合う行
      tone: green
      mark: ○
  valueLabel: 指す行
  items:
    - id: root
      label: DCC|IT|言語
      tag: B木の根
    - id: dcc
      label: DCC
      parent: root
    - id: it
      label: IT
      parent: root
    - id: lang
      label: 言語
      parent: root
    - id: r1
      label: 行1
      parent: it
    - id: r4
      label: 行4
      parent: it
    - id: r6
      label: 行6
      parent: it
  steps:
    - short: 遅い列を見つける
      values:
        root: 索引なし
      verdict: WHERE category='IT'が多い。全行を読む全表スキャンになっている
    - short: 索引を作成
      reveal:
        - root
        - dcc
        - it
        - lang
      values:
        root: 並べ替え済み
      verdict: CREATE INDEXでcategoryを並べ替えたB木の索引を作る
    - short: 索引を使う
      reveal:
        - r1
        - r4
        - r6
      state:
        root: path
        it: path
        r1: hit
        r4: hit
        r6: hit
      focus:
        - it
      callout:
        value: 合う 3 行
      verdict: ○ 根からITへ降りて、合う3行へ直接たどり着く
    - short: 書き込み負荷
      values:
        it: 新行も差し込む
      focus:
        - it
      verdict: △ 行を足すたび索引も更新する。索引が多いほど書き込みは重い
    - short: EXPLAINで確認
      state:
        root: hit
        it: hit
      verdict: EXPLAINで索引が使われているか確かめる。使われなければ全表スキャンのまま
  summary: 多くの索引は並べ替え済みのB木。検索は速くなるが、書き込みのたびに更新が要る。
tips:
  - 索引を作ったらEXPLAINで実際に使われているか確かめる。関数を列に当てると使われないことがある
  - 複合インデックスは列の順序が効くので、先頭の列で検索する形になっているか確かめる
  - 書き込みが多いテーブルでは、索引を増やす前に更新コストとの釣り合いを考えるとよい
---

## 概要

インデックスは、テーブルの特定の列(または列の組み合わせ)に対する検索を高速化するための補助的なデータ構造。索引がない本を最初から最後まで読んで探す(全表スキャン)代わりに、索引を引いてすぐに目的のページにたどり着けるのと同じ発想。

## 基礎文法

```sql
CREATE INDEX idx_entries_category ON foundations_entries (category);

-- このインデックスがあると、以下のようなWHERE句が高速化される
SELECT * FROM foundations_entries WHERE category = 'IT知識';
```

- 多くのデータベースは、B木(バランス木)というデータ構造でインデックスを実装しており、[二分木の基礎](/foundations/binary-tree-basics)で扱う考え方の実務での応用にあたる

## つまずきやすい点

- インデックスは検索を速くする代わりに、書き込み(INSERT/UPDATE/DELETE)のたびにインデックス自体も更新するコストがかかる。読み取りが多く書き込みが少ないテーブルには効果的だが、書き込みが頻繁なテーブルに無闇にインデックスを増やすと、逆に全体のパフォーマンスが落ちることがある
- 複数列のインデックス(複合インデックス)は、列の順序が重要。`(category, subcategory)`の順で作ったインデックスは`category`単体の検索には有効だが、`subcategory`単体の検索には効かないことが多い
- インデックスを作っても、`WHERE`句の書き方(関数を列に適用している等)によってはデータベースがインデックスを使わず全表スキャンにフォールバックすることがある。実際に使われているかは`EXPLAIN`のようなクエリ実行計画の確認コマンドで検証する必要がある

## 実装例(コード)

```sql
-- クエリがインデックスを使っているか確認する(PostgreSQL/MySQLの例)
EXPLAIN SELECT * FROM foundations_entries WHERE category = 'IT知識';
```
