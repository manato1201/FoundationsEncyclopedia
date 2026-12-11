---
name: Solaris(LOP)の基礎(Houdini)
category: DCC
subcategory: Houdini
summary: Solarisは、USDというシーン記述を使って、ライティングやレイアウトをノードで組む環境。
operationSteps:
  - label: シーンの部品を読み込む
    note: モデルやカメラなどを、USDの形式で読み込む
  - label: ノードで構成を組む
    note: LOPのノードをつないで、配置・マテリアル・ライトなどを、層として積み重ねる
  - label: 変更を重ねて上書きする
    note: 元のデータは書き換えず、上に変更を重ねる。あとから外したり、差し替えたりしやすい
  - label: ライトとカメラを設定する
    note: ライトとカメラを置いて、見た目を調整する
  - label: レンダリングして確認する
    note: レンダラーを通して仕上がりを確認し、必要なら出力する
visual:
  kind: tree
  mode: stack
  question: 元のデータを書き換えずに、見た目を変えるにはどうなる?
  legend:
    - key: base
      label: 読み込んだ元データ
      tone: gray
      mark: 元
    - key: over
      label: 上に重ねた変更
      tone: amber
      mark: 変
  valueLabel: この層の役割
  items:
    - id: camera
      label: カメラ・ライト
      hidden: true
      note: 見た目の調整
    - id: material
      label: マテリアル変更
      hidden: true
      note: 色を上書き
    - id: layout
      label: 配置(レイアウト)
      hidden: true
      note: 位置を決める
    - id: model
      label: モデル(USD)
      note: 元のデータ
  steps:
    - short: 読み込み
      state:
        model: base
      values:
        model: 元データ
      focus:
        - model
      verdict: モデルをUSDとして読み込んだ。元はそのまま
    - short: 層を積む
      reveal:
        - layout
        - material
      state:
        layout: over
        material: over
      values:
        layout: 配置
        material: 色
      focus:
        - layout
        - material
      verdict: LOPノードで配置とマテリアルを層として積む
    - short: 上書き
      values:
        material: 色を赤に上書き
      focus:
        - material
      verdict: ○ 変更は上の層だけ。元のモデルは書き換わらない
    - short: ライト
      reveal:
        - camera
      state:
        camera: over
      values:
        camera: ライトとカメラ
      focus:
        - camera
      verdict: ライトとカメラも層として上に足す
    - short: レンダー
      run:
        - model
        - layout
        - material
        - camera
      result: ステージ全体をレンダリング
      verdict: ○ 積み重なった層全体がステージとして描かれる
  summary: Solarisは元データを壊さず、変更を層で重ねる。外したい変更は、その層を外せばよい。
tips:
  - 同じパスへの上書きはノードの並び順で結果が決まるので、順序を変えたら見た目を確かめる
  - 変更を1つの層に詰め込まず、配置・マテリアル・ライトで層を分けると外しやすくなる
  - SOPの感覚で元を直そうとせず、まず上に変更の層を足す形で考えるとよい
---

## 概要

Solarisは、Houdiniの中で、**USD**(Universal Scene Description)というシーンの記述形式を使って、レイアウト・ライティング・レンダリングを行う環境。ノードは**LOP**(Lighting Operators)と呼ばれる。シーンを層のように重ねて組むため、元のデータを壊さず、変更を管理しやすい。

## 基礎文法

| 要素     | 役割                    |
| -------- | ----------------------- |
| USD      | シーンを記述する形式    |
| LOP      | USDのシーンを組むノード |
| ステージ | 組み上がったシーン全体  |

## つまずきやすい点

- USDの概念(層・上書き・参照)が、SOPの考え方と異なる。「元に重ねる」感覚に慣れる必要がある
- 同じ名前のパスを指定したとき、上書きの順序で結果が変わる。ノードの並び順を確認する
- Solarisの機能や名前は、Houdiniのバージョンで変わる場合がある。使っている版のドキュメントで確認する

## 実装例(コード)

```python
import hou

stage = hou.node("/").createNode("lopnet", "my_stage")  # LOPのネットワークを作る(構成はバージョンで異なる場合がある)
```
