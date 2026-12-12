---
name: "サブディビジョンサーフェスの基礎(Blender)"
category: DCC
subcategory: "Blender"
summary: "粗いメッシュを、滑らかな曲面に細分化する。少ない頂点で、滑らかな形を作る。"
operationSteps:
  - label: "低い分割数の形を作る"
    note: "粗いメッシュで、大まかな形を作る"
  - label: "サブディビジョンサーフェスを追加する"
    note: "モディファイアで、細分化の設定を追加する"
  - label: "分割のレベルを決める"
    note: "ビューポート用とレンダー用の、細かさを設定する"
  - label: "角の鋭さを調整する"
    note: "クリースを付けると面数を増やさずに角が締まる。ループカットで辺を近づける場合は面数も増える"
  - label: "スムーズに表示して確認する"
    note: "滑らかな見え方を確認し、形を整える"
visual:
  kind: bars
  question: レベルを1上げると、面の数はどう増える?
  max: 400
  unit: 面
  scaleLabel: 立方体の面数(レベルごとに4倍)
  bars:
    - id: view
      label: ビューポート
      tone: cyan
    - id: render
      label: レンダー
      tone: violet
  steps:
    - short: 粗い形
      values:
        view: 6
        render: 6
      verdict: 立方体は6面。粗いメッシュで大まかな形を作る
    - short: モディファイア追加
      values:
        view: 24
        render: 24
      verdict: サブディビジョンを付けるとレベル1で24面になり、角が丸まり始める
    - short: レベルを決める
      values:
        view: 96
        render: 384
      verdict: 作業用はレベル2(96面)、レンダー用はレベル3(384面)と分けて設定できる
    - short: 角を締める
      values:
        view: 96
        render: 384
      focus:
        - view
      verdict: 丸まりすぎる角は、辺にクリースを付けると面数を増やさずに締まる(ループカットで辺を寄せる場合は面数も増える)
    - short: 確認
      values:
        view: 96
        render: 384
      state:
        view: done
        render: done
      verdict: ○ 少ない頂点のまま滑らかな曲面になる。上げすぎると面数が急増して重い
  summary: レベルごとに面数は4倍。ビューポートとレンダーで細かさを分け、角は辺を寄せて締める。
  legend:
    - key: done
      label: 確定
      tone: green
      mark: 済
tips:
  - レベルを1上げるごとに面数は4倍になるので、作業用とレンダー用を分けて重さを抑える。
  - 角が丸まりすぎたら、レベルを上げるのではなく近くに辺を追加して締める。
  - 滑らかさの確認はスムーズ表示で行い、粗い元の形と見比べながら整える。
---

## 概要

**サブディビジョンサーフェス**は、粗いメッシュを、**滑らかな曲面**に細分化するモディファイア。少ない頂点で作った形が、滑らかに丸められるので、キャラクターや、有機的な形に向く。

## 基礎文法

| 設定 | 意味 |
| --- | --- |
| Levels Viewport | 作業中の画面での、細分化のレベル |
| Render | レンダリング時の、細分化のレベル |

## つまずきやすい点

- レベルを上げすぎると、頂点が急に増え、重くなる
- 形が丸まりすぎるときは、角の近くに、辺を追加して締める
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```python
import bpy

obj = bpy.context.active_object
mod = obj.modifiers.new(name="Subsurf", type="SUBSURF")
mod.levels = 2          # ビューポート
mod.render_levels = 3   # レンダー
```
