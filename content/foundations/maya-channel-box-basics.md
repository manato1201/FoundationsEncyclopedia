---
name: "チャンネルボックスとアトリビュートの基礎(Maya)"
category: DCC
subcategory: "Maya"
summary: "選んだオブジェクトの主な属性(位置・回転・拡縮・表示)を一覧して編集する窓。キー設定やロックの入口でもある。"
claim: "Mayaの値は、すべてアトリビュート。チャンネルボックスは、その中でキーを付けやすい主なものを見せる窓。"
operationSteps:
  - label: "オブジェクトを選ぶ"
    note: "ビューポートかアウトライナーで選ぶと、画面右のチャンネルボックスに、その属性が表示される"
  - label: "値を直接変える"
    note: "Translate X などの欄に、数値を入力する。ビューポートの物が、その場で動く"
  - label: "アトリビュートエディター"
    note: "チャンネルボックスにない属性も含め、すべての項目を確認・編集する(Ctrl+A で開く)"
  - label: "右クリックでキーを付ける"
    note: "チャンネルを選んで右クリックし、Key Selected を選ぶと、現在の時間にキーが入る"
  - label: "不要な項目をロック・非表示にする"
    note: "右クリックで、Lock Selected(変更不可)や Hide Selected(非表示)にできる"
quiz:
  - question: "チャンネルボックスに表示されるのは、主にどんな属性か"
    choices:
      - "オブジェクトのすべての属性"
      - "シーン全体の設定"
      - "キーを設定できる(キーフレーム可能な)属性"
    answer: 2
    explanation: "チャンネルボックスは、キーを付けられる主な属性を表示する。すべては、アトリビュートエディターで見る。"
visual:
  kind: trace
  question: 値を入れてキーを付けると、時間を動かしたとき値はどうなる?
  language: python
  code: |-
    cube = cmds.polyCube(name="box")[0]
    cmds.setAttr(cube + ".translateX", 5)
    print(cmds.getAttr(cube + ".translateX"))
    cmds.setKeyframe(cube, attribute="translateX")
    cmds.setAttr(cube + ".scaleY", lock=True)
  vars:
    - id: tx
      label: translateX
    - id: key
      label: キー
    - id: sy
      label: scaleY
  panes:
    - vars
    - output
  steps:
    - short: 選ぶ
      line: 1
      set:
        tx: '0'
        key: なし
        sy: '1'
      verdict: boxを選ぶと、キー付け可能な属性がチャンネルボックスに並ぶ
    - short: 値を変える
      line: 2
      set:
        tx: '5'
      verdict: Translate Xに5を入れると、ビューポートの箱がその場で動く
    - short: 全属性を見る
      line: 3
      output: '5.0'
      verdict: チャンネルボックスにない属性はCtrl+Aのアトリビュートエディターで見る
    - short: キーを付ける
      line: 4
      set:
        key: 現在時刻に1個
      verdict: Key Selectedで現在時刻にキーが入る。付け直さないと時間移動で戻る
    - short: ロックする
      line: 5
      set:
        sy: 1(ロック)
      verdict: ○ scaleYをロックすると変更不可になる。色の表示で区別できる
  summary: チャンネルボックスはキー付け可能な属性の窓。全属性はアトリビュートエディターで見る。
tips:
  - 値を入れる前に、選択中のオブジェクト名が合っているかチャンネルボックス上部で確かめる
  - キーを付けた値は付け直さないと時間移動で戻るので、直したらキーを打ち直す
  - 見当たらない属性は非表示・キー不可・別ノード等が考えられるのでアトリビュートエディターで探す
---

## 概要

Mayaでは、オブジェクトの位置・回転・拡縮・表示・ライトの強さなど、あらゆる値を**アトリビュート**(属性)として持つ。画面右側の**チャンネルボックス**は、選択中のオブジェクトのアトリビュートのうち、アニメーションのキーを付けられるものを一覧する窓。数値の確認・入力、キーの設定、ロックなどの日常の操作を、ここから行う。

## 基礎文法

| 窓 | 見せるもの | 開き方 |
| --- | --- | --- |
| チャンネルボックス | キーを付けられる主な属性 | 画面右に常に表示 |
| アトリビュートエディター | すべての属性 | Ctrl+A |

| 右クリックの項目 | 意味 |
| --- | --- |
| Key Selected | 選んだチャンネルにキーを付ける |
| Lock Selected | 値を変更できなくする |
| Hide Selected | チャンネルボックスから隠す |

- チャンネルの名前を選んだまま、ビューポート上で中ボタンをドラッグすると、値を連続して変えられる
- キー設定の次の操作は[グラフエディタ](/foundations/maya-graph-editor-basics)で行う

## つまずきやすい点

- ロックした項目や、ほかのノードから接続されて制御されている項目は、そのままでは値を変えられない(表示の色で区別できる)
- キーが付いたチャンネルは、値を変えても、キーを付け直さない限り、時間を動かすと元の値に戻る
- チャンネルボックスに見当たらない属性は、非表示・キーを付けられない型・別ノードの属性などが考えられる。アトリビュートエディターで探す
- 値を変えたつもりが、別のオブジェクトを選んでいる。名前の表示を、確認してから入力する

## 実装例(コード)

```python
import maya.cmds as cmds

cube = cmds.polyCube(name="box")[0]
cmds.setAttr(cube + ".translateX", 5)               # 値を入れる
print(cmds.getAttr(cube + ".translateX"))           # 5.0
cmds.setKeyframe(cube, attribute="translateX")      # キーを付ける
cmds.setAttr(cube + ".scaleY", lock=True)           # ロックする
```
