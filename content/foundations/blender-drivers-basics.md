---
name: "ドライバーの基礎(Blender)"
category: DCC
subcategory: "Blender"
summary: "ある値から別の値を自動で計算して、連動させる。キーなしで動きの関係を作る。"
operationSteps:
  - label: "連動させたい値を決める"
    note: "動かされる側のプロパティ(例: 扉の回転)を決める"
  - label: "ドライバーを追加する"
    note: "そのプロパティに、ドライバー(自動計算の仕組み)を追加する"
  - label: "入力となる値を指定する"
    note: "元になる別のオブジェクトやプロパティを、変数として指定する"
  - label: "計算式を設定する"
    note: "式で、元の値から、動かされる側の値を計算する"
  - label: "元の値を動かして確認する"
    note: "元の値を変えると、連動して変わることを確かめる"
visual:
  kind: nodes
  question: 元の値を2倍にすると、扉の回転はどうなる?
  legend:
    - key: live
      label: 連動して変わる
      tone: green
      mark: 連
  nodes:
    - id: var
      label: 変数 var
      col: 0
      tag: INPUT
      tone: amber
      outputs:
        - 値
    - id: expr
      label: 式 var*0.5236
      col: 1
      tag: DRIVER
      tone: cyan
      inputs:
        - var
      outputs:
        - 結果
    - id: door
      label: 扉の回転
      col: 2
      tag: PROPERTY
      tone: pink
      inputs:
        - Rotation Z
  edges:
    - id: e1
      from: var.値
      to: expr.var
    - id: e2
      from: expr.結果
      to: door.Rotation Z
  steps:
    - short: 値を決める
      show:
        - door
      values:
        door.Rotation Z: 0°
      verdict: 動かされる側を決める。ここでは扉の回転で、まだ手でしか変わらない
    - short: ドライバー追加
      show:
        - expr
      connect:
        - e2
      verdict: 扉の回転にドライバー(自動計算の仕組み)を追加する
    - short: 入力を指定
      show:
        - var
      connect:
        - e1
      values:
        var.値: '1'
      verdict: 元になる値を変数として指定する。指定先が違うと、元の値が変わっても結果は変わらない
    - short: 式を設定
      flow:
        - e1
        - e2
      values:
        expr.結果: '0.5236'
        door.Rotation Z: 30°
      verdict: 回転はラジアンで扱うので、式は var*0.5236(30°)にする。varが1なら扉は30°開く。キーフレームは使わない
    - short: 動かして確認
      flow:
        - e1
        - e2
      values:
        var.値: '2'
        expr.結果: '1.0472'
        door.Rotation Z: 60°
      state:
        var: live
        expr: live
        door: live
      verdict: ○ varを2にすると扉は60°まで連動して開く。関係(式)で動きが決まる
  summary: 変数→式→プロパティの順に値が流れ、元の値を動かすだけで結果が追従する。
tips:
  - 連動しないときは、まず変数の指定先が正しいオブジェクトとプロパティか確かめる
  - 式は短く保ち、複雑な計算は複数のドライバーに分けると読み返しやすい
  - 元の値を少し動かして、結果が期待どおりの向きと量で変わるか確かめる
---

## 概要

**ドライバー**は、あるプロパティの値を、**別の値から計算して自動で決める**仕組み。キーフレームの代わりに、関係(式)で動きを決める。ボーンの回転に応じて形が変わる、といったリグで使う。

## 基礎文法

| 要素 | 役割 |
| --- | --- |
| ドライバー | 値を、計算式で決める仕組み |
| 変数 | 元になる値(別のプロパティなど) |
| 式 | 変数から、結果を計算する |

## つまずきやすい点

- 元の値が変わらなければ、結果も変わらない。変数の指定先が正しいかを確認する
- 式が複雑になると、分かりにくくなる。簡単な式に分ける
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```python
import bpy

obj = bpy.context.active_object
fcurve = obj.driver_add("location", 0)   # X位置にドライバーを追加する
fcurve.driver.expression = "frame / 10"  # フレームに応じて動かす
```
