---
name: "LineRendererの基礎(Unity)"
category: ツール別
subcategory: Unity
summary: "点をつないで線を描くコンポーネント。軌跡・照準線・グラフの描画に使う。"
operationSteps:
  - label: "LineRendererを付ける"
    note: "線を描くオブジェクトにコンポーネントを付ける"
  - label: "点の数を決める"
    note: "positionCountで、線を作る点の数を設定する"
  - label: "点の位置を設定する"
    note: "SetPositionで各点の座標を決め、途中に点Qを足して5点にする"
  - label: "太さと色を決める"
    note: "始点と終点の太さ、マテリアルで見た目を決める"
  - label: "点を動かして追従させる"
    note: "毎フレーム位置を更新すれば、軌跡のように動く線になる"
visual:
  kind: graph
  question: "点を増やすと、線の形はどう変わる?"
  legend:
    - { key: point, label: "線の点", tone: blue, mark: "点" }
    - { key: added, label: "追加した点", tone: green, mark: "新" }
  nodes:
    - { id: p0, label: "P0", x: 5, y: 75 }
    - { id: p1, label: "P1", x: 35, y: 35, hidden: true }
    - { id: p2, label: "P2", x: 65, y: 60, hidden: true }
    - { id: p3, label: "P3", x: 95, y: 25, hidden: true }
    - { id: q, label: "Q", x: 50, y: 30, hidden: true }
  edges:
    - { from: p0, to: p1 }
    - { from: p1, to: p2 }
    - { from: p2, to: p3 }
    - { from: p1, to: q }
    - { from: q, to: p2 }
  steps:
    - short: "付ける"
      nodes: { p0: point }
      verdict: "LineRendererを付けた。点はまだ1つで線にならない"
    - short: "点の数"
      nodes: { p1: point, p2: point, p3: point }
      verdict: "点の数を4にすると、P0からP3までの折れ線になる"
    - short: "位置を設定"
      nodes: { q: added }
      focus: [p1, q, p2]
      verdict: "点Qを足して5点にすると、折れ方が細かくなり曲線に近づく"
    - short: "太さと色"
      focus: [p0, p1, q, p2, p3]
      verdict: "太さは始点・終点で、色はマテリアルで決める"
    - short: "追従させる"
      focus: [p3]
      verdict: "○ 毎フレーム位置を更新すれば、動く物に追従する線になる"
  summary: "LineRendererは点の列をまっすぐつなぐ。点を増やすほど曲線らしくなる。"
tips:
  - "線が表示されないときは、マテリアルの設定と点の数を先に確かめる"
  - "座標がローカルかワールドかで線の付き方が変わるので、設定を意図して選ぶ"
  - "曲線らしく見せたいときは、点の数を増やして折れを細かくする"
---

## 概要

**LineRenderer**は、点の列をつないで線を描くコンポーネント。弾道の予測線、照準のガイド、グラフの線などに使う。

## 基礎文法

```csharp
[SerializeField] private LineRenderer line;

line.positionCount = 3;                 // 点の数
line.SetPosition(0, Vector3.zero);      // 点0の位置
line.SetPosition(1, new Vector3(1f, 1f, 0f));
line.SetPosition(2, new Vector3(2f, 0f, 0f));
line.startWidth = 0.1f;                 // 始点の太さ
line.endWidth = 0.1f;                   // 終点の太さ
line.useWorldSpace = true;              // ワールド座標で指定する
```

| 設定 | 意味 |
| --- | --- |
| `positionCount` | 線を作る点の数 |
| `SetPosition(i, pos)` | i番目の点の位置 |
| `startWidth` / `endWidth` | 始点・終点の太さ |
| `useWorldSpace` | 座標をワールドで扱うかどうか |

## つまずきやすい点

- 線は点と点の間をまっすぐつなぐ。曲線は点の数を増やして近似する
- マテリアルが設定されていないと、意図した色で表示されないことがある
- `useWorldSpace`がfalseだと、オブジェクトの移動に線全体が付いてくる。用途に合わせて選ぶ

## 実装例(コード)

```csharp
using UnityEngine;

public class AimLine : MonoBehaviour
{
    [SerializeField] private LineRenderer line;
    [SerializeField] private Transform muzzle;
    [SerializeField] private float length = 5f;

    private void Update()
    {
        line.positionCount = 2;
        line.SetPosition(0, muzzle.position);
        line.SetPosition(1, muzzle.position + muzzle.forward * length);
    }
}
```
