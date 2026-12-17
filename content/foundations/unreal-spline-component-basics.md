---
name: Spline Componentの基礎
category: ツール別
subcategory: UnrealEngine
summary: 制御点を結ぶ滑らかな曲線をレベルに置き、道・川・配置の基準線として使うコンポーネント。
operationSteps:
  - label: "制御点を置く"
    note: "曲線が通る点を、レベル上の位置として並べる"
  - label: "接線で曲がり方を決める"
    note: "各点の接線の向きと長さで、曲線の膨らみ方が変わる"
  - label: "距離で位置を取る"
    note: "始点からの距離を指定して、曲線上の位置と向きを取得する"
  - label: "等間隔に物を並べる"
    note: "街灯や柵などを、曲線に沿って一定間隔で配置する"
  - label: "閉じた輪にもできる"
    note: "終点と始点をつなぐと、周回コースのような輪になる"
visual:
  kind: graph
  question: "曲線に沿って街灯を等間隔に置くには、何を基準にする?"
  legend:
    - { key: point, label: "制御点", tone: violet, mark: "点" }
    - { key: placed, label: "配置した街灯", tone: green, mark: "灯" }
  nodes:
    - { id: p0, label: "P0", x: 8, y: 78 }
    - { id: p1, label: "P1", x: 34, y: 30 }
    - { id: p2, label: "P2", x: 64, y: 72 }
    - { id: p3, label: "P3", x: 92, y: 26 }
    - { id: l1, label: "灯1", x: 21, y: 52, hidden: true }
    - { id: l2, label: "灯2", x: 49, y: 48, hidden: true }
    - { id: l3, label: "灯3", x: 78, y: 50, hidden: true }
  edges:
    - { id: e01, from: p0, to: p1 }
    - { id: e12, from: p1, to: p2 }
    - { id: e23, from: p2, to: p3 }
    - { id: e30, from: p3, to: p0, hidden: true }
  steps:
    - nodes: { p0: point, p1: point, p2: point, p3: point }
      notes: { p0: "始点", p3: "終点" }
      focus: [p0, p1, p2, p3]
      short: "制御点"
      verdict: "曲線が通る制御点P0〜P3をレベル上に並べる"
    - edges: { e01: point, e12: point, e23: point }
      focus: [p1, p2]
      short: "接線"
      verdict: "各点の接線で曲がり方が決まり、点と点の間は滑らかにつながる"
    - nodes: { l1: placed }
      notes: { l1: "距離10m" }
      focus: [l1]
      short: "距離で取得"
      verdict: "始点から10mの位置を、距離を指定して取得する"
    - nodes: { l2: placed, l3: placed }
      notes: { l2: "距離20m", l3: "距離30m" }
      focus: [l1, l2, l3]
      short: "等間隔配置"
      verdict: "10m、20m、30mと距離を増やせば、曲線に沿って等間隔に並ぶ"
    - edges: { e30: point }
      notes: { p3: "始点へ接続" }
      focus: [p3, p0]
      short: "閉じた輪"
      verdict: "○ 終点と始点をつなげば、周回コースのような閉じた曲線になる"
  summary: "Splineは制御点と接線で決まる曲線。距離を指定して位置と向きを取り、配置の基準にする。"
tips:
  - 等間隔に並べるなら、点の番号ではなく始点からの距離を基準にする
  - 向きも必要な配置では、位置だけでなく回転も曲線から取得する
  - 曲線を変形させて見せるメッシュはSpline Mesh Componentの担当か確かめる
---

## 概要

**Spline Component**は、制御点を滑らかに結ぶ曲線をレベルに置くコンポーネント。道や川の中心線、カメラの移動経路、街灯や柵を並べる基準線として使う。曲線そのものはゲーム画面には描画されず(エディタでは線として見える)、「曲線上の位置と向き」を問い合わせるための道具。

## 基礎文法

| 操作 | 意味 |
| --- | --- |
| 制御点の追加・移動 | 曲線が通る点を決める |
| 接線の調整 | 点の前後で曲線がどう膨らむかを決める |
| `GetSplineLength()` | 曲線全体の長さを取得する |
| `GetLocationAtDistanceAlongSpline(距離, 座標系)` | 始点から指定距離の位置を取得する |
| `GetRotationAtDistanceAlongSpline(距離, 座標系)` | その地点での向きを取得する |

## つまずきやすい点

- 制御点の間隔は均等とは限らない。「点と点の中間」で配置すると間隔がばらつくため、等間隔配置は始点からの**距離**を基準にする
- よくある誤解は「Splineを置けば道の見た目もできる」こと。曲線は基準線だけで、路面メッシュは別途用意し、曲線に沿って変形させる場合はSpline Mesh Componentを使う
- 位置だけ取得して向きを固定すると、曲がり角で物が斜めを向く。回転も曲線から取得する
- 座標系(ワールドかローカルか)の指定を間違えると、Actorを動かしたときに配置だけ置いていかれる

## 実装例(コード)

```cpp
// 曲線に沿って10m(1000cm)間隔で位置と向きを取得する例
const float Length = Spline->GetSplineLength();
for (float Distance = 0.0f; Distance <= Length; Distance += 1000.0f)
{
    FVector Location = Spline->GetLocationAtDistanceAlongSpline(
        Distance, ESplineCoordinateSpace::World);
    FRotator Rotation = Spline->GetRotationAtDistanceAlongSpline(
        Distance, ESplineCoordinateSpace::World);
    // Location / Rotation に街灯などを配置する
}
```

## まとめ

Splineは制御点と接線で形が決まる曲線で、距離を指定して位置と向きを取り出せる。配置・経路・中心線の基準として使うのが基本。
