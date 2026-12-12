---
name: "FBXの書き出しの基礎(Maya)"
category: DCC
subcategory: "Maya"
summary: "ゲームエンジンなどへモデルとアニメーションを渡すため、FBXで書き出す。"
operationSteps:
  - label: "書き出すものを整える"
    note: "不要なものを消し、名前・ピボット・スケールを整える"
  - label: "履歴を削除し、値を整理する"
    note: "静止モデルではDelete HistoryとFreezeで単純にする。スキニング・アニメ付きでは安易に行わない"
  - label: "書き出す対象を選ぶ"
    note: "選択したものだけを書き出すか、シーン全体かを決める"
  - label: "FBXの設定を確認する"
    note: "モデルとアニメーションのどちらを含むか、単位・上方向の軸を確認する"
  - label: "書き出して、取り込み先で確認する"
    note: "ゲームエンジンへ取り込み、大きさと向きが合っているかを確かめる"
visual:
  kind: zones
  question: モデルは、どの確認を通ってエンジンへ渡る?
  arrows: true
  legend:
    - key: raw
      label: 未整理
      tone: amber
      mark: △
    - key: ready
      label: 整理済み
      tone: green
      mark: ○
    - key: checked
      label: 確認済み
      tone: cyan
      mark: ✓
  zones:
    - id: maya
      label: Maya
      note: 整える
    - id: fbx
      label: FBXファイル
      note: 設定を確認
    - id: engine
      label: エンジン
      note: 取り込んで確認
  items:
    - id: model
      label: モデル
    - id: anim
      label: アニメーション
    - id: junk
      label: 不要物
  steps:
    - short: 整える
      place:
        model: maya
        anim: maya
        junk: maya
      state:
        model: raw
        anim: raw
        junk: raw
      verdict: 名前・ピボット・スケールを整える(不要物は次の段で消す)
    - short: 履歴を消す
      place:
        junk: null
      state:
        model: ready
        anim: ready
      verdict: 不要物を消し、静止モデルはDelete HistoryとFreezeで単純にする。アニメ付きは履歴を残す
    - short: 対象を選ぶ
      highlight:
        - model
        - anim
      zoneFocus:
        - maya
      verdict: 選択したものだけ書き出すか、全体かを決める
    - short: 設定確認
      place:
        model: fbx
        anim: fbx
      zoneFocus:
        - fbx
      verdict: 含めるもの・単位・上方向の軸(YかZか)を確認して書き出す
    - short: 取り込み確認
      place:
        model: engine
        anim: engine
      state:
        model: checked
        anim: checked
      verdict: ○ エンジンで大きさと向きが合っているか確かめる
  summary: 書き出し前に整え、単位と軸を確認し、取り込み先で見え方を確かめるまでが作業。
tips:
  - 単位と上方向の軸はソフトで既定が違うので、書き出し設定で毎回確かめる
  - 静止モデルは履歴削除と値の整理を先に済ませ、スキニング付きでは安易に行わない
  - 書き出したら終わりにせず、取り込み先で大きさと向きを必ず確認する
---

## 概要

**FBX**は、3Dモデルやアニメーションを、ほかのソフトやゲームエンジンへ渡すための、代表的な形式。書き出す前にシーンを整え、設定を確認して、取り込み先で見え方を確かめる。

## 基礎文法

| 確認項目 | 内容 |
| --- | --- |
| 単位・スケール | ソフトごとに、既定の単位が違う |
| 上方向の軸 | YかZかで、向きがずれる |
| 含めるもの | モデル・アニメーション・カメラなど |

## つまずきやすい点

- 単位や軸の設定が合っていないと、取り込み先で、大きさや向きが違って見える
- 書き出す前に、履歴の削除や値の整理をしておくと、トラブルが減る
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```python
import maya.cmds as cmds

cmds.file("out.fbx", force=True, options="v=0;", type="FBX export", exportSelected=True)
```
