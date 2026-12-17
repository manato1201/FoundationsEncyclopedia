---
name: Material Parameter Collectionの基礎
category: ツール別
subcategory: UnrealEngine
summary: 複数のマテリアルで共有する値を1か所にまとめ、風の強さや時間帯のような全体の変化を一括で反映する。
operationSteps:
  - label: "コレクションを作る"
    note: "共有したい値を入れるMaterial Parameter Collectionアセットを作る"
  - label: "パラメーターを登録する"
    note: "スカラー(数値)やベクター(色など)に名前を付けて登録する"
  - label: "マテリアルから参照する"
    note: "各マテリアルにCollection Parameterノードを置き、値を読み取る"
  - label: "値を書き換える"
    note: "BlueprintやC++からコレクションの値を変更する"
  - label: "全マテリアルへ反映される"
    note: "参照しているすべてのマテリアルが、同じ新しい値で描かれる"
visual:
  kind: nodes
  question: "風の強さを1か所変えると、木も草も旗も一緒に揺れ方が変わるのはなぜ?"
  legend:
    - { key: updated, label: "新しい値で描画", tone: green, mark: "新" }
  nodes:
    - { id: collection, label: "風コレクション", col: 0, tag: "COLLECTION", tone: violet, inputs: [値の設定], outputs: [WindStrength] }
    - { id: setter, label: "値を設定", col: 0, row: 1, tag: "BLUEPRINT", tone: amber, outputs: [実行] }
    - { id: tree, label: "木のマテリアル", col: 1, tag: "MATERIAL", tone: green, inputs: [WindStrength] }
    - { id: grass, label: "草のマテリアル", col: 1, row: 1, tag: "MATERIAL", tone: green, inputs: [WindStrength] }
    - { id: flag, label: "旗のマテリアル", col: 1, row: 2, tag: "MATERIAL", tone: green, inputs: [WindStrength] }
  edges:
    - { id: e0, from: "setter.実行", to: "collection.値の設定" }
    - { id: e1, from: "collection.WindStrength", to: "tree.WindStrength" }
    - { id: e2, from: "collection.WindStrength", to: "grass.WindStrength" }
    - { id: e3, from: "collection.WindStrength", to: "flag.WindStrength" }
  steps:
    - show: [collection]
      short: "コレクション"
      verdict: "共有する値を入れるコレクションを作る。パラメーターの登録は次の段"
    - show: [collection]
      values: { "collection.WindStrength": "0.2" }
      short: "登録"
      verdict: "スカラーやベクターに名前を付けて登録する。名前が参照の鍵になる"
    - show: [tree, grass, flag]
      connect: [e1, e2, e3]
      flow: [e1, e2, e3]
      short: "マテリアル参照"
      verdict: "木・草・旗の各マテリアルが、同じWindStrengthを読み取る"
    - show: [setter]
      values: { "collection.WindStrength": "0.2 → 1.0" }
      connect: [e0]
      flow: [e0, e1, e2, e3]
      short: "値を変更"
      verdict: "Blueprintからコレクションの値を0.2から1.0へ書き換える"
    - flow: [e1, e2, e3]
      state: { tree: updated, grass: updated, flag: updated }
      short: "一括反映"
      verdict: "○ 参照する全マテリアルが新しい値で描かれ、全部の揺れが強くなる"
  summary: "全体で共有する値はコレクションに1つ置き、各マテリアルはそれを参照する。変更は1か所で済む。"
tips:
  - 個体ごとに違う値はコレクションではなくマテリアルインスタンスの担当か確かめる
  - 値が反映されないときは、パラメーター名の綴りと参照先コレクションを確かめる
  - 時間帯や天候のような全体の状態を共有する用途から検討するとよい
---

## 概要

**Material Parameter Collection**は、複数のマテリアルで共有する値をまとめたアセット。風の強さ、時間帯の色、濡れ具合のように「世界全体で1つの値」を、各マテリアルが参照する。値を1か所変えるだけで、参照するすべてのマテリアルに反映される。

## 基礎文法

| 要素 | 役割 |
| --- | --- |
| Scalar Parameter | 数値1つの共有値(風の強さなど) |
| Vector Parameter | 色などの4成分の共有値(夕焼けの色など) |
| Collection Parameterノード | マテリアル側で共有値を読み取るノード |
| Set Scalar/Vector Parameter Value | Blueprint・C++から値を書き換える |

[マテリアルインスタンス](/foundations/unreal-material-instance-basics)が「個体ごとの違い」を作るのに対し、コレクションは「全体で同じ値」を配る。役割が逆向きである点が使い分けの軸になる。

## つまずきやすい点

- 個体ごとに変えたい値をコレクションに入れると、全個体が一緒に変わってしまう。個体の違いはマテリアルインスタンス、全体の状態はコレクションと分ける
- よくある誤解は「マテリアルごとに値を設定し直す必要がある」こと。参照さえ張ってあれば、変更はコレクション側の1か所で済む
- パラメーター名の綴りが違うと、値は届かず初期値のまま描かれる。名前は正確に合わせる
- 値を毎フレーム大きく変える使い方も可能だが、全体へ効くため影響範囲を意識する

## 実装例(コード)

```cpp
#include "Kismet/KismetMaterialLibrary.h"

// コレクションのスカラー値を書き換える。参照する全マテリアルへ反映される
UKismetMaterialLibrary::SetScalarParameterValue(
    this, WindCollection, TEXT("WindStrength"), 1.0f);
```

## まとめ

全体で共有する値はMaterial Parameter Collectionに置き、各マテリアルは参照するだけにする。変更点が1か所に集まり、天候や時間帯のような全体の変化を扱いやすくなる。
