---
name: "OLTPとOLAPの違い"
category: IT知識
subcategory: "データベース"
summary: "日々の取引を処理するデータベース(OLTP)と、大量のデータを集計・分析するデータベース(OLAP)の違い。"
claim: "OLTPは小さな更新をたくさん、OLAPは大量のデータの集計を行う。"
operationSteps:
  - label: "用途を確認する"
    note: "取引を記録したいのか、データを集めて分析したいのかを分ける"
  - label: "OLTP: 日々の処理を受け持つ"
    note: "注文・決済など、少量のデータを、素早く読み書きする"
  - label: "データを集めて移す"
    note: "OLTPのデータを、定期的に分析用の場所へ集める"
  - label: "OLAP: 集計・分析を受け持つ"
    note: "大量のデータを、まとめて読んで、集計する。更新は少ない"
  - label: "目的に合う構成を選ぶ"
    note: "処理の性質が違うため、別々のシステムとして用意する場合が多い"
quiz:
  - question: "大量のデータをまとめて集計・分析する用途に向くのはどれか"
    choices:
      - "OLAP"
      - "OLTP"
      - "どちらも向かない"
    answer: 0
    explanation: "OLAPは、分析のために、大量のデータを集計することに向く。"
visual:
  kind: compare
  question: 注文の記録と月次集計は、同じデータベースで受ける?
  columns:
    - id: oltp
      label: OLTP
      tag: 取引処理
      tone: blue
      units:
        count: 12
        cols: 4
        label: 小さな読み書きの件数
    - id: olap
      label: OLAP
      tag: 分析処理
      tone: violet
      units:
        count: 12
        cols: 4
        label: 集計で読むデータ量
  steps:
    - short: 用途を分ける
      cells:
        oltp:
          lit: 3
          order: row
          text: 注文・決済を記録する
        olap:
          lit: 3
          order: row
          text: 売上を集計・分析する
      verdict: 取引を記録したいのか、集めて分析したいのかを先に分ける
    - short: OLTPの仕事
      cells:
        oltp:
          lit: 12
          order: all
          mark: good
          text: 少量の更新を大量に
          note: 在庫を1件ずつ減らす
        olap:
          lit: 0
          order: row
          text: ここでは受けない
      verdict: ○ OLTPは小さな読み書きを素早く大量にこなす
    - short: データを移す
      cells:
        oltp:
          lit: 12
          order: all
          text: 日々の取引がたまる
        olap:
          lit: 6
          order: row
          text: 定期的に集めて取り込む
          note: 形式と時点をそろえる
      verdict: OLTPのデータを、分析用の場所へ定期的に集める
    - short: OLAPの仕事
      cells:
        oltp:
          lit: 3
          order: row
          mark: poor
          text: 重い集計は日々の処理を遅くする
        olap:
          lit: 12
          order: all
          mark: good
          text: 大量データをまとめて集計
          note: 月次売上・傾向の分析
      verdict: ○ OLAPは大量のデータをまとめて読む。更新は少なく、取り込みが中心
    - short: 構成を選ぶ
      cells:
        oltp:
          lit: 12
          order: all
          mark: good
          text: 取引専用に用意
        olap:
          lit: 12
          order: all
          mark: good
          text: 分析専用に用意
      verdict: 性質が違うため、別々のシステムとして用意する場合が多い
  summary:
    columns:
      - OLTP
      - OLAP
    rows:
      - label: 主な処理
        cells:
          - 少量の読み書きを大量に
          - 大量データの集計
      - label: 更新
        cells:
          - 多い
          - 少ない(まとめて取り込む)
      - label: 例
        cells:
          - 注文・決済・在庫
          - 月次集計・傾向分析
    note: 分析の重い集計を取引用DBに直接かけると、日々の処理が遅くなる
tips:
  - 集計クエリを本番の取引用DBで試す前に、読み取り専用の複製や分析用へ逃がせないか考える
  - データを移すときは時点の切り方をそろえ、月次集計が日々の数字と合うか照合する
  - どちらにも向く万能品を探すより、用途ごとに分けた場合の運用コストと比較する
---

## 概要

**OLTP**(Online Transaction Processing)は、注文や決済のような、日々の**取引を処理**するデータベース。**OLAP**(Online Analytical Processing)は、蓄積した大量のデータを**集計・分析**するデータベース。性質が違うため、別々に用意することが多い。

## 基礎文法

| 項目 | OLTP | OLAP |
| --- | --- | --- |
| 主な処理 | 少量の読み書きを大量に | 大量のデータの集計 |
| 更新 | 多い | 少ない(まとめて取り込む) |
| 例 | 注文・決済・在庫の更新 | 売上の月次集計・傾向の分析 |

## つまずきやすい点

- 分析のための重い集計を、取引用のデータベースに直接かけると、日々の処理が遅くなる
- データを集めるときに、形式や時点がそろっていないと、分析結果がずれる
- どちらにも向く万能のデータベースは少ない。用途ごとに選ぶ

## 実装例(コード)

```sql
-- OLTP的な処理: 1件の更新
UPDATE stock SET count = count - 1 WHERE item_id = 10;

-- OLAP的な処理: 大量のデータの集計
SELECT month, SUM(amount) FROM sales GROUP BY month;
```
