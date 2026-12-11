---
name: "HDRIによる照明の基礎(Blender)"
category: DCC
subcategory: "Blender"
summary: "全周の景色の画像(HDRI)を背景に使うと、その景色にあった光と反射が作れる。"
operationSteps:
  - label: "HDRI画像を用意する"
    note: "全周の景色と明るさの情報を持つ、画像を用意する"
  - label: "ワールドの設定を開く"
    note: "背景(ワールド)の設定で、ノードを使う設定にする"
  - label: "環境テクスチャをつなぐ"
    note: "環境テクスチャのノードを追加し、HDRIを読み込んで、背景へつなぐ"
  - label: "向きと強さを調整する"
    note: "光の当たる向きと、明るさを調整する"
  - label: "レンダリングして確認する"
    note: "照明と反射が、自然かを確かめる"
visual:
  kind: nodes
  question: HDRIを回すと、影の向きはどう変わる?
  legend:
    - key: live
      label: 照明に反映される
      tone: green
      mark: ✓
  nodes:
    - id: env
      label: Environment Texture
      col: 0
      tag: TEXTURE
      tone: amber
      outputs:
        - Color
    - id: bg
      label: Background
      col: 1
      tag: SHADER
      tone: cyan
      inputs:
        - Color
        - Strength
        - 回転
      outputs:
        - Background
    - id: out
      label: World Output
      col: 2
      tag: OUTPUT
      tone: pink
      inputs:
        - Surface
  edges:
    - id: e1
      from: env.Color
      to: bg.Color
    - id: e2
      from: bg.Background
      to: out.Surface
  steps:
    - short: HDRIを用意
      show:
        - env
      verdict: 全周の景色と明るさの情報を持つHDRI画像を用意する
    - short: ワールドを開く
      show:
        - bg
        - out
      connect:
        - e2
      verdict: 背景(ワールド)の設定で、ノードを使う設定にする
    - short: 環境テクスチャ
      connect:
        - e1
      flow:
        - e1
        - e2
      values:
        bg.Strength: '1.0'
      verdict: 環境テクスチャにHDRIを読み込んで背景へつなぐと、景色の光と反射が作られる
    - short: 向きと強さ
      flow:
        - e1
        - e2
      values:
        bg.回転: 90°
        bg.Strength: '0.7'
      focus:
        - bg
      verdict: HDRIを90°回すと影の向きが変わる。強さを下げると全体が少し暗くなる
    - short: レンダリング確認
      state:
        env: live
        bg: live
        out: live
      verdict: ○ 1枚の画像で自然な照明が作れる。背景の景色を見せたくないときは背景だけ別の設定にする
  summary: HDRI→Background→World Output。向きで影、強さで明るさが決まる。
tips:
  - 影の向きが合わないときは、ライトを足す前にHDRIの回転で合わせる
  - 背景の景色が写り込むのが不要なら、背景だけ別の設定に切り替える
  - 明るさは強さの値で調整し、レンダリングで反射の自然さを確かめる
---

## 概要

**HDRI**は、全周の景色を、明るさの情報ごと記録した画像。これを背景の**ワールド**に設定すると、その景色から届く光と、物体への反射が作られる。1枚の画像で、リアルな照明を簡単に作れる。

## 基礎文法

| 要素 | 役割 |
| --- | --- |
| HDRI画像 | 全周の景色と光の情報 |
| 環境テクスチャ | HDRIを読み込むノード |
| ワールド | 背景と環境光の設定 |

## つまずきやすい点

- HDRIの向きで、影の向きが変わる。回転して、見え方を調整する
- 背景に写った景色が、そのまま見える。見せたくないときは、背景だけ別の設定にする
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```python
import bpy

world = bpy.context.scene.world
world.use_nodes = True
env = world.node_tree.nodes.new("ShaderNodeTexEnvironment")  # 環境テクスチャ
```
