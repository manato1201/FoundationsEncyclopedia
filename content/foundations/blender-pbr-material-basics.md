---
name: "PBRマテリアルの基礎(Blender)"
category: DCC
subcategory: "Blender"
summary: "ベースカラー・粗さ・金属感の3つで、現実に近い質感を作る。"
operationSteps:
  - label: "マテリアルを作る"
    note: "オブジェクトに、新しいマテリアルを作る"
  - label: "Principled BSDFを使う"
    note: "多くの質感を、1つのノードで表せる、標準のシェーダーを使う"
  - label: "ベースカラーを設定する"
    note: "表面の基本の色を決める"
  - label: "粗さと金属感を設定する"
    note: "粗さ(つるつる〜ざらざら)と、金属かどうかを設定する"
  - label: "テクスチャをつないで質感を足す"
    note: "画像を、色や粗さへつないで、細かい模様やムラを加える"
visual:
  kind: nodes
  question: 粗さと金属感を変えると、同じ色の面はどう見える?
  legend:
    - key: done
      label: 描画に使われる
      tone: green
      mark: ✓
  nodes:
    - id: tex
      label: Image Texture
      col: 0
      tag: TEXTURE
      tone: amber
      outputs:
        - Color
        - Alpha
    - id: bsdf
      label: Principled BSDF
      col: 1
      tag: SHADER
      tone: green
      inputs:
        - Base Color
        - Roughness
        - Metallic
      outputs:
        - BSDF
    - id: out
      label: Material Output
      col: 2
      tag: OUTPUT
      tone: pink
      inputs:
        - Surface
  edges:
    - id: e1
      from: tex.Color
      to: bsdf.Base Color
    - id: e2
      from: bsdf.BSDF
      to: out.Surface
  steps:
    - short: マテリアル
      show:
        - bsdf
        - out
      connect:
        - e2
      values:
        bsdf.Base Color: 灰色
        bsdf.Roughness: '0.5'
        bsdf.Metallic: '0.0'
      verdict: 新しいマテリアルは Principled BSDF が Material Output につながった状態から始まる
    - short: BSDF
      focus:
        - bsdf
      verdict: ○ 色・粗さ・金属感を1つの Principled BSDF でまとめて扱う
    - short: ベースカラー
      values:
        bsdf.Base Color: 赤
      verdict: Base Color を赤にすると、表面の基本の色が赤になる
    - short: 粗さ・金属感
      values:
        bsdf.Roughness: '0.3'
        bsdf.Metallic: '1.0'
      verdict: Metallic=1.0、Roughness=0.3 で、つるっとした金属の見た目になる
    - short: テクスチャ
      show:
        - tex
      connect:
        - e1
      flow:
        - e1
        - e2
      state:
        tex: done
        bsdf: done
        out: done
      verdict: 画像を Base Color へつなぐと、単色の代わりに模様やムラが色になる
  summary: ベースカラーで色、Roughness(0=鏡面〜1=粗い)と Metallic(0=非金属、1=金属)で質感を決める。
tips:
  - Metallicは0か1を基本にし、中間値は錆びや汚れの境目だけに使うと質感が破綻しにくい。
  - 粗さ用の画像など色以外のテクスチャは、色空間をNon-Color側に合わせてからつなぐと値がずれない。
  - 質感の確認は、粗さを0と1の両極に振って見比べると効き具合を掴みやすい。
---

## 概要

**PBR**(物理ベースのレンダリング)は、現実の光の振る舞いに近づけた、質感の表し方。BlenderのPrincipled BSDFでは、**ベースカラー・粗さ(Roughness)・金属感(Metallic)**を中心に設定する。

## 基礎文法

| 項目 | 意味 |
| --- | --- |
| Base Color | 表面の基本の色 |
| Roughness | 0で鏡のように滑らか、1で粗い |
| Metallic | 0で非金属、1で金属 |

## つまずきやすい点

- 金属感は、ほとんどが0か1。中間の値は、錆びや汚れの境目などに使う
- テクスチャの色空間を間違えると、色や粗さがずれる。色以外のテクスチャは、色空間を調整する
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```python
import bpy

mat = bpy.data.materials.new("Metal")
mat.use_nodes = True
bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
bsdf.inputs["Metallic"].default_value = 1.0
bsdf.inputs["Roughness"].default_value = 0.3
```
