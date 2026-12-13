---
name: "ビュー(VIEW)の基礎"
category: プログラミング言語
subcategory: SQL
summary: "SELECTに名前を付けて表のように使えるようにする仕組み。データ自体は持たず、読むたびに元の表を見る。"
operationSteps:
  - label: "よく使うSELECTを決める"
    note: "食品だけを取り出す問い合わせ"
  - label: "CREATE VIEWで名前を付ける"
    note: "food_items という名前で保存する"
  - label: "表のように読む"
    note: "FROM food_items で2行が返る"
  - label: "元の表を更新する"
    note: "apple の price を200から250に変える"
  - label: "もう一度読んで確認する"
    note: "ビューにも250が映る。実体は元の表"
visual:
  kind: nodes
  question: "ビューはデータを持たずに、どうやって答える?"
  legend:
    - { key: live, label: "最新の値が見える", tone: green, mark: "○" }
  nodes:
    - { id: items, label: "items 表", col: 0, tag: "実データ", outputs: ["行"] }
    - { id: view, label: "food_items", col: 1, tag: "VIEW", inputs: ["SELECT"], outputs: ["結果"] }
    - { id: query, label: "問い合わせ", col: 2, tag: "SELECT", inputs: ["FROM"] }
  edges:
    - { id: e1, from: "items.行", to: "view.SELECT", label: "食品だけ" }
    - { id: e2, from: "view.結果", to: "query.FROM" }
  steps:
    - short: SELECTを決める
      show: [items]
      values: { "items.行": "3行" }
      verdict: "items 3行のうち、食品は apple と milk の2行"
    - short: 名前を付ける
      show: [view]
      connect: [e1]
      verdict: "CREATE VIEW food_items AS SELECT ... で問い合わせに名前を付ける"
    - short: 表のように読む
      show: [query]
      connect: [e2]
      flow: [e1, e2]
      values: { "view.結果": "2行" }
      verdict: "SELECT * FROM food_items で apple 200 と milk が返る"
    - short: 元を更新する
      values: { "items.行": "apple 250" }
      focus: [items]
      verdict: "元の表で apple の price を200から250に更新する"
    - short: 確認する
      flow: [e1, e2]
      state: { view: live }
      values: { "view.結果": "apple 250" }
      verdict: "○ ビューにも250が映る。保存されているのは問い合わせで、データは元の表"
  summary: "ビューは名前付きのSELECT。データは持たず、読むたびに元の表の最新が見える。"
tips:
  - "列を絞ったビューを公開すると、元の表の見せたくない列を隠せる。権限設計と組み合わせる"
  - "結果を実体として保存するマテリアライズドビューは別物で、更新のタイミングを設計する必要がある"
  - "ビュー越しの更新可否は形による。集計や結合を含むビューは多くの製品で更新できない"
---

## 概要

ビューは、`SELECT`文に名前を付けて保存し、表のように`FROM`に書けるようにする仕組み。保存されるのは問い合わせの定義だけで、行データは持たない。読むたびに元の表に対して問い合わせが実行されるため、元の更新はそのまま映る。

## 基礎文法

```sql
CREATE VIEW food_items AS
SELECT id, name, price FROM items WHERE category = '食品';

SELECT id, name, price FROM food_items ORDER BY id;
DROP VIEW food_items;
```

- 定義の変更は、多くの製品で`CREATE OR REPLACE VIEW`か、消して作り直す
- ビューの上にさらにビューを重ねることもできるが、深くすると実行計画が読みにくくなる
- 結果を実体として保存する「マテリアライズドビュー」は別機能で、対応製品と更新方法が限られる

## つまずきやすい点

- 「ビューを作れば速くなる」は誤解。実行される問い合わせは同じで、速さは元の表の索引などで決まる
- ビュー越しに`INSERT`や`UPDATE`できるかは、定義の形と製品による。単純な1表のビューでも条件がある
- 元の表の列名を変えると、ビューが壊れることがある。列の変更時は依存するビューを確認する

## 実装例(コード)

```sql
CREATE TABLE items (id INTEGER, name TEXT, price INTEGER, category TEXT);
INSERT INTO items VALUES
  (1, 'red pen', 100, '文具'), (4, 'apple', 200, '食品'),
  (5, 'milk', NULL, '食品');

CREATE VIEW food_items AS
SELECT id, name, price FROM items WHERE category = '食品';

SELECT id, name, price FROM food_items ORDER BY id;
-- 4|apple|200, 5|milk|

UPDATE items SET price = 250 WHERE id = 4;
SELECT id, name, price FROM food_items ORDER BY id;
-- 4|apple|250, 5|milk|   (元の更新がそのまま映る)
```
