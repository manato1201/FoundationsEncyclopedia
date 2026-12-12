---
name: "KineFXの基礎(Houdini)"
category: DCC
subcategory: "Houdini"
summary: "KineFXは、骨(ジョイント)を点と線として扱い、リグやアニメーションを手続き的に作る仕組み。"
operationSteps:
  - label: "骨の構造を作る"
    note: "骨を、ジオメトリ(点と線)として作る、または、読み込む"
  - label: "ノードで骨を編集する"
    note: "ノードで、骨の位置や階層を、手続き的に変える"
  - label: "リグを組む"
    note: "動かすための仕組み(IKなど)を、ノードで組む"
  - label: "モーションを適用する"
    note: "アニメーションを、骨に適用する"
  - label: "メッシュと結びつけて確認する"
    note: "メッシュをバインドして、変形を確かめる"
visual:
  kind: graph
  question: 骨を点と線で持つと、ポーズはどう変わる?
  directed: true
  legend:
    - key: bone
      label: 骨(ジョイント)
      tone: blue
      mark: 骨
    - key: moved
      label: 動いた骨
      tone: amber
      mark: 動
    - key: mesh
      label: バインド確認済みの部位
      tone: green
      mark: 面
  nodes:
    - id: hip
      label: 腰
      x: 50
      'y': 55
    - id: chest
      label: 胸
      x: 50
      'y': 38
    - id: head
      label: 頭
      x: 50
      'y': 20
    - id: armL
      label: 左腕
      x: 30
      'y': 35
    - id: armR
      label: 右腕
      x: 70
      'y': 35
    - id: legL
      label: 左脚
      x: 40
      'y': 82
    - id: legR
      label: 右脚
      x: 60
      'y': 82
    - id: handR
      label: 右手
      x: 88
      'y': 28
  edges:
    - from: hip
      to: chest
    - from: chest
      to: head
    - from: chest
      to: armL
    - from: chest
      to: armR
    - from: hip
      to: legL
    - from: hip
      to: legR
    - from: armR
      to: handR
  steps:
    - short: 骨を作る
      verdict: ○ 骨を点と線のジオメトリとして作る。腰が根になる
      nodes:
        hip: bone
        chest: bone
        head: bone
        armL: bone
        armR: bone
        legL: bone
        legR: bone
        handR: bone
      focus:
        - hip
    - short: ノードで編集
      verdict: ○ 階層や位置をノードで手続き的に変えられる
      focus:
        - chest
        - armL
        - armR
    - short: リグを組む
      verdict: ○ IKなど、骨を動かす仕組みをノードで組む
      nodes:
        armR: moved
      focus:
        - armR
    - short: モーション適用
      verdict: ○ 右腕を上げる動きを適用する。子も一緒についてくる
      nodes:
        armR: moved
        handR: moved
      notes:
        armR: 挙手
        handR: 子の右手も一緒
      focus:
        - armR
    - short: バインド確認
      verdict: ○ メッシュを結びつけ、骨の動きで面が変形するか見る
      nodes:
        hip: mesh
        chest: mesh
        legL: mesh
        legR: mesh
      focus:
        - hip
        - chest
  summary: KineFXは骨をジオメトリとして扱い、リグとモーションをノードで組む。
tips:
  - 動きが対応しない場合は、骨の名前と階層が元と合っているか確かめる
  - まず骨だけの動きを確かめてからメッシュをバインドすると、原因を切り分けやすい
  - 別の骨格へ移す場合は、名前の対応表を先に整えておくとよい
---

## 概要

**KineFX**は、Houdiniで、骨(ジョイント)を**点と線のジオメトリとして扱う**仕組み。リグやアニメーションを、ノードで手続き的に作れる。モーションの再利用や、リターゲット(別の骨格へ動きを移す)などにも使う。

## 基礎文法

| 要素 | 役割 |
| --- | --- |
| スケルトン | 骨を表すジオメトリ |
| リグ | 骨を動かす仕組み |
| リターゲット | 動きを、別の骨格へ移す |

## つまずきやすい点

- 骨の名前や階層が違うと、動きの対応がうまくいかない。命名を整える
- 機能の構成は、バージョンで変わる場合がある。使っている版の説明を確認する
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```text
# 流れの目安
スケルトン → 編集 → リグ → モーション → メッシュのバインド
```
