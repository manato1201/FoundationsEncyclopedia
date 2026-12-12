---
name: コンストレイントの基礎
category: DCC
subcategory: Maya
masteryBadge: next
summary: あるオブジェクトの位置・向き等を、別のオブジェクトに追従させる仕組み。リギングで多用される。
operationSteps:
  - label: "動かす側と動かされる側を決める"
    note: "追従する対象(ターゲット)と、追従させるオブジェクトを決める"
  - label: "コンストレイントの種類を選ぶ"
    note: "位置・回転・親子などから選ぶ。位置関係を保つならMaintain Offsetを有効にする"
  - label: "ターゲットを選んでからオブジェクトを選ぶ"
    note: "選択の順序に従って、コンストレイントを作る"
  - label: "ターゲットを動かして確認する"
    note: "ターゲットを動かすと、追従するかを確かめる"
  - label: "ウェイトで影響を調整する"
    note: "複数のターゲットがあるときは、影響の割合を調整する"
visual:
  kind: graph
  question: ターゲットを動かすと、追従する側はどうなる?
  directed: true
  legend:
    - key: target
      label: ターゲット
      tone: amber
      mark: T
    - key: follower
      label: 追従側
      tone: cyan
      mark: F
    - key: goal
      label: 移動先
      tone: gray
      mark: →
  nodes:
    - id: t1
      label: 手
      x: 20
      'y': 30
    - id: f1
      label: 剣
      x: 20
      'y': 70
    - id: t2
      label: 手'
      x: 75
      'y': 30
      hidden: true
    - id: f2
      label: 剣'
      x: 75
      'y': 70
      hidden: true
  edges:
    - from: t1
      to: f1
    - from: t2
      to: f2
      hidden: true
  steps:
    - short: 役割を決める
      nodes:
        t1: target
        f1: follower
      notes:
        t1: 位置(0,10)
        f1: 位置(0,8)
      verdict: 手をターゲット、剣を追従側に決める
    - short: 種類を選ぶ
      focus:
        - f1
      verdict: Parent Constraintを選び、Maintain Offsetで手と剣の位置関係を保つ
    - short: 順に選ぶ
      focus:
        - t1
        - f1
      verdict: ターゲットの手→剣の順に選んで作る。順序を逆にすると主従が入れ替わる
    - short: 動かして確認
      nodes:
        t2: goal
        f2: goal
      notes:
        t2: 位置(50,30)
        f2: 位置(50,28)
      verdict: 手を右上へ動かすと、剣も同じだけ付いてくる
    - short: ウェイト調整
      notes:
        f1: 手0.5/腰0.5
      verdict: ○ ターゲットを2つにし重みを半々にすると、剣は中間の姿勢を取る
  summary: コンストレイントは親子でなく接続による追従。種類と重みで追い方を調整できる。
tips:
  - 選択の順序で主従が決まるので、ターゲットを先に選んでから実行する
  - AimとOrientを重ねると回転が競合しやすいので、回転の担当を1つに絞る
  - 追従側を直接キーで動かしても上書きされるので、重み自体をアニメーションさせる
---

## 概要

コンストレイント(拘束)は、あるオブジェクト(子)の変換(位置・回転・スケール等)を、別のオブジェクト(親、ターゲット)に基づいて自動的に決定する仕組み。通常の親子関係(ペアレント)よりも柔軟な追従関係(複数のターゲットの加重平均に追従する等)を表現できる。

## 基礎文法

代表的なコンストレイントの種類:

- **Point Constraint**: 位置だけをターゲットに追従させる
- **Orient Constraint**: 向き(回転)だけをターゲットに追従させる
- **Parent Constraint**: 位置と回転の両方をターゲットに追従させる(通常のペアレントに近い)
- **Aim Constraint**: 特定の軸が常にターゲットの方向を向くようにする(カメラが対象を見続ける等の演出に使われる)

## つまずきやすい点

- コンストレイントは、通常の親子関係(ペアレント)とは異なる仕組みで実装されている。見た目は似た追従挙動になることがあるが、内部的には[ノードエディタ](/foundations/maya-node-editor-basics)上の接続として表現されており、後から重みづけ(複数ターゲットへの追従度合い)を調整できる柔軟性がある
- 複数のコンストレイントを同じオブジェクトに重ねてかけると、優先順位や重みの設定次第で予期しない挙動になることがある。特にAim ConstraintとOrient Constraintを併用すると、回転の制御が競合しやすい
- コンストレイントされたオブジェクトを直接キーフレームアニメーションで動かそうとしても、コンストレイントの追従計算に上書きされてしまい、意図通りに動かないことがある。コンストレイント自体の重みをアニメーションさせるか、コンストレイントを外す必要がある

## 実装例(コード)

```python
import maya.cmds as cmds

# targetにfollowerを追従させる(位置のみ)
cmds.pointConstraint("target", "follower", maintainOffset=True)
```
