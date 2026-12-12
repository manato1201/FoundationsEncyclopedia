---
name: "RectTransformとアンカーの基礎(Unity)"
category: ツール別
subcategory: "Unity"
summary: "アンカーで、UIが画面のどこを基準に配置されるかを決める。画面サイズが変わっても崩れにくくする。"
operationSteps:
  - label: "UIの基準を決める"
    note: "画面の隅・中央・全体など、どこを基準に置くかを考える"
  - label: "アンカーを設定する"
    note: "親の矩形のどこに固定するかを、アンカーで指定する"
  - label: "位置と大きさを決める"
    note: "アンカーからの距離と、幅・高さを設定する"
  - label: "引き伸ばす設定を使う"
    note: "アンカーを広げると、親の大きさに合わせて、UIが伸び縮みする"
  - label: "画面のサイズを変えて確認する"
    note: "解像度を変えて、レイアウトが崩れないかを確かめる"
visual:
  columns:
    - id: point
      label: 1点アンカー
      tag: POINT
      tone: amber
      units:
        cols: 4
        count: 12
        label: 大きさは固定
    - id: stretch
      label: 範囲アンカー
      tag: STRETCH
      tone: green
      units:
        cols: 4
        count: 12
        label: 親に合わせて伸縮
  kind: compare
  question: 画面が広くなったとき、1点アンカーと範囲アンカーのUIはどうなる?
  steps:
    - cells:
        point:
          lit: 3
          text: 隅に置く
        stretch:
          lit: 12
          text: 全体に広げる
      short: 基準決定
      verdict: 右下のボタンは隅基準、背景パネルは全体基準と決める
    - cells:
        point:
          lit: 3
          text: Min=Max
        stretch:
          lit: 12
          text: Min≠Max
      short: アンカー設定
      verdict: Anchor Min/Max を同じ点にすれば大きさ固定でアンカー点に追従し、離せば範囲になる
    - cells:
        point:
          lit: 3
          text: 距離と大きさ固定
        stretch:
          lit: 12
          text: 余白だけ固定
      short: 位置と大きさ
      verdict: アンカーからの距離と幅・高さを設定する
    - cells:
        point:
          lit: 3
          mark: fair
          text: △ 大きさ不変
        stretch:
          lit: 12
          mark: good
          text: 親に追従
      short: 引き伸ばし
      verdict: ○ 範囲アンカーは親が広がると一緒に伸び、1点アンカーは大きさが変わらない
    - cells:
        point:
          lit: 3
          mark: good
          text: 隅に留まる
        stretch:
          lit: 12
          mark: good
          text: 覆い続ける
      short: 解像度確認
      verdict: 解像度を変えて、隅のボタンがずれずパネルが覆い続けるか確かめる
  summary: 固定したい物は1点アンカー、広げたい物は範囲アンカー。解像度を変えて確かめる。
tips:
  - 広げたいUIはアンカーを範囲にし、固定位置の Pos だけで配置しないようにする
  - 解像度を複数切り替えて、隅のボタンが画面外へ出ていないか確かめるとよい
  - 前後や位置がずれる場合は、Pivot が要素のどこにあるかも合わせて確かめる
---

## 概要

UIの要素は、**RectTransform**で配置される。**アンカー**は、親の矩形のどこに固定するかの基準。画面の隅に固定する、親いっぱいに広げる、といった設定で、解像度が変わっても、崩れにくいレイアウトを作れる。

## 基礎文法

| 設定 | 意味 |
| --- | --- |
| Anchor Min / Max | 親の矩形のどこに固定するか |
| Pivot | 要素自身の中心 |
| Offset | アンカーからの余白 |

## つまずきやすい点

- アンカーが1点だと、親が大きくなっても、要素の大きさは変わらない。広げたい場合は、アンカーを範囲にする
- 固定の位置(Pos X/Y)で配置すると、解像度が変わったときに、ずれる場合がある
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```csharp
using UnityEngine;

public class StretchUi : MonoBehaviour
{
    private void Start()
    {
        var rect = (RectTransform)transform;
        rect.anchorMin = Vector2.zero;   // 親の左下
        rect.anchorMax = Vector2.one;    // 親の右上(親いっぱいに広げる)
        rect.offsetMin = Vector2.zero;
        rect.offsetMax = Vector2.zero;
    }
}
```
