---
name: アセットパイプラインの基礎
category: Framework
subcategory: ゲームエンジン基盤
masteryBadge: next
summary: DCCツールで作成した素材を、ゲームエンジンで使える形式へ変換・最適化して取り込む一連の工程。
operationSteps:
  - label: "DCCツールで素材を作る"
    note: "モデル・テクスチャ・アニメーションを、DCCツールで作る"
  - label: "書き出し形式へ変換する"
    note: "FBXやPNGなどの形式で、書き出す"
  - label: "エンジンへ取り込む"
    note: "ゲームエンジンのプロジェクトへ、素材をインポートする"
  - label: "エンジン向けに最適化する"
    note: "圧縮・LOD・テクスチャの大きさなどを、設定する"
  - label: "ビルドに含めて確認する"
    note: "ゲームの中で表示し、見た目と負荷を確認する"
visual:
  kind: zones
  question: Blenderで作ったモデルは、ゲームの中で表示されるまでに何が変わる?
  legend:
    - key: raw
      label: 元データ(DCC)
      tone: gray
      mark: 元
    - key: mid
      label: 中間形式 FBX/glTF
      tone: blue
      mark: 中
    - key: imp
      label: 取り込み済み
      tone: cyan
      mark: 取
    - key: opt
      label: 最適化済み
      tone: green
      mark: ○
    - key: bad
      label: 設定ミス
      tone: amber
      mark: ×
  zones:
    - id: dcc
      label: DCCツール
      note: Maya/Blender
    - id: exp
      label: 書き出し
      note: FBX・glTF・PNG
    - id: eng
      label: エンジン
      note: インポート+最適化
    - id: build
      label: ビルド
      note: 実機で確認
  items:
    - id: model
      label: モデル
    - id: tex
      label: テクスチャ
  steps:
    - short: 素材を作る
      place:
        model: dcc
        tex: dcc
      state:
        model: raw
        tex: raw
      zoneFocus:
        - dcc
      verdict: モデルとテクスチャをDCCツールで作る。そのままではエンジン向けに最適化されていない
    - short: 書き出す
      place:
        model: exp
        tex: exp
      state:
        model: mid
        tex: mid
      highlight:
        - model
      zoneFocus:
        - exp
      verdict: FBXやglTF、PNGなどの中間形式へ変換する。座標系と単位の変換はここで決まる
    - short: 取り込む
      place:
        model: eng
        tex: eng
      state:
        model: imp
        tex: imp
      zoneFocus:
        - eng
      verdict: エンジンへインポートする。横倒しや極端な大きさは変換設定ミスのサイン
    - short: 最適化する
      state:
        model: opt
        tex: opt
      highlight:
        - tex
      zoneFocus:
        - eng
      verdict: ○ 圧縮・LOD・テクスチャの大きさを用途ごとに設定する。一律適用は画質か容量を損なう
    - short: ビルドで確認
      place:
        model: build
        tex: build
      zoneFocus:
        - build
      verdict: ○ ゲームの中で表示し、見た目と負荷の両方を確かめる
  summary: 元データ→中間形式→インポート→最適化→ビルド確認。素材が増える前に自動再インポートの仕組みを用意する。
tips:
  - 書き出し前に座標系(Y-up/Z-up)と単位をチームで決め、変換設定をスクリプトに固定するとよい
  - UIアイコンと背景テクスチャでは圧縮設定を分け、素材の用途ごとにプリセットを用意するとよい
  - 素材数が増える前に、変更を検知して自動で再インポートする仕組みを整えると更新作業が崩れない
---

## 概要

アセットパイプラインは、Maya/Blender等のDCCツールで作成したモデル・テクスチャ・アニメーションを、ゲームエンジンが実際に読み込める最適化された形式へ変換する一連の工程。[コンテナイメージのレイヤー構造](/foundations/container-image-layers)のビルドパイプラインと同様に、「元データ→中間処理→最終成果物」という変換の流れを持つ。

## 基礎文法

典型的なアセットパイプラインの流れ:

```
DCCツールでの作成(Maya/Blender)
  → エクスポート(FBX、glTF等の中間フォーマット)
  → インポート設定(圧縮、LOD生成等)
  → エンジン内部フォーマットへの変換
  → 実行時の読み込み
```

## つまずきやすい点

- DCCツールごとに座標系(Y-upかZ-upか等)や単位(メートルかセンチメートルか)が異なることがあり、エクスポート時にこれらの変換設定を誤ると、インポート後にモデルが横倒しになったり、極端に大きい/小さいサイズになったりする
- アセットのインポート設定(圧縮率、ミップマップの有無等)を、素材ごとの用途を考えずに一律で適用すると、必要以上に画質が劣化したり、逆に不要に容量が増えたりする。UIのアイコンと背景の風景テクスチャでは、求められる設定が異なることが多い
- パイプラインの各段階を手作業で行っていると、素材数が増えるにつれて更新作業が煩雑になる。自動化スクリプトや、変更を検知して自動的に再インポートする仕組み([CIパイプラインの基本ステージ](/foundations/ci-pipeline-basics)と同様の自動化の発想)を整備することが、中〜大規模なプロジェクトでは重要になる

## 実装例(コード)

```python
# Blenderからゲームエンジン向けにglTF形式でエクスポートするスクリプトの例
import bpy
bpy.ops.export_scene.gltf(filepath="output.glb", export_format='GLB')
```
