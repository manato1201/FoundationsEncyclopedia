---
name: コンポジットの基礎(Blender)
category: DCC
subcategory: Blender
summary: レンダリングした画像を、ノードで加工して仕上げる。色の調整や、ぼかし・合成ができる。
operationSteps:
  - label: コンポジットを有効にする
    note: コンポジット用のノードの画面で、ノードを使う設定にする
  - label: レンダリング結果の入力をつなぐ
    note: レンダリングした画像が入る入力のノードを、処理の出発点にする
  - label: 加工のノードを追加する
    note: 色の調整、ぼかし、グロー(光のにじみ)などのノードをつなぐ
  - label: 出力につなぐ
    note: 最後のノードを、出力のノードへつなぐ
  - label: 結果を確認して書き出す
    note: 仕上がりを確認し、画像や動画として書き出す
visual:
  kind: nodes
  question: レンダリング結果に、ぼかしとグローはどう重なる?
  legend:
    - key: done
      label: 出力に反映される
      tone: green
      mark: ✓
  nodes:
    - id: rl
      label: Render Layers
      col: 0
      tag: INPUT
      tone: amber
      outputs:
        - Image
    - id: blur
      label: Blur
      col: 1
      tag: FILTER
      tone: cyan
      inputs:
        - Image
      outputs:
        - Image
    - id: glare
      label: Glare
      col: 2
      tag: FILTER
      tone: violet
      inputs:
        - Image
      outputs:
        - Image
    - id: mix
      label: Mix(合成)
      col: 3
      tag: COLOR
      tone: green
      inputs:
        - 元画像
        - 加工結果
      outputs:
        - Image
    - id: out
      label: Composite
      col: 4
      tag: OUTPUT
      tone: pink
      inputs:
        - Image
  edges:
    - id: e1
      from: rl.Image
      to: blur.Image
    - id: e2
      from: blur.Image
      to: glare.Image
    - id: e3
      from: glare.Image
      to: mix.加工結果
    - id: e4
      from: rl.Image
      to: mix.元画像
    - id: e5
      from: mix.Image
      to: out.Image
  steps:
    - short: 有効にする
      show:
        - out
      verdict: コンポジットのノードを使う設定にする。ここが切れていると、つないでも結果に反映されない
    - short: 入力をつなぐ
      show:
        - rl
      verdict: レンダリングした画像が入るRender Layersを、処理の出発点にする
    - short: 加工を追加
      show:
        - blur
        - glare
        - mix
      connect:
        - e1
        - e2
        - e3
        - e4
      flow:
        - e1
        - e2
        - e3
        - e4
      verdict: ぼかしやグローは元画像に重ねて合成する。直列に通すと全体がぼける
    - short: 出力へ
      connect:
        - e5
      flow:
        - e5
      focus:
        - out
      verdict: 合成した結果をComposite出力へつなぐと、加工結果が最終画像になる
    - short: 書き出す
      flow:
        - e1
        - e2
        - e3
        - e4
        - e5
      state:
        rl: done
        blur: done
        glare: done
        mix: done
        out: done
      verdict: ○ 仕上がりを確認して書き出す。パスを分けて出しておくと、あとから調整しやすい
  summary: 入力→加工→出力の順につなぐ。再レンダリングせずに色調整や効果を足せる。
tips:
  - 結果に反映されないときは、まずコンポジットのノードを使う設定になっているか確かめる
  - パスを分けて出力しておくと、色や効果だけをあとから調整できる
  - 加工を重ねすぎると確認が遅くなるので、必要なノードに絞る
---

## 概要

コンポジットは、レンダリングした画像を、**ノード**で加工して仕上げる工程。再レンダリングをせずに、色の調整や効果の追加ができる。複数の画像を重ねて合成することもできる。

## 基礎文法

| 要素         | 役割                                   |
| ------------ | -------------------------------------- |
| 入力         | レンダリングした画像や、読み込んだ画像 |
| 加工のノード | 色の調整・ぼかし・合成などを行う       |
| 出力         | 最終的な画像の出力                     |

## つまずきやすい点

- コンポジットのノードを使う設定をしていないと、ノードをつないでも、結果に反映されない
- レンダリングは、画像の元データ(パス)を分けて出力すると、あとから調整しやすい
- 処理を重ねすぎると、確認や書き出しが遅くなる。必要な加工に絞る

## 実装例(コード)

```python
import bpy

scene = bpy.context.scene
scene.use_nodes = True                       # コンポジットのノードを有効にする(バージョンにより設定方法が異なる場合がある)
tree = scene.node_tree
blur = tree.nodes.new("CompositorNodeBlur")  # ぼかしのノードを追加する
```
