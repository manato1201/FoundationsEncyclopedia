---
name: "カメラの基礎(Blender)"
category: DCC
subcategory: "Blender"
summary: "カメラの位置・向き・焦点距離で、画の見え方が決まる。画角を合わせて、構図を作る。"
operationSteps:
  - label: "カメラを追加する"
    note: "シーンに、カメラを追加する"
  - label: "位置と向きを決める"
    note: "見たい被写体に向けて、位置と向きを調整する"
  - label: "焦点距離を設定する"
    note: "数値で、広角か望遠かを決める。小さいほど広く映る"
  - label: "カメラビューで構図を確認する"
    note: "カメラの視点へ切り替えて、画面の見え方を確認する"
  - label: "出力の大きさを設定する"
    note: "解像度とアスペクト比を設定して、書き出す画の大きさを決める"
visual:
  kind: bars
  question: 焦点距離を小さくすると、映る範囲と被写体はどうなる?
  approx: true
  max: 100
  unit: '%'
  scaleLabel: 相対的な大きさ(目安)
  legend:
    - key: wide
      label: 広角(小さい焦点距離)
      tone: cyan
      mark: 広
    - key: tele
      label: 望遠(大きい焦点距離)
      tone: amber
      mark: 望
  bars:
    - id: range
      label: 映る範囲の広さ
    - id: subject
      label: 被写体の大きさ
  steps:
    - short: カメラを追加
      values:
        range: 50
        subject: 50
      verdict: シーンにカメラを追加しただけでは、まだ構図は決まっていない
    - short: 位置と向き
      values:
        range: 50
        subject: 65
      focus:
        - subject
      verdict: 被写体へ向けて近づくと、被写体は大きく映る。映る範囲の広さはまだ同じ
    - short: 焦点距離18mm
      values:
        range: 95
        subject: 30
      state:
        range: wide
        subject: wide
      focus:
        - range
      verdict: 焦点距離を小さくすると広角になり、広く映る代わりに被写体は小さくなる
    - short: カメラビュー
      values:
        range: 45
        subject: 70
      state:
        range: tele
        subject: tele
      focus:
        - subject
      verdict: 逆に焦点距離を大きくすると望遠になり、狭い範囲で遠くが大きく見える。カメラビューで構図を確かめる
    - short: 出力の大きさ
      values:
        range: 45
        subject: 70
      verdict: ○ 解像度とアスペクト比を決めれば、書き出す画の大きさが確定する
  summary: 位置・向き・焦点距離で画が決まる。小さい焦点距離は広く小さく、大きいと狭く大きく映る。
tips:
  - 構図はビューポートではなくカメラビューで確かめる。範囲外のものはレンダリングされない
  - 近い物や遠い物が切れて見えるときは、クリップの手前と奥の限界を確かめる
  - 焦点距離を変えたら、被写体との距離も合わせて構図を作り直す
---

## 概要

**カメラ**の見え方は、位置・向き・**焦点距離**で決まる。焦点距離が小さいほど広く映り(広角)、大きいほど狭く、遠くが大きく見える(望遠)。構図は、カメラビューで確認する。

## 基礎文法

| 設定 | 意味 |
| --- | --- |
| 焦点距離 | 画角を決める。小さいと広角 |
| 解像度 | 書き出す画像の大きさ |
| クリップ | 映る範囲の、手前と奥の限界 |

## つまずきやすい点

- カメラが映す範囲の外にあるものは、レンダリングされない。カメラビューで確認する
- クリップの範囲が狭いと、近いものや遠いものが、切れて見える
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```python
import bpy

cam_data = bpy.data.cameras.new("Cam")
cam_data.lens = 50  # 焦点距離(mm)
cam = bpy.data.objects.new("Cam", cam_data)
bpy.context.collection.objects.link(cam)
```
