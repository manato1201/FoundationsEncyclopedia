---
name: Shader Graphの基礎
category: ツール別
subcategory: Unity
masteryBadge: next
summary: コードを書かずにノードを繋いでシェーダーを構築できる、Unityのビジュアルシェーダーエディタツール。
operationSteps:
  - label: "Shader Graphを作る"
    note: "対応するレンダーパイプラインで、アセットを作る"
  - label: "ノードを追加する"
    note: "テクスチャ・色・計算のノードを、追加する"
  - label: "ノードをつなぐ"
    note: "出力を、Fragment スタックの入力（Base Color など）へつなぐ"
  - label: "プロパティを公開する"
    note: "色などを、プロパティとして、公開する"
  - label: "マテリアルに割り当てて確認する"
    note: "マテリアルを作り、見た目を確認する"
visual:
  edges:
    - from: tex.RGBA
      id: e1
      to: mul.A
    - from: tint.Out
      id: e2
      to: mul.B
    - from: mul.Out
      id: e3
      to: frag.Base Color
  kind: nodes
  legend:
    - key: live
      label: 接続済み
      mark: 接
      tone: green
  nodes:
    - col: 0
      id: tex
      label: Sample Texture 2D
      outputs:
        - RGBA
      row: 0
      tag: TEXTURE
      tone: cyan
    - col: 0
      id: tint
      label: 'Vector 1: Tint'
      outputs:
        - Out
      row: 1
      tag: PROPERTY
      tone: amber
    - col: 1
      id: mul
      inputs:
        - A
        - B
      label: Multiply
      outputs:
        - Out
      row: 0
      tag: MATH
      tone: violet
    - col: 2
      id: frag
      inputs:
        - Base Color
      label: Fragment
      row: 0
      tag: OUTPUT
      tone: pink
  question: テクスチャの色にティントを掛けて出力へつなぐと、色はどう流れる?
  steps:
    - short: グラフ作成
      show:
        - frag
      verdict: 対応パイプラインで Shader Graph を作る。出力先は Fragment
    - short: ノード追加
      show:
        - tex
        - tint
        - mul
      verdict: Sample Texture 2D・Tint・Multiply のノードを追加する
    - connect:
        - e1
        - e2
        - e3
      flow:
        - e1
        - e2
        - e3
      short: 接続
      state:
        frag: live
        mul: live
        tex: live
        tint: live
      verdict: ○ テクスチャ色×ティントが Multiply を通って Base Color へ流れる
    - focus:
        - tint
      short: プロパティ公開
      values:
        tint.Out: '0.8'
      verdict: Tint をプロパティとして公開すると、マテリアル側で0.8など調整できる
    - flow:
        - e3
      short: マテリアル確認
      verdict: マテリアルに割り当て、実際のシーンのライティングで見た目を確かめる
  summary: ノードの線はデータの流れ。内部では HLSL にコンパイルされて実行される。
tips:
  - プレビューだけで判断せず、実際のシーンとライティング条件で最終確認をするとよい
  - ノードが増えたらサブグラフに切り出し、ネットワーク全体の見通しを保つ
  - ノードで組んでも軽いとは限らないので、不要な計算が残っていないか見直す
---

## 概要

Shader Graphは、[頂点シェーダー/フラグメントシェーダーの役割分担](/foundations/shader-vertex-fragment-basics)で扱ったコードベースのシェーダー作成を、ノードを繋ぐビジュアルな操作で行えるようにするUnityのツール。[Blenderのシェーダーノード](/foundations/blender-shading-nodes-basics)と似た発想で、プログラマー以外のアーティストでも視覚的にマテリアルの見た目を作り込めるようにする。

## 基礎文法

典型的なノード構成:

```
[Sample Texture 2D] --RGBA--> [Multiply] --> [Fragment(Base Color)]
[Vector 1: Tint] ---------^
```

- 各ノードは色・数値・ベクトルなどの「入出力ポート」を持ち、線で接続してデータの流れを構築する
- Shader Graphで作成したシェーダーは、[URP/HDRP](/foundations/unity-urp-hdrp-basics)向けにコンパイルされる(Built-in Render Pipelineでは基本的に使えない)

## つまずきやすい点

- Shader Graph自体はビジュアルツールだが、内部的にはHLSLコードにコンパイルされて実行される。パフォーマンスを追求する場面では、生成されるコードの効率(不要な計算が含まれていないか等)を意識する必要があり、「ノードで組んだから軽い」とは限らない
- ノードの数が増えると、コードベースのシェーダー以上にネットワーク全体の見通しが悪くなりやすい。サブグラフ(よく使う処理のまとまりを再利用可能な部品として切り出す機能)を活用して整理するのが実務的
- プレビューウィンドウでの見た目と、実際にオブジェクトへ適用した際の見た目が、ライティング条件の違いによって異なって見えることがある。最終確認は必ず実際のシーン・ライティング環境で行う必要がある

## 実装例(コード)

このエントリはビジュアルなシェーダー構築ツールが主題のため、コード例の代わりに上記のノード構成例で仕組みを説明しています。
