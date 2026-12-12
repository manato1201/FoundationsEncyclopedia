---
name: シャーディングの基礎
category: IT知識
subcategory: データベース
masteryBadge: advanced
summary: 1台のデータベースに収まりきらない規模のデータを、複数台に水平分割して保持する手法。
operationSteps:
  - label: シャードキーを決める
    note: ユーザーID等、どの基準でデータを分割するかを決める
  - label: キーに応じてシャードを計算する
    menuPath: "user_id % シャード数"
  - label: 各シャードへデータを分散配置する
    note: 異なるデータが複数台のサーバーに分かれて保存される
  - label: クロスシャードクエリはアプリ側で統合する
    note: 複数シャードにまたがる集計は、単純なJOINでは実行できない
visual:
  kind: zones
  question: ユーザー9人は、user_id % 3 でどのシャードに分かれる?
  legend:
    - key: r0
      label: 余り0
      tone: blue
      mark: '0'
    - key: r1
      label: 余り1
      tone: green
      mark: '1'
    - key: r2
      label: 余り2
      tone: violet
      mark: '2'
    - key: cross
      label: またがる集計
      tone: pink
      mark: ×
  zones:
    - id: in
      label: 入口
      note: シャードキーを計算する
    - id: s0
      label: シャード0
      note: 別のサーバー
    - id: s1
      label: シャード1
      note: 別のサーバー
    - id: s2
      label: シャード2
      note: 別のサーバー
  items:
    - id: u1
      label: user1
    - id: u2
      label: user2
    - id: u3
      label: user3
    - id: u4
      label: user4
    - id: u5
      label: user5
    - id: u6
      label: user6
    - id: u7
      label: user7
    - id: u8
      label: user8
    - id: u9
      label: user9
    - id: agg
      label: 全員の集計
  steps:
    - short: キーを決める
      place:
        u1: in
        u2: in
        u3: in
        u4: in
        u5: in
        u6: in
        u7: in
        u8: in
        u9: in
      verdict: 分割の基準はuser_id。キーの選び方で偏り方が決まる
    - short: 余りを計算
      state:
        u3: r0
        u6: r0
        u9: r0
        u1: r1
        u4: r1
        u7: r1
        u2: r2
        u5: r2
        u8: r2
      verdict: user_id % 3 の余りで行き先が決まる。余り0・1・2が3人ずつ
    - short: 分散配置
      place:
        u3: s0
        u6: s0
        u9: s0
        u1: s1
        u4: s1
        u7: s1
        u2: s2
        u5: s2
        u8: s2
      zoneFocus:
        - s0
        - s1
        - s2
      verdict: ○ 異なるデータが3台に分かれる。複製を持つレプリケーションとは逆の分け方
    - short: またがる集計
      place:
        agg: in
      state:
        agg: cross
      highlight:
        - agg
      verdict: × 全員の集計は1台のJOINで済まず、各シャードへ聞いてアプリ側で統合する
  summary: シャードキーでデータを複数台に分けて持つ。偏り(ホットスポット)と、またがるクエリの統合コストが代償になる。
tips:
  - キーは将来のアクセスの偏りまで想像して選び、特定の値に集中する列を避ける
  - シャード数を後から変えると再配置が大仕事になるため、増やす手順を最初に決めておく
  - またがる集計が頻繁に要るなら、集計用の別の場所へデータを集める設計を併せて考える
---

## 概要

シャーディング(水平分割)は、巨大なテーブルのデータを、あるルール(シャードキー)に基づいて複数のデータベースサーバーに分散配置する手法。[レプリケーション](/foundations/database-replication-basics)が「同じデータの複製を複数台に持つ」のに対し、シャーディングは「異なるデータを複数台に分けて持つ」という違いがある。

## 基礎文法

```
ユーザーID % シャード数 でどのシャードに保存するか決める例:

ユーザーID 3, 6, 9, ... → シャード0
ユーザーID 1, 4, 7, ... → シャード1
ユーザーID 2, 5, 8, ... → シャード2
```

- シャードキーの選び方(ユーザーID、地域、日付等)によって、負荷の分散のされ方や、後述のクロスシャードクエリの発生頻度が大きく変わる

## つまずきやすい点

- 異なるシャードにまたがるデータを結合するクエリ(クロスシャードクエリ、例えば「ユーザーAとユーザーBの注文を比較する」)は、単一のデータベースでのJOINのようには実行できず、アプリケーション側で複数のシャードに個別にクエリを投げて結果を統合する必要が生じる
- シャードキーの選択を誤ると、特定のシャードにデータやアクセスが偏る「ホットスポット」が発生し、シャーディングによる負荷分散の効果が薄れることがある
- 一度決めたシャーディングの方式(シャード数、シャードキー)を後から変更するのは、既存データの大規模な再配置を伴う非常にコストの高い作業になる。将来のデータ量の見積もりを含めて、初期設計の時点で慎重な検討が必要になる

## 実装例(コード)

```python
# シャードキーからシャード番号を決定する簡単な例
def get_shard(user_id: int, shard_count: int) -> int:
    return user_id % shard_count
```
