---
name: "FBX・glTFの書き出しの基礎(Houdini)"
category: DCC
subcategory: "Houdini"
summary: "Houdiniで作ったモデルやアニメーションを、ゲームエンジンなどへ渡す。"
operationSteps:
  - label: "書き出す内容を整える"
    note: "不要な要素を消し、スケール・向き・名前を整える"
  - label: "書き出す形式を選ぶ"
    note: "FBXやglTFなど、取り込み先に合う形式を選ぶ"
  - label: "必要な属性を確認する"
    note: "UV・法線・カラーなど、渡したい情報が含まれているかを確認する"
  - label: "書き出す"
    note: "出力先を決めて、ファイルを書き出す"
  - label: "取り込み先で確認する"
    note: "大きさ・向き・見た目が、意図どおりかを確かめる"
visual:
  kind: zones
  question: モデルをゲームエンジンへ渡すと、大きさや向きはどうなる?
  legend:
    - { key: ready, label: 整えた, tone: green, mark: 整 }
    - { key: check, label: 確認中, tone: amber, mark: 確 }
    - { key: bad, label: ずれている, tone: pink, mark: ず }
  zones:
    - { id: houdini, label: Houdini, note: 整える(元データは残る) }
    - { id: file, label: FBX / glTF, note: ファイルで渡す(コピー) }
    - { id: engine, label: 取り込み先, note: 実寸で確認する }
  items:
    - { id: h-model, label: モデル本体 }
    - { id: h-attr, label: UV・法線・カラー }
    - { id: h-scale, label: スケール・向き・名前 }
    - { id: h-junk, label: 不要な要素 }
    - { id: f-model, label: モデル本体 }
    - { id: f-attr, label: UV・法線・カラー }
    - { id: f-scale, label: スケール・向き・名前 }
    - { id: f-anim, label: アニメーション }
    - { id: e-model, label: モデル(実寸) }
    - { id: e-attr, label: UV・法線・カラー }
    - { id: e-scale, label: スケール・向き }
    - { id: e-name, label: 名前 }
  steps:
    - short: 整える
      verdict: ○ 不要な要素を消し、スケール・向き・名前を整える
      place: { h-model: houdini, h-attr: houdini, h-scale: houdini, h-junk: houdini }
      state: { h-model: ready, h-attr: ready, h-scale: ready, h-junk: bad }
      highlight: [h-model, h-junk]
    - short: 形式を選ぶ
      verdict: ○ 取り込み先に合うFBXかglTFを選ぶ
      zoneFocus: [file]
      place: { h-junk: null }
    - short: 属性を確認
      verdict: ○ UV・法線・カラーが含まれているか書き出し前に見る
      state: { h-attr: check }
      highlight: [h-attr, h-scale]
    - short: 書き出す
      verdict: ○ ファイルとして渡す。ここで情報が落ちると先では戻らない
      place: { f-model: file, f-attr: file, f-scale: file, f-anim: file }
      state: { f-model: ready, f-attr: check, f-scale: ready, f-anim: check }
      highlight: [f-model, f-attr]
    - short: 取り込み先で確認
      verdict: △ 単位や軸が違うと大きさ・向きがずれる。実寸で確かめる
      place: { e-model: engine, e-attr: engine, e-scale: engine, e-name: engine }
      state: { e-model: bad, e-attr: check, e-scale: bad, e-name: ready }
      highlight: [e-model, e-scale]
  summary: 書き出しは整える・形式・属性確認・書き出し・取り込み先確認までが1セット。
tips:
  - 書き出し直後に取り込み先で実寸と向きを確かめ、単位や軸のずれを早く見つける
  - UVや法線が落ちていないか、書き出し前の属性一覧で確かめるとよい
  - アニメーションやリグは形式で扱いが違うので、必要な情報が渡ったか取り込み先で見る
---

## 概要

Houdiniで作ったものを、ほかのソフトやゲームエンジンへ渡すときは、**FBX**や**glTF**などで書き出す。UVや法線などの情報が、含まれているかを確認し、取り込み先で見え方を確かめる。

## 基礎文法

| 確認項目 | 内容 |
| --- | --- |
| スケール・向き | ソフトごとに、単位や軸が違う |
| 属性 | UV・法線・カラーなどが含まれているか |

## つまずきやすい点

- 使えるノードや、書き出せる範囲は、Houdiniのバージョンや、形式によって異なる。使っている版のドキュメントを確認する
- アニメーションやリグの扱いは、形式と設定で違う。必要な情報が渡せているかを確認する
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```text
# 流れの目安
整える → 形式を選ぶ → 属性を確認 → 書き出し → 取り込み先で確認
```
