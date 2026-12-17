---
name: ボーンコンストレイントとIKの基礎(Blender)
category: DCC
subcategory: Blender
summary: ボーンの動きに規則を与えるコンストレイントと、末端を引くと関節が曲がるIKの考え方。
operationSteps:
  - label: FKで曲がる骨組みを用意する
    note: 太もも・すね・足のように、親子関係で連なるボーンを用意する
  - label: IKターゲットを作る
    note: 足の位置を決めるための、変形には使わないコントロールボーンを用意する
  - label: IKコンストレイントを設定する
    note: すねのボーンへIKを追加し、ターゲットとチェーンの長さを指定する
  - label: ポールターゲットで向きを決める
    note: 膝が向く方向を、別のコントロールで指定してねじれを防ぐ
  - label: 制限と影響度を調整する
    note: IK制限(ボーンのIK Limits)などで可動域を絞り、影響度で効き具合を調整する
visual:
  kind: graph
  question: 足先を動かすと、膝はどう決まる?
  directed: true
  legend:
    - { key: fk, label: FKの連なり, tone: cyan, mark: F }
    - { key: ik, label: IKで解かれる, tone: green, mark: I }
    - { key: ctrl, label: コントロール, tone: amber, mark: C }
  nodes:
    - { id: hip, label: 腰, x: 8, y: 30 }
    - { id: thigh, label: 太もも, x: 32, y: 30 }
    - { id: shin, label: すね, x: 56, y: 55 }
    - { id: foot, label: 足, x: 80, y: 80 }
    - { id: target, label: IK目標, x: 80, y: 30 }
    - { id: pole, label: 膝の向き, x: 32, y: 80 }
  edges:
    - { from: hip, to: thigh }
    - { from: thigh, to: shin }
    - { from: shin, to: foot }
    - { from: target, to: shin }
    - { from: pole, to: thigh }
  steps:
    - short: FKの骨組み
      nodes: { hip: fk, thigh: fk, shin: fk, foot: fk }
      verdict: まず親子関係の連なりを用意する。この時点では各関節を回して曲げるFK
    - short: ターゲット作成
      nodes: { target: ctrl }
      focus: [target]
      verdict: 足の置き場所を決めるコントロールボーンを用意する
    - short: IK設定
      nodes: { thigh: ik, shin: ik }
      edges: { "target>shin": ik }
      verdict: すねへIKを付け、チェーン長で太ももまでを解く範囲にする
    - short: 膝の向き
      nodes: { pole: ctrl }
      edges: { "pole>thigh": ctrl }
      verdict: ポールターゲットで膝の向く方向を指定し、裏返りを防ぐ
    - short: 制限を調整
      nodes: { thigh: ik, shin: ik }
      verdict: ○ 足先を引けば膝が自動で曲がる。可動域の制限で不自然な曲がりを抑える
  summary: IKは末端の目標から関節の曲がりを逆算し、ポールで曲がる向きを決める。
tips:
  - IKターゲットは変形用ボーンと分け、コントロール専用にすると管理しやすい
  - 膝が裏返るときは、ポールターゲットの位置とボーンの初期の曲がりを確認する
  - 影響度を下げるとFKとIKの中間の動きにでき、切り替えの補助になる
---

## 概要

**コンストレイント**は、ボーンやオブジェクトの動きに規則を与える仕組み。位置をコピーする、回転を制限する、特定の対象を向き続ける、といった規則を重ねて、操作しやすいリグを作る。

代表例が**IK(インバースキネマティクス)**。通常のFKでは肩→肘→手首の順に各関節を回して手の位置を決めるが、IKでは逆に、手首の目標位置を与えると肘の曲がりが自動で計算される。足を地面に固定したまま腰を動かす、といった動きはIKが得意。

## 具体例

脚のリグでは、すねのボーンにIKコンストレイントを付け、チェーンの長さを2(すねと太もも)にし、足元のコントロールボーンをターゲットにする。コントロールを動かすと、太ももとすねが目標へ届くよう曲がる。膝の向く方向は**ポールターゲット**で指定し、膝が後ろへ裏返る事故を防ぐ。

他のコンストレイントも組み合わせる。Copy Rotationでコントロールの回転を変形ボーンへ写す、IK制限で肘や膝が逆向きに曲がらないよう制限する、Child Ofで物を持ち替える、といった使い分けがある。コンストレイントは上から順に評価されるため、並び順も結果に影響する。

## よくある誤解・つまずきやすい点

- IKは万能ではなく、腕を大きく振る動きなどはFKの方が自然な軌道を作りやすい。実務ではFKとIKを切り替えられるリグが多い
- 初期ポーズで膝がまっすぐ伸び切っていると、IKが曲がる向きを判断できず、がくっと裏返ることがある。わずかに曲げた初期形状にしておく
- ターゲットやポールに変形用ボーンを流用すると、依存関係が循環して動きが壊れることがある。コントロールは分ける
- 影響度(Influence)を1未満にすると規則が部分的に効く。切り替えアニメーションでは、この値をキーで動かす

## 実装例(コード)

コンストレイントの一覧はPythonからも確認できる。

```python
import bpy

armature = bpy.data.objects["Armature"]
for pose_bone in armature.pose.bones:
    for constraint in pose_bone.constraints:
        print(pose_bone.name, constraint.type, constraint.influence)
```

## まとめ

コンストレイントは「動きの規則」をボーンへ与える仕組みで、IKはその代表。末端の目標とポールによる向き指定、可動域の制限を組み合わせると、少ない操作で自然なポーズが作れる。
