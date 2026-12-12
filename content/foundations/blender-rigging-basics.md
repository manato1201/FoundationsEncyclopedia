---
name: リギング(アーマチュア)の基礎
category: DCC
subcategory: Blender
masteryBadge: next
summary: Blenderでキャラクターに骨組み(アーマチュア)を仕込み、動かせるようにする工程。
operationSteps:
  - label: アーマチュアを追加する
    menuPath: Add > Armature
  - label: ボーンを配置・接続する
    note: 関節ごとにボーンを配置し、親子関係(階層)を設定する
  - label: 自動ウェイトで親子付けする
    note: Armature Deform(自動ウェイト)で親子付けすると、モディファイアと頂点グループが作られ、メッシュがボーンに追従するようになる
  - label: ウェイトペイントで影響範囲を調整する
    menuPath: Weight Paint モード
    note: 関節周辺の不自然な変形を、頂点ごとの影響度を塗って補正する
visual:
  kind: tree
  mode: tree
  question: ボーンの親子関係は、メッシュの動きにどう効く?
  valueLabel: ウェイト(影響度)
  legend:
    - key: done
      label: 追従する
      tone: green
      mark: ✓
  items:
    - id: pelvis
      label: 腰
      note: ルートボーン
    - id: spine
      label: 背骨
      parent: pelvis
    - id: head
      label: 頭
      parent: spine
    - id: upperarm
      label: 上腕
      parent: spine
    - id: forearm
      label: 前腕
      parent: upperarm
    - id: thigh
      label: 太もも
      parent: pelvis
    - id: shin
      label: すね
      parent: thigh
    - id: mesh
      label: メッシュ
      note: アーマチュアモディファイア
      hidden: true
  steps:
    - short: アーマチュア追加
      reveal:
        - pelvis
      focus:
        - pelvis
      verdict: Add > Armature で、骨組みの入れ物を用意する
    - short: ボーン配置
      reveal:
        - spine
        - head
        - upperarm
        - forearm
        - thigh
        - shin
      verdict: 関節ごとにボーンを置き、腰→背骨→頭のように親子関係でつなぐ
    - short: モディファイア
      reveal:
        - mesh
      state:
        mesh: done
      focus:
        - mesh
      verdict: 自動ウェイトで親子付けすると、モディファイアと頂点グループが作られ、メッシュがボーンの動きに追従する
    - short: ウェイト調整
      values:
        upperarm: 肘付近 0.5
        forearm: 手首付近 1.0
      state:
        forearm: done
        upperarm: done
      verdict: ○ 関節付近はウェイトをなだらかに塗り、実際に曲げながら破綻を確かめる
  summary: ボーンの階層が動きの伝わり方を決め、ウェイトが各頂点への影響度を決める。
tips:
  - ボーンのロール(回転の向き)を先に揃えると、ポーズ付けで関節が変な向きに曲がらない。
  - ウェイトは静止ポーズでなく、腕を大きく曲げた状態で確認すると破綻に気づける。
  - リギング前にモデリングを確定させると、頂点移動でウェイトがずれる事故を避けられる。
---

## 概要

Blenderでのリギングは、[Mayaでのジョイント作成とバインド](/foundations/maya-rigging-basics)と同じ発想で、キャラクターに「アーマチュア」(骨組み)を仕込み、メッシュがそれに追従して変形するようにする工程。基本的な流れはDCCツール間で共通しているが、用語や操作手順はツールごとに異なる。

## 操作手順(OperationSteps)

frontmatterの`operationSteps`に記載した4手順が、詳細ページのCSSステップアニメーションと連動して表示されます。

## つまずきやすい点

- ボーンの回転の原点(ロール)を揃えずに配置すると、ポーズを付けた際に関節の曲がる向きが不自然になることがある。あらかじめボーンのロールを整えておくことが後工程の作業効率に直結する
- ウェイトペイントは「関節を実際に動かしながら」確認しないと、静止ポーズでは自然に見えても可動域(腕を大きく曲げた時等)で破綻に気づけないことが多い([Mayaでのジョイント作成とバインド](/foundations/maya-rigging-basics)と共通する注意点)
- アーマチュアモディファイアを追加した後にメッシュの編集モードで頂点を大きく動かすと、ウェイト情報と実際の形状がずれてしまうことがある。基本的にはリギング前にモデリングを完成させておくのが望ましい

## 実装例(コード)

```python
# BlenderのPython APIでボーンの情報を取得する例
import bpy

armature = bpy.data.objects["Armature"]
for bone in armature.pose.bones:
    print(bone.name, bone.rotation_quaternion)
```
