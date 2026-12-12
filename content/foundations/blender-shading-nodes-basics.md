---
name: シェーダーノードの基礎
category: DCC
subcategory: Blender
masteryBadge: review
summary: マテリアルの見た目を、ノードを繋いで構築するBlenderのビジュアルシェーディングシステム。
operationSteps:
  - label: Image Textureノードを追加する
    note: テクスチャ画像を読み込み、色情報として出力する
  - label: Principled BSDFノードに接続する
    note: 金属感・粗さ・透明度等をまとめて扱う万能ノードへ色を渡す
  - label: Material Outputノードに接続する
    note: 最終的にレンダリングされる出口のノードへつなぐ
  - label: プレビューで見た目を確認する
    note: ビューポート上でリアルタイムに結果を確認しながら調整する
visual:
  kind: nodes
  question: "画像の色は、どのノードを通って面に届く?"
  legend:
    - { key: done, label: "描画に使われる", tone: green, mark: "✓" }
  nodes:
    - { id: tex, label: "Image Texture", col: 0, tag: "TEXTURE", tone: amber, outputs: [Color, Alpha] }
    - { id: bsdf, label: "Principled BSDF", col: 1, tag: "SHADER", tone: green, inputs: [Base Color, Roughness, Normal], outputs: [BSDF] }
    - { id: out, label: "Material Output", col: 2, tag: "OUTPUT", tone: pink, inputs: [Surface, Volume, Displacement] }
  edges:
    - { id: e1, from: "tex.Color", to: "bsdf.Base Color" }
    - { id: e2, from: "bsdf.BSDF", to: "out.Surface" }
  steps:
    - short: "Image Texture"
      show: [tex]
      verdict: "画像を読み込み、色(Color)を出力するノード"
    - short: "BSDF へ"
      show: [bsdf]
      connect: [e1]
      flow: [e1]
      values: { "bsdf.Roughness": "0.5" }
      verdict: "画像の色が Base Color に入る。つないでいない入力(粗さなど)は欄の値のまま"
    - short: "Output へ"
      show: [out]
      connect: [e2]
      flow: [e2]
      verdict: "BSDF を Material Output の Surface へつなぐと、面の見た目になる"
    - short: "確認"
      flow: [e1, e2]
      state: { tex: done, bsdf: done, out: done }
      focus: [out]
      verdict: "○ Material Output までつながった経路だけが描画に効く"
  summary: "テクスチャ → シェーダー(BSDF) → 出力 の順に、左から右へ値が流れる。"
tips:
  - ノードが増えたらフレームで囲って名前を付けると、後から流れを追いやすい(再利用するまとまりはノードグループにする)。
  - 法線や粗さなど色でないテクスチャは、カラースペースをNon-Colorにしてからつなぐ。
  - ゲームエンジンへはそのまま持ち込めないので、向こうのシェーダーで作り直す前提で組む。
---

## 概要

Blenderのマテリアルは、Shader Editorでノードを繋ぐことで構築する。テクスチャの読み込み、色の計算、光の反射特性の設定といった処理を、それぞれ独立したノードとして配置し、線で繋いでデータの流れを組み立てる。[頂点シェーダー/フラグメントシェーダーの役割分担](/foundations/shader-vertex-fragment-basics)で扱ったコードベースのシェーダーと、目的は同じだがビジュアルプログラミングで表現する点が異なる。

## 基礎文法

典型的なノード構成:

```
[Image Texture] --Color--> [Principled BSDF] --BSDF--> [Material Output]
```

- **Image Texture**: 画像ファイルを読み込み、色情報として出力する
- **Principled BSDF**: 金属感、粗さ、透明度など物理ベースレンダリング(PBR)の主要パラメータをまとめて扱う万能ノード
- **Material Output**: 最終的にレンダリングされる結果を受け取る出口のノード

## つまずきやすい点

- ノードの接続順序や種類が増えると、ネットワーク全体が複雑になり、どこでどんな計算をしているのか追いにくくなる。関連するノードをフレーム(グループ化)でまとめ、名前を付けておくと後から見返しやすい
- Image Textureノードの「カラースペース」設定(sRGBかNon-Colorか)を誤ると、法線マップやラフネスマップのような「色ではなくデータとして扱うべきテクスチャ」が正しく解釈されず、レンダリング結果が破綻することがある
- Blenderのシェーダーノードは、リアルタイムのゲームエンジン(Unity/Unreal)にそのまま持ち込めるわけではない。ゲームエンジン向けにエクスポートする際は、対応するシェーダー表現に作り直すか、変換ツールを使う必要がある

## 実装例(コード)

このエントリはビジュアルノードベースの構築が主題のため、コード例の代わりに上記の接続例で仕組みを説明しています。
