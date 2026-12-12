---
name: "Raycastの基礎(Unity)"
category: ツール別
subcategory: "Unity"
summary: "見えない光線を飛ばして、何に当たるかを調べる。視線の判定や、クリックした物体の取得に使う。"
operationSteps:
  - label: "始点と向きを決める"
    note: "光線を出す位置と、向き(方向)を決める"
  - label: "距離とレイヤーを決める"
    note: "どこまで調べるか、どのレイヤーを対象にするかを決める"
  - label: "Raycastを実行する"
    note: "Physics.Raycastで、光線を飛ばして、最初に当たったものを調べる"
  - label: "結果を受け取る"
    note: "RaycastHitから、当たったオブジェクトや、位置・法線を取得する"
  - label: "結果に応じて処理する"
    note: "当たったものに応じて、選択・攻撃・移動などの処理を行う"
visual:
  cols:
    - '1'
    - '2'
    - '3'
    - '4'
    - '5'
    - '6'
    - '7'
    - '8'
    - '9'
    - '10'
  kind: grid
  legend:
    - key: ray
      label: 光線
      mark: 線
      tone: amber
    - key: hit
      label: 当たった物
      mark: 当
      tone: pink
    - key: wall
      label: 壁
      mark: 壁
      tone: gray
  question: 光線を飛ばすと、壁の向こうの敵には当たる?
  rows:
    - '1'
    - '2'
    - '3'
    - '4'
    - '5'
  steps:
    - cells:
        2,5: wall
      short: 始点と向き
      values:
        2,0: 自分
        2,8: 敵
      verdict: 始点をプレイヤー、向きを前方に決める。壁の向こうに敵がいる
    - focus:
        - 2,0
      short: 距離とレイヤー
      verdict: 最大距離20と対象レイヤーを決め、自分のコライダーは除外する
    - cells:
        2,1: ray
        2,2: ray
        2,3: ray
        2,4: ray
        2,5: hit
      focus:
        - 2,5
      short: 実行
      verdict: Physics.Raycast が光線を飛ばし、最初に当たるものを探す
    - cells:
        2,5: hit
      short: 結果取得
      values:
        2,5: 壁
      verdict: × 当たったのは敵ではなく手前の壁。RaycastHit は壁の位置と法線を返す
    - focus:
        - 2,8
      short: 処理
      verdict: 結果に応じて処理する。敵に当てたいなら壁のない位置から撃つ
  summary: Raycast が返すのは最初に当たったコライダー。遮蔽物があると向こうには届かない。
tips:
  - 当たらないときは、対象にコライダーが付いているかとレイヤーの指定をまず確かめる
  - 自分自身に当たる場合は、レイヤーで自分のコライダーを除外してから撃つとよい
  - 毎フレーム撃つ箇所は RaycastNonAlloc で確保なしにし、GC Alloc が増えていないか確かめる
---

## 概要

**Raycast**は、ある点から、ある方向へ**光線を飛ばし**、最初に当たったコライダーを調べる機能。敵に当たったか、足元に地面があるか、クリックした位置に何があるかなどを、判定できる。

## 基礎文法

| 引数 | 意味 |
| --- | --- |
| origin | 光線の始点 |
| direction | 光線の向き |
| maxDistance | 調べる最大の距離 |
| layerMask | 対象のレイヤー |

## つまずきやすい点

- 対象のオブジェクトに、コライダーが付いていないと、当たらない
- 自分自身のコライダーに、当たってしまう場合がある。レイヤーで除外する
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```csharp
using UnityEngine;

public class Shooter : MonoBehaviour
{
    [SerializeField] private LayerMask targetLayers;  // 自分のレイヤーを除いた対象レイヤー

    private void Update()
    {
        if (Physics.Raycast(transform.position, transform.forward, out RaycastHit hit, 20f, targetLayers))
        {
            Debug.Log(hit.collider.name);  // 当たったオブジェクトの名前
        }
    }
}
```
