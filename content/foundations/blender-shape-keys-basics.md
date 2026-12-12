---
name: シェイプキーの基礎(Blender)
category: DCC
subcategory: Blender
summary: シェイプキーは、形の変化(表情など)を保存して、スライダーで混ぜ合わせる機能。
operationSteps:
  - label: 基準の形(Basis)を用意する
    note: シェイプキーの基準になる元の形を、最初に作る
  - label: 新しいシェイプキーを追加する
    note: 変形させたい形ごとに、キーを追加する
  - label: 形を変形して保存する
    note: キーを選んで、頂点を動かす。動かした形が、そのキーに記録される
  - label: スライダーで混ぜ合わせる
    note: 値を0〜1で変えると、基準の形から、変形した形へ滑らかに変わる
  - label: 値にキーフレームを打つ
    note: スライダーの値をアニメーションさせると、表情などを動かせる
visual:
  kind: bars
  question: スライダーの値を変えると、表情はどう混ざる?
  max: 100
  unit: '%'
  scaleLabel: キー値(0〜1を%表示。Basisは土台でスライダーなし)
  bars:
    - id: basis
      label: Basis(基準・土台)
      tone: gray
    - id: smile
      label: Smile
      tone: green
    - id: blink
      label: Blink
      tone: cyan
  steps:
    - short: Basis
      values:
        basis: 100
      labels:
        basis: 基準(土台)
        smile: '0'
        blink: '0'
      verdict: まず基準の形Basisを用意する。値0ではこの形のまま
    - short: キーを追加
      values:
        basis: 100
      labels:
        basis: 基準(土台)
        smile: '0'
        blink: '0'
      focus:
        - smile
      verdict: 笑顔用にSmileキーを追加する。追加しただけでは形は変わらない
    - short: 形を保存
      values:
        basis: 100
      labels:
        basis: 基準(土台)
        smile: '100'
        blink: '0'
      verdict: Smileを選んで口角を上げた形を記録する。値1でその形そのものになる
    - short: 混ぜ合わせる
      values:
        basis: 100
      labels:
        basis: 基準(土台)
        smile: '50'
        blink: '80'
      verdict: Smile 0.5とBlink 0.8を重ねると、半分の笑顔にまばたきが混ざる
    - short: キーフレーム
      values:
        basis: 100
      labels:
        basis: 基準(土台)
        smile: '90'
        blink: '0'
      focus:
        - smile
      verdict: ○ 値にキーフレームを打つと、表情の変化をアニメーションできる
  summary: Basisからの変形をキーごとに保存し、0〜1のスライダーで混ぜ合わせる。
tips:
  - 頂点の追加・削除は可能だが、変形の再調整が必要になることがあるので、大きな形はシェイプキーの前に確定させる。
  - 値を1超や0未満にすると強調された形になるため、意図しないときは範囲を制限する。
  - 複数キーは変形が重なるので、組み合わせた状態の見え方も確認しておく。
---

## 概要

シェイプキーは、メッシュの**形の変化を複数保存**して、スライダーで混ぜ合わせる機能。笑顔・怒り・まばたきなどの表情を作るときによく使う。ほかのDCCツールでは、ブレンドシェイプ(モーフターゲット)とも呼ばれる。

## 基礎文法

| 要素           | 役割                                   |
| -------------- | -------------------------------------- |
| Basis          | 基準になる元の形                       |
| キー           | 基準から変形した形の記録               |
| 値(スライダー) | 0で基準の形、1で変形した形。間は混ざる |

## つまずきやすい点

- 頂点の数や順序を変える編集(追加・削除など)をすると、シェイプキーとの対応が崩れる場合がある。シェイプキーを作る前に、形を確定させる
- 値を1より大きくしたり、0より小さくしたりすると、さらに強調された形になる。意図しないときは、範囲を制限する
- 複数のキーを同時に使うと、変形が重なる。重ねたときの見え方を確認する

## 実装例(コード)

```python
import bpy

obj = bpy.context.active_object
obj.shape_key_add(name="Basis")             # 基準の形
smile = obj.shape_key_add(name="Smile")     # 新しいキー
smile.value = 0.5                           # 半分だけ適用する
```
