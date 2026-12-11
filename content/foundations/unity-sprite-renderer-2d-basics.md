---
name: "2DスプライトとSprite Rendererの基礎(Unity)"
category: ツール別
subcategory: "Unity"
summary: "2Dの画像をスプライトとして表示する。描画の順序や、ピクセルの見え方を設定する。"
operationSteps:
  - label: "画像をスプライトとして取り込む"
    note: "画像を、テクスチャタイプをSpriteにして、インポートする"
  - label: "シーンに配置する"
    note: "スプライトをシーンへ置くと、Sprite Rendererが付く"
  - label: "描画の順序を決める"
    note: "Sorting LayerとOrder in Layerで、前後関係を決める"
  - label: "ピクセルの見え方を整える"
    note: "ピクセルアートでは、Pixels Per Unitなどを合わせる"
  - label: "色や反転を調整する"
    note: "Colorで色味を変え、Flipで左右を反転する"
visual:
  items:
    - id: bg
      label: 背景
      tag: Background
    - id: char
      label: キャラ
      tag: Characters
    - id: fg
      label: 前景の草
      tag: Foreground
    - id: shadow
      label: キャラの影
      tag: Characters
  kind: tree
  legend:
    - key: front
      label: 手前に描く
      mark: 前
      tone: green
  mode: stack
  question: Sorting LayerとOrderで、背景・キャラ・前景の前後はどう決まる?
  steps:
    - short: 取り込み
      values:
        bg: '0'
        char: '0'
        fg: '0'
        shadow: '0'
      verdict: 画像を Sprite として取り込む。まだ前後は未設定
    - order:
        - fg
        - char
        - shadow
        - bg
      short: 配置
      verdict: シーンに置くと Sprite Renderer が付き、表示される
    - result: 奥から 背景 → 影 → キャラ → 前景
      short: 順序決定
      state:
        fg: front
      values:
        char: '0'
        shadow: '-1'
      verdict: ○ Sorting Layer で大きな順、Order in Layer で影(-1)をキャラの奥に置く
    - focus:
        - char
      short: ピクセル調整
      verdict: Pixels Per Unit を素材でそろえ、画面上の大きさのばらつきを防ぐ
    - focus:
        - char
      short: 色と反転
      verdict: Color で色味を変え、Flip で左右を反転して向きに合わせる
  summary: 前後は Sorting Layer と Order in Layer の2段で決まる。
  valueLabel: Order in Layer
tips:
  - 前後が合わないときは、Sorting Layer と Order in Layer の両方を確かめる
  - Pixels Per Unit は素材ごとにそろえ、置いたときの大きさがばらつかないか確かめるとよい
  - 影はキャラと同じレイヤーで Order を1つ下げると、前後関係を保ちやすい
---

## 概要

2Dのゲームでは、画像を**スプライト**として扱う。シーンに置くと、**Sprite Renderer**が付いて表示される。前後関係は**Sorting Layer**と**Order in Layer**で決める。

## 基礎文法

| 設定 | 意味 |
| --- | --- |
| Sorting Layer | 描画の大きなグループ(背景・キャラなど) |
| Order in Layer | 同じレイヤー内の前後 |
| Pixels Per Unit | 1ユニットあたりのピクセル数 |

## つまずきやすい点

- Pixels Per Unitの値で、画面上の大きさが変わる。複数の素材で、そろえる
- 前後関係が思ったとおりにならないときは、Sorting LayerとOrderの両方を確認する
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```csharp
using UnityEngine;

public class FlipSprite : MonoBehaviour
{
    [SerializeField] private SpriteRenderer sprite;

    public void FaceLeft(bool left)
    {
        sprite.flipX = left;  // 左右を反転する
    }
}
```
