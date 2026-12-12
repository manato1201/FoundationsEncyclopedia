---
name: "サブネットの基礎(Houdini)"
category: DCC
subcategory: "Houdini"
summary: "複数のノードを1つのノードにまとめる機能。ネットワークを整理し、HDAに育てる前の足がかりにもなる。"
claim: "サブネットは、ノードの束を1つのノードにしまうこと。外から見える入口と出口は、少なくできる。"
operationSteps:
  - label: "まとめたいノードを選ぶ"
    note: "ネットワークエディタで、1つの機能になっているノードの範囲を、選択する"
  - label: "サブネットにまとめる"
    note: "右クリックのメニューから「Collapse」を選ぶ(Shift+C も使える)。選んだノードが、1つのサブネットノードになる"
  - label: "中に入って確認する"
    note: "サブネットを選んで i キーで中に入ると、元のノードが並んでいる。u キーで外へ戻る"
  - label: "入口と出口を整える"
    note: "外からつなぐ入力と、外へ出す出力を、必要な分だけに絞る"
  - label: "パラメーターを外へ出す"
    note: "調整したい値だけを、サブネットのパラメーターとして外へ出し、中身を触らずに調整できるようにする"
quiz:
  - question: "サブネット化の主な目的はどれか"
    choices:
      - "ノードの処理を速くするため"
      - "ジオメトリを複製するため"
      - "ネットワークを整理し、まとまりを1つのノードとして扱うため"
    answer: 2
    explanation: "サブネットは、見た目と構造の整理が目的。処理速度が上がるわけではない。繰り返し使う部品にするなら、HDAに発展させる。"
visual:
  kind: tree
  mode: tree
  question: ノードの束を1つにしまうと、外から見えるものはどうなる?
  legend:
    - key: inside
      label: サブネットの中
      tone: violet
      mark: 中
    - key: pub
      label: 外へ公開
      tone: green
      mark: 公
  valueLabel: 外から見えるもの
  items:
    - id: geo
      label: geo
    - id: subnet
      label: box_and_move
      parent: geo
      hidden: true
      tag: SUBNET
    - id: box
      label: box
      parent: geo
    - id: xform
      label: xform
      parent: geo
    - id: out
      label: 出力
      parent: geo
  steps:
    - short: 選ぶ
      focus:
        - box
        - xform
      verdict: 1つの機能になっているboxとxformを選ぶ
    - short: まとめる
      reveal:
        - subnet
      parent:
        box: subnet
        xform: subnet
      state:
        box: inside
        xform: inside
      focus:
        - subnet
      verdict: Collapseで2ノードが1つのサブネットになる
    - short: 中を見る
      focus:
        - box
        - xform
      verdict: iキーで中に入ると、元の2ノードがそのまま並ぶ
    - short: 入出力を整える
      values:
        subnet: 入力0・出力1
      state:
        subnet: pub
      focus:
        - subnet
        - out
      verdict: 外から見える入口と出口を必要な分だけに絞る
    - short: 値を公開
      values:
        subnet: 移動量を公開
      verdict: ○ 調整したい値だけ外へ出し、中身を触らずに変えられる
  summary: サブネットは整理のための箱。処理が速くなるわけではなく、他のシーンでも使う部品化にはHDAが要る。
tips:
  - まとめた直後は入出力の順序がずれていないか、結果を目で確かめる
  - 頻繁に触る値だけをパラメーターとして外へ出し、公開しすぎないとよい
  - 他のシーンでも使う部品になったら、サブネットのままにせずHDAへ育てる
---

## 概要

Houdiniのネットワークは、作業が進むとノードが増え、見通しが悪くなる。そのとき、まとまった機能をもつノードの束を、**サブネット**(Subnetwork)という1つのノードにしまうと、全体が読みやすくなる。サブネットの中は、通常のネットワークと同じで、中にまた、サブネットを作ることもできる。

## 基礎文法

| 操作 | 方法 |
| --- | --- |
| まとめる | ノードを選んで Collapse(Shift+C) |
| 中に入る / 出る | i キー / u キー |
| 展開する(元に戻す) | サブネットの中身を外へ取り出す操作(メニューの名称は版による) |
| 部品に育てる | サブネットから HDA を作る([HDAの基礎](/foundations/houdini-hda-basics)) |

- サブネットの外側から見えるのは、入力・出力・公開したパラメーターだけ
- 入力の数や名前は、まとめるときのつなぎ方で決まる。必要なら後から整える
- ノードを探しやすい名前に変えておくと、あとで見直しやすい

## つまずきやすい点

- まとめたあとに、外へ出した入出力の順序が入れ替わって、つなぎ先がずれることがある。まとめたあとに、結果を目で確認する
- サブネット内のノードの値は、外から直接は変えられない。頻繁に触る値は、パラメーターとして外へ出す
- サブネットにしただけでは、他のシーンで再利用できない。使い回すには、HDAにする
- 名前や操作の場所は、版によって違う場合がある

## 実装例(コード)

```python
import hou

geo = hou.node("/obj").createNode("geo", "demo")
box = geo.createNode("box")
xform = geo.createNode("xform")
xform.setInput(0, box)

# 2つのノードを、1つのサブネットにまとめる
subnet = geo.collapseIntoSubnet((box, xform), "box_and_move")
print(subnet.path())     # /obj/demo/box_and_move
```
