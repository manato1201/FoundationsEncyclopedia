---
name: リレーショナルDBとNoSQLの違い
category: IT知識
subcategory: データベース
masteryBadge: done
summary: 表形式で厳格なスキーマを持つRDBと、柔軟な形式でスケールしやすさを重視するNoSQLの設計思想の違い。
operationSteps:
  - label: データの構造を検討する
    note: 厳格な表形式か、柔軟なドキュメント形式かを考える
  - label: 整合性の要求を検討する
    note: 強い整合性(ACID)が必要かどうかを見極める
  - label: スケールの方向を検討する
    note: 垂直スケール中心か、水平スケールが必要かを考える
  - label: 要件に合わせて選ぶ
    note: 在庫管理等はRDB、大量書き込みが必要な用途はNoSQLが向くことが多い
visual:
  kind: compare
  question: 在庫管理と大量の書き込み、どちらにどちらを選ぶ?
  columns:
    - id: rdb
      label: RDB
      tag: 表と厳格なスキーマ
      tone: blue
      units:
        count: 12
        cols: 3
        label: 表のマス(列はそろう)
    - id: nosql
      label: NoSQL
      tag: 柔軟な形式
      tone: green
      units:
        count: 5
        cols: 1
        label: ドキュメント(形は自由)
  steps:
    - short: 構造を検討
      cells:
        rdb:
          lit: 12
          order: all
          text: id・name・emailの列がそろう
          note: 厳格なスキーマ
        nosql:
          lit: 3
          order: row
          text: preferencesをネストして保存
          note: 形を変えやすい
      verdict: 表形式に収まるか、柔軟なドキュメント形式が要るかを見る
    - short: 整合性を検討
      cells:
        rdb:
          lit: 12
          order: all
          mark: good
          text: ACIDトランザクションで整合性を守りやすい
          note: 在庫・決済向き
        nosql:
          lit: 3
          order: row
          mark: fair
          text: 結果整合性のものもある
          note: 一時的に古い値が見える
      verdict: 複数の表にまたがる強い整合性が要るかを見極める
    - short: スケールを検討
      cells:
        rdb:
          lit: 12
          order: all
          mark: fair
          text: 垂直スケールが中心
          note: 1台を強くする
        nosql:
          lit: 5
          order: row
          mark: good
          text: 水平スケールしやすい
          note: 台数を増やす
      verdict: 書き込み量を台数で受けたいなら、水平方向の伸ばしやすさが効く
    - short: 要件で選ぶ
      cells:
        rdb:
          lit: 12
          order: all
          mark: good
          text: 在庫管理・決済はこちら
        nosql:
          lit: 5
          order: row
          mark: good
          text: 大量書き込み・形が変わるはこちら
      verdict: ○ 新しい方が優れているのではなく、要件に合わせた適材適所で選ぶ
  summary:
    columns:
      - RDB
      - NoSQL
    rows:
      - label: 構造
        cells:
          - 厳格な表形式
          - 柔軟なドキュメント等
      - label: 整合性
        cells:
          - ○ ACIDで守りやすい
          - △ 結果整合性の場合あり
      - label: スケール
        cells:
          - △ 垂直が中心
          - ○ 水平に伸ばしやすい
    note: JOINが無い・制限されるNoSQLに、正規化した設計をそのまま持ち込まない
tips:
  - 選ぶ前に、実際に発行するクエリを書き出して、JOINなしで引ける形か確かめる
  - 結果整合性を許容できる画面と、できない画面を分けてから採用を決める
  - スキーマが柔軟でも、アプリ側で形の検証を持たないと壊れたデータがたまる
---

## 概要

リレーショナルデータベース(RDB、MySQL/PostgreSQL等)は、[正規化](/foundations/sql-normalization-basics)された表(テーブル)の集まりとしてデータを扱い、厳格なスキーマとACID特性([トランザクションの基礎](/foundations/database-transaction-basics))を重視する。NoSQLは、ドキュメント指向(MongoDB等)、キーバリュー型(Redis等)、カラム指向など多様な形式を持ち、柔軟なスキーマと水平方向のスケールしやすさを重視する傾向がある。

## 基礎文法

```sql
-- RDB: 厳格なスキーマに沿った行として保存される
INSERT INTO users (id, name, email) VALUES (1, 'Alice', 'alice@example.com');
```

```javascript
// NoSQL(ドキュメント指向)の例: JSONに近い柔軟な構造でそのまま保存できる
db.users.insertOne({
  name: "Alice",
  email: "alice@example.com",
  preferences: { theme: "dark", notifications: true }, // ネストした構造も自然に扱える
});
```

## つまずきやすい点

- 「NoSQLの方が新しくて優れている」という単純な優劣ではなく、要件によって適材適所がある。複数のエンティティ間で強い整合性(在庫管理、決済処理等)が必要な場合はRDBが向き、スキーマが頻繁に変わる・大量の書き込みを水平にスケールさせたい場合はNoSQLが向くことが多い
- NoSQLはJOINに相当する機能を持たない、または制限があることが多い。RDBの感覚で正規化した設計をNoSQLにそのまま持ち込むと、複数回のクエリが必要になったり、非効率なデータ構造になったりすることがある
- 一部のNoSQLは「結果整合性」(更新が全ノードに反映されるまでにタイムラグがあり、一時的に古いデータが読めることを許容するモデル)を採用している。強い一貫性を前提にした設計のままNoSQLに移行すると、予期しないデータの不整合に遭遇することがある

## 実装例(コード)

このエントリはデータベースの分類比較が主題のため、コード例の代わりに上記の比較で違いを整理しています。
