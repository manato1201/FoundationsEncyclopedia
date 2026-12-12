---
name: マテリアルエディタの基礎
category: ツール別
subcategory: UnrealEngine
summary: UnrealでのマテリアルもBlenderやUnityと同様、ノードを繋いで見た目を構築するビジュアルシステム。
operationSteps:
  - label: Texture Sampleノードを追加する
    note: テクスチャ画像を読み込むノードを配置する
  - label: 計算ノードを挟んで加工する
    menuPath: "Multiply等"
    note: 色味の調整等、必要な計算をノードで組み立てる
  - label: Materialノードの入力ピンへ接続する
    menuPath: "Base Color / Roughness 等"
    note: 最終的な見た目を決める各入力ピンへ計算結果をつなぐ
  - label: Material Instanceで数値だけ調整する
    note: 再コンパイルなしで、色味等の微調整を高速に行える
visual:
  edges:
    - from: tex.RGB
      id: e1
      to: mul.A
    - from: tint.色
      id: e2
      to: mul.B
    - from: mul.結果
      id: e3
      to: mat.Base Color
    - from: rough.値
      id: e5
      to: mat.Roughness
    - from: mat.親構造
      id: e4
      label: 親子
      to: inst.Tint
  kind: nodes
  legend:
    - key: flow
      label: 値が流れる
      mark: 流
      tone: cyan
    - key: adjust
      label: 数値だけ調整
      mark: 調
      tone: green
  nodes:
    - col: 0
      id: tex
      label: Texture Sample
      outputs:
        - RGB
      tag: TEXTURE
      row: 0
    - col: 0
      id: tint
      label: Tint
      outputs:
        - 色
      row: 1
      tag: PARAMETER
    - col: 0
      id: rough
      label: Roughness
      outputs:
        - 値
      row: 2
      tag: PARAMETER
    - col: 1
      id: mul
      inputs:
        - A
        - B
      label: Multiply
      outputs:
        - 結果
      tag: MATH
      row: 0
    - col: 2
      id: mat
      inputs:
        - Base Color
        - Roughness
      label: Material
      tag: OUTPUT
      outputs:
        - 親構造
      row: 0
    - col: 2
      id: inst
      inputs:
        - Tint
      label: Material Instance
      tag: INSTANCE
      row: 1
  question: テクスチャに色味を掛けると、Base Colorはどうなる?
  steps:
    - connect: []
      focus:
        - tex
      short: テクスチャ
      show:
        - tex
      values:
        tex.RGB: 木目テクスチャ
      verdict: Texture Sampleで木目の色を読み込む
    - connect:
        - e1
        - e2
      flow:
        - e1
        - e2
      focus:
        - mul
      short: 加工
      show:
        - tint
        - mul
      values:
        mul.結果: 木目×茶色
        tint.色: 薄い茶色
      verdict: Multiplyで木目にTintパラメーターの薄い茶色を掛けて色味を寄せる
    - connect:
        - e3
        - e5
      flow:
        - e3
        - e5
      focus:
        - mat
      short: 接続
      show:
        - mat
        - rough
      values:
        mat.Base Color: 茶色い木目
        mat.Roughness: '0.8'
      verdict: ○ 結果をBase Colorへつなぎ、Roughnessパラメーターは0.8にする
    - connect:
        - e4
      focus:
        - inst
      short: インスタンス
      show:
        - inst
      state:
        inst: adjust
      values:
        inst.Tint: 濃い茶色へ変更
      verdict: ○ 色味だけならInstanceで変え、再コンパイルを避ける
  summary: ノード構造は親マテリアル、頻繁に変える数値はMaterial Instanceへ分ける。
tips:
  - 色味の調整でマテリアルを複製せず、パラメーター化してInstance側で変えるとよい
  - 法線や粗さの見た目が崩れたら、テクスチャのカラースペース設定を先に確かめる
  - 繰り返すノードのまとまりはマテリアル関数へ切り出し、後から読める形に保つ
---

## 概要

Unreal Engineのマテリアルエディタは、[Blenderのシェーダーノード](/foundations/blender-shading-nodes-basics)や[Unity Shader Graph](/foundations/unity-shader-graph-basics)と同様に、ノードを接続して物体の見た目(色、粗さ、金属感等)を構築するビジュアルシステム。最終的に「Material」ノードの各入力ピン(Base Color、Roughness等)へ計算結果を接続する構造になっている。

## 基礎文法

典型的なノード構成:

```
[Texture Sample] --RGB--> [Multiply] --> [Base Color]
[Constant: Tint Color] ------^
```

- **Material Instance**: 元となるマテリアル(親)のパラメータだけを上書きした派生版。[Prefab Variantの作成](/foundations/unity-prefab-variant)と同様の「差分管理」の発想に近い
- マテリアルの再コンパイルはコストが高いため、頻繁に変更したいパラメータはMaterial Instance側の数値調整で済ませ、ノード構造自体の変更は最小限に抑えるのが実務的

## つまずきやすい点

- マテリアル自体を直接複製して微調整を繰り返すと、変更のたびに重いシェーダーコンパイルが発生する。色味の調整程度であれば、Material Instanceのパラメータ変更で済ませる方がはるかに高速
- テクスチャのカラースペース設定([シェーダーノードの基礎](/foundations/blender-shading-nodes-basics)でも触れた通り)を誤ると、法線マップやラフネスマップが正しく解釈されず、見た目が破綻することがある
- 複雑なノードネットワークはマテリアル関数(よく使う処理のまとまりを再利用可能な部品として切り出す機能)に分割しないと、後から見返した際の可読性が著しく落ちる

## 実装例(コード)

このエントリはビジュアルなマテリアル構築ツールが主題のため、コード例の代わりに上記の構成例で仕組みを説明しています。
