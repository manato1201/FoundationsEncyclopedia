---
name: ディスプレイレイヤーの基礎(Maya)
category: DCC
subcategory: Maya
summary: ディスプレイレイヤーは、オブジェクトを表示・非表示・テンプレート・リファレンスの状態でまとめて管理する仕組み。
operationSteps:
  - label: ディスプレイレイヤーを作る
    note: レイヤーエディタで新規レイヤーを作り、背景やリグなど用途名を付ける
  - label: オブジェクトをレイヤーに割り当てる
    note: 選択したオブジェクトを追加する。階層そのものは移動しない
  - label: リグ用をテンプレート状態にする
    note: 薄く表示されビューポートで選択できなくなり、誤って動かす事故を防げる
  - label: 背景をリファレンス状態にする
    note: 見えたままビューポートでの選択・編集を禁止し、作業対象に集中できる
  - label: 表示・非表示を切り替えて確認する
    note: 不要なレイヤーを隠してビューポートを軽くし、作業範囲を絞る
visual:
  kind: tree
  mode: tree
  question: テンプレートとリファレンスでは、何ができなくなる?
  valueLabel: 状態
  legend:
    - key: normal
      label: 通常(表示・選択可)
      tone: green
      mark: 通
    - key: template
      label: テンプレート(薄表示・選択不可)
      tone: amber
      mark: T
    - key: reference
      label: リファレンス(表示・選択不可)
      tone: blue
      mark: R
    - key: hidden
      label: 非表示
      tone: gray
      mark: 隠
  items:
    - id: scene
      label: シーン
    - id: hero
      label: キャラ本体
      parent: scene
    - id: rig
      label: リグの骨
      parent: scene
    - id: bg
      label: 背景セット
      parent: scene
    - id: props
      label: 小道具
      parent: scene
  steps:
    - short: レイヤー作成
      state: { hero: normal, rig: normal, bg: normal, props: normal }
      values: { hero: 通常, rig: 通常, bg: 通常, props: 通常 }
      verdict: まず用途ごとのレイヤーを作る。この時点では全て通常表示で選択できる
    - short: 割り当て
      focus: [rig, bg, props]
      verdict: リグ・背景・小道具をそれぞれのレイヤーへ割り当てる。階層は元のまま動かない
    - short: テンプレート
      state: { rig: template }
      values: { rig: T・選択不可 }
      verdict: リグの骨をテンプレートにすると薄く表示され、クリックで選択できなくなる
    - short: リファレンス
      state: { bg: reference }
      values: { bg: R・選択不可 }
      verdict: 背景はリファレンスで見えたまま固定され、キャラ本体だけを誤選択なく編集できる
    - short: 非表示で確認
      state: { props: hidden }
      values: { props: 非表示 }
      enabled: { props: false }
      verdict: ○ 小道具レイヤーを隠すと画面が整理される。状態はレイヤー単位でまとめて切り替わる
  summary: ディスプレイレイヤーは表示と選択可否の管理。階層を変えずに作業対象を絞り込む。
tips:
  - 選択できないオブジェクトは、所属レイヤーがテンプレートやリファレンスでないか確かめる
  - レンダーレイヤーとは別物なので、レンダー対象の管理には使わない
  - レイヤー名は背景・リグなど用途で付けると、状態切り替えの意図が後から追える
---

## 概要

**ディスプレイレイヤー**は、Mayaのオブジェクトを表示状態でグループ化する仕組み。各レイヤーは「表示/非表示」と、通常・**テンプレート(T)**・**リファレンス(R)**の状態を持ち、属するオブジェクト全てにまとめて適用される。

テンプレートは薄い表示になってビューポートで選択できなくなる状態、リファレンスは通常どおり見えるがビューポートで選択・編集ができない状態(アウトライナーやスクリプトからの操作まで止まるわけではない)。モデリング中にリグの骨や背景を誤って動かさないための、安全装置として使われる。

## 仕組み

| 状態 | 見え方 | 選択・編集(ビューポート) |
| --- | --- | --- |
| 通常 | 通常表示 | できる |
| テンプレート(T) | 薄く表示 | できない |
| リファレンス(R) | 通常表示 | できない |
| 非表示 | 見えない | ビューポートではできない |

[レンダーレイヤー](/foundations/maya-render-layers-basics)がレンダー時の出し分けを管理するのに対し、ディスプレイレイヤーは作業中の表示と選択可否を管理する。名前は似ているが役割は別である。

## 具体例

キャラクターのモデリングでは、骨やコントローラーをテンプレートにして誤選択を防ぎ、背景セットをリファレンスにして位置関係だけ確認しながら、本体だけを編集する。作業が終わったらレイヤーを通常に戻す、という往復が基本の使い方になる。

## つまずきやすい点(よくある誤解)

- レイヤーに割り当ててもアウトライナーの階層は変わらない。所属はレイヤー側の情報として持たれる
- 「選択できない」原因の多くは、所属レイヤーがテンプレートかリファレンスになっていること
- 1つのオブジェクトが属せるディスプレイレイヤーは基本的に1つで、複数レイヤーでの重ね管理はできない
- 表示状態とレンダーへの影響は状態によって異なるため、最終確認ではレンダー結果でも確かめる

## 実装例(コード)

```python
import maya.cmds as cmds

layer = cmds.createDisplayLayer(name="BG_layer", empty=True)
cmds.editDisplayLayerMembers(layer, "bg_geo")  # 背景を割り当て
cmds.setAttr(layer + ".displayType", 2)        # 0=通常 1=テンプレート 2=リファレンス
cmds.setAttr(layer + ".visibility", 1)         # 表示する
```

## まとめ

ディスプレイレイヤーは「見せる・隠す・触らせない」をレイヤー単位で切り替える作業管理の道具。選択できないときの切り分け先として、まずここを疑う。
