---
name: "FBXとglTFの書き出しの基礎(Blender)"
category: DCC
subcategory: "Blender"
summary: "ゲームエンジンなどへ、モデルやアニメーションを、FBXやglTFで渡す。"
operationSteps:
  - label: "書き出す前にシーンを整える"
    note: "不要なオブジェクトを消し、名前・スケール・向きを整える"
  - label: "トランスフォームを適用する"
    note: "スケールなどを適用して、値を整理する"
  - label: "書き出す形式を選ぶ"
    note: "FBXかglTFかを、取り込み先に合わせて選ぶ"
  - label: "オプションを確認して書き出す"
    note: "選択したものだけを出すか、アニメーションを含めるかなどを決める"
  - label: "取り込み先で確認する"
    note: "大きさ・向き・質感が、意図どおりかを確かめる"
visual:
  kind: zones
  question: モデルを書き出すと、質感やアニメはどこまで渡る?
  legend:
    - key: raw
      label: 整理前
      tone: amber
      mark: 前
    - key: ready
      label: 書き出し可能
      tone: cyan
      mark: 可
    - key: arrived
      label: 取り込み先で確認済み
      tone: green
      mark: 済
  zones:
    - id: blender
      label: Blenderのシーン
      note: 名前・スケール・向きを整える
    - id: file
      label: FBX / glTFファイル
      note: 形式で渡せる範囲が変わる
    - id: engine
      label: 取り込み先
      note: ゲームエンジンやWeb
  items:
    - id: model
      label: モデル
    - id: anim
      label: アニメーション
    - id: mat
      label: 質感(マテリアル)
    - id: junk
      label: 不要なオブジェクト
  steps:
    - short: シーンを整える
      place:
        model: blender
        anim: blender
        mat: blender
        junk: blender
      state:
        model: raw
        anim: raw
        mat: raw
        junk: raw
      highlight:
        - junk
      verdict: 不要なオブジェクトを消し、名前・スケール・向きを整える
    - short: 適用する
      place:
        junk: null
      state:
        model: ready
        anim: ready
        mat: ready
      verdict: トランスフォームを適用して値を整理する。大きさや向きのずれを防ぐ
    - short: 形式を選ぶ
      zoneFocus:
        - file
      verdict: 取り込み先に合わせて選ぶ。FBXはゲームエンジン連携、glTFはWeb向けの軽い形式
    - short: 書き出す
      place:
        model: file
        anim: file
        mat: file
      highlight:
        - model
        - anim
        - mat
      verdict: 選択したものだけ出すか、アニメーションを含めるかを決めて書き出す。質感は渡せる範囲が形式で違う
    - short: 取り込み先で確認
      place:
        model: engine
        anim: engine
        mat: engine
      state:
        model: arrived
        anim: arrived
        mat: arrived
      zoneFocus:
        - engine
      verdict: △ 大きさ・向き・質感が意図どおりか確かめる。軸や単位はソフトごとに違う
  summary: 整理→適用→形式選択→書き出し→取り込み先確認。ずれは最後の確認で拾う。
tips:
  - 書き出し前に不要なオブジェクトを消し、選択したものだけ出す設定か確かめる
  - 軸の向きと単位は取り込み先に合わせて設定し、1回小さく書き出して確かめる
  - 質感は形式で渡せる範囲が違うので、取り込み先で見た目を必ず確かめる
---

## 概要

Blenderで作ったモデルを、ゲームエンジンやほかのソフトへ渡すときは、**FBX**や**glTF**で書き出す。大きさや向きの違いが出やすいので、書き出し前の整理と、取り込み先での確認が大切。

## 基礎文法

| 形式 | 特徴 |
| --- | --- |
| FBX | 広く使われる。ゲームエンジンとの連携に多く使われる |
| glTF | Web向けなどに使われる、軽い形式 |

## つまずきやすい点

- 軸の向きや単位が、ソフトごとに違う。書き出しの設定で、合わせる
- 質感(マテリアル)の情報は、形式や設定によって、渡せる範囲が違う
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```python
import bpy

bpy.ops.export_scene.fbx(filepath="out.fbx", use_selection=True)
bpy.ops.export_scene.gltf(filepath="out.glb")
```
