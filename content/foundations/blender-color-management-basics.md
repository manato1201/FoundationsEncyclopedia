---
name: カラーマネジメントの基礎(Blender)
category: DCC
subcategory: Blender
summary: 内部のシーンリニアな値を、ビュー変換を通してモニター表示や保存用に変換する仕組み。見た目と保存値は別物。
operationSteps:
  - label: 内部の値と入力色空間を確認する
    note: 入力は色がsRGB・データがNon-Colorか確認し、内部は1を超える値も持つシーンリニアで計算される
  - label: 露出(Exposure)を調整する
    note: 全体の明るさを段(ストップ)単位で上下させ、基準を合わせる
  - label: ビュー変換(View Transform)を選ぶ
    note: 明部をなだらかに圧縮する変換か、素直な変換かを選ぶ。既定は版で異なる
  - label: 表示・保存の結果を確認する
    note: モニター表示やPNGなどは、ビュー変換を通した表示用の値になる
  - label: 書き出し形式と変換の有無を確認する
    note: OpenEXRは基本的にシーンリニアのまま保存される。形式で中身が違う点に注意する
visual:
  kind: compare
  question: 内部の値4.0のハイライトは、画面ではどう見える?
  approx: 点灯数は明るさの模式(16マス満点)
  columns:
    - { id: hi, label: "ハイライト 4.0", tag: HIGHLIGHT, tone: amber, units: { count: 16, cols: 4, label: 明るさ } }
    - { id: mid, label: "中間調 0.18", tag: MIDTONE, tone: violet, units: { count: 16, cols: 4, label: 明るさ } }
    - { id: shadow, label: "影 0.02", tag: SHADOW, tone: cyan, units: { count: 16, cols: 4, label: 明るさ } }
  steps:
    - short: 内部の値
      cells:
        hi: { lit: 16, order: all, mark: poor, text: "1を超え表示できない" }
        mid: { lit: 3, order: all, text: シーンリニアのまま }
        shadow: { lit: 1, order: all, text: シーンリニアのまま }
      verdict: レンダリング内部ではハイライトが4.0のように1を超える。モニターはそのまま表示できない
    - short: 露出を合わせる
      cells:
        hi: { lit: 16, order: all, text: まだ上限の先 }
        mid: { lit: 6, order: all, text: "基準が決まる" }
        shadow: { lit: 2, order: all, text: 一様に倍率が掛かる }
      verdict: 露出を上げ下げすると全ての値が一様に倍率で変わり、中間調の基準が決まる
    - short: ビュー変換
      cells:
        hi: { lit: 13, order: all, mark: good, text: "明部が圧縮され階調が残る" }
        mid: { lit: 6, order: all, text: 見た目の中間調へ }
        shadow: { lit: 2, order: all, text: 暗部も表示範囲へ }
      verdict: 明部を圧縮するビュー変換では、4.0の部分も白飛びしにくく階調が残る
    - short: 表示・保存
      cells:
        hi: { lit: 13, order: all, text: "モニター・PNGの見た目" }
        mid: { lit: 6, order: all, text: "モニター・PNGの見た目" }
        shadow: { lit: 2, order: all, text: "モニター・PNGの見た目" }
      verdict: 変換後の値がモニター表示やPNG保存に使われる。画面の色は変換を通した結果
    - short: 形式を確認
      cells:
        hi: { lit: 16, order: all, text: "OpenEXRは変換前が残る" }
        mid: { lit: 3, order: all, text: シーンリニアのまま }
        shadow: { lit: 1, order: all, text: シーンリニアのまま }
      verdict: ○ OpenEXR保存では基本的に変換前のシーンリニアが残る。形式で中身が違う点に注意する
  summary: 計算はシーンリニア、見た目はビュー変換を通した結果。保存形式で変換の有無が変わる。
tips:
  - 法線や粗さのテクスチャをsRGBで読むと値が歪むので、データ系はNon-Colorにする
  - 白飛びが気になるときはライトを弱める前に、ビュー変換と露出の組み合わせを確かめる
  - 合成や他ソフトへ渡す素材は、変換済みかシーンリニアかをファイル名やメモで区別する
---

## 概要

**カラーマネジメント**は、Blender内部の色の値と、モニター表示・ファイル保存の色とのあいだの変換を管理する仕組み。内部のレンダリングは**シーンリニア**という、物理的な明るさに比例した値で計算され、強い光の部分は1を大きく超える。モニターはその範囲を表示できないため、**ビュー変換(View Transform)**で見える範囲へ写してから表示する。明部を圧縮する変換では、白飛びしにくい階調になる。

ビュー変換の選択肢や既定値はBlenderの版によって異なる。明部をなだらかに丸める変換は写真らしい階調になり、素直な変換は色が鮮やかな反面、白飛びしやすい。

## 仕組み

| 要素 | 意味 |
| --- | --- |
| シーンリニア | 内部計算の値。1を超える明るさを持てる |
| 露出(Exposure) | 全体を段(ストップ)単位で明るく・暗くする倍率 |
| ビュー変換 | 表示範囲へ写す変換。明部の圧縮の仕方で階調の出方が変わる |
| 入力の色空間 | テクスチャをsRGB(色)かNon-Color(データ)として読むかの指定 |

## 具体例

窓から強い日差しが入る室内では、窓際の明るさが中間調の何十倍にもなる。シーンリニアのままでは窓際は真っ白に潰れるが、明部を圧縮するビュー変換を通すと明部がなだらかに圧縮され、窓の外の階調も室内の影も同時に見えるようになる。露出は、その写し方の中で全体の基準を決めるつまみになる。

## つまずきやすい点(よくある誤解)

- モニターで見えている色は変換後の結果であり、内部の値そのものではない
- 法線マップや粗さマップは「色」ではなくデータなので、Non-Colorで読まないと値が歪む
- PNG保存は表示用に変換された値、OpenEXR保存は基本的にシーンリニアの値で、同じ絵でも中身が違う
- 「素直な変換のほうが正確」とは限らず、明部の階調は圧縮する変換のほうが残る場合が多い

## 実装例(コード)

```python
import bpy

scene = bpy.context.scene
print(scene.view_settings.view_transform)   # 現在のビュー変換
print(scene.display_settings.display_device)  # 表示デバイス
scene.view_settings.exposure = 0.5          # 露出を半段上げる
```

ビュー変換の名前は版で異なるため、コードで固定する前に現在の設定を確認する。

## まとめ

計算はシーンリニア、見た目はビュー変換の結果、保存は形式次第。この3層を区別できると、白飛び・色のずれ・素材の受け渡しのトラブルを切り分けられる。
