---
name: "Tilemapの基礎(Unity)"
category: ツール別
subcategory: "Unity"
summary: "格子状のタイルを並べて、2Dの地形やマップを作る。"
operationSteps:
  - label: "タイルの画像を用意する"
    note: "地面・壁など、同じ大きさのタイルの画像を用意する"
  - label: "タイルパレットを作る"
    note: "タイルをまとめた、パレットを作る"
  - label: "Tilemapを作る"
    note: "格子(Grid)の下に、Tilemapを作り、描画する層にする"
  - label: "パレットから塗る"
    note: "パレットのタイルを選び、ブラシのように、シーンへ塗る"
  - label: "コライダーを付ける"
    note: "Tilemap Colliderで、タイルに当たり判定を付ける"
visual:
  colLabel: 列
  cols:
    - '1'
    - '2'
    - '3'
    - '4'
    - '5'
    - '6'
    - '7'
    - '8'
  initial:
    - - ''
      - ''
      - ''
      - ''
      - ''
      - ''
      - ''
      - ''
    - - ''
      - ''
      - ''
      - ''
      - ''
      - ''
      - ''
      - ''
    - - ''
      - ''
      - ''
      - ''
      - ''
      - ''
      - ''
      - ''
    - - ''
      - ''
      - ''
      - ''
      - ''
      - ''
      - ''
      - ''
    - - ''
      - ''
      - ''
      - ''
      - ''
      - ''
      - ''
      - ''
  kind: grid
  legend:
    - key: ground
      label: 地面タイル
      mark: 地
      tone: green
    - key: wall
      label: 壁タイル
      mark: 壁
      tone: amber
    - key: collider
      label: 当たり判定あり
      mark: 当
      tone: pink
  question: パレットのタイルは、格子のどこにどう並ぶ?
  rowLabel: Tilemapの格子
  rows:
    - 上
    - 2段目
    - 3段目
    - 4段目
    - 地面
  steps:
    - focus:
        - 0,0
        - 0,1
      short: 画像を用意
      values:
        0,0: 地
        0,1: 壁
      verdict: 地面・壁など、同じ大きさのタイル画像を用意する。大きさがそろわないと継ぎ目がずれる
    - cells:
        0,0: ground
        0,1: wall
      focus:
        - 0,0
        - 0,1
      short: パレット作成
      verdict: タイルをパレットにまとめ、塗るタイルを選べるようにする
    - callout:
        label: 塗ったタイル
        value: 0マス
      clear: true
      short: Tilemap作成
      verdict: Gridの下にTilemapを作る。まだ何も塗られていない空の格子が描画する層になる
    - callout:
        label: 塗ったタイル
        value: 13マス
      cells:
        2,5: wall
        2,6: wall
        3,2: wall
        3,3: wall
        3,4: wall
        4,0: ground
        4,1: ground
        4,2: ground
        4,3: ground
        4,4: ground
        4,5: ground
        4,6: ground
        4,7: ground
      short: パレットから塗る
      values:
        2,5: 壁
        2,6: 壁
        3,2: 壁
        3,3: 壁
        3,4: 壁
        4,0: 地
        4,1: 地
        4,2: 地
        4,3: 地
        4,4: 地
        4,5: 地
        4,6: 地
        4,7: 地
      verdict: ○ ブラシのように塗ると、同じタイルの繰り返しで地面と足場ができる
    - cells:
        2,5: collider
        2,6: collider
        3,2: collider
        3,3: collider
        3,4: collider
        4,0: collider
        4,1: collider
        4,2: collider
        4,3: collider
        4,4: collider
        4,5: collider
        4,6: collider
        4,7: collider
      focus:
        - 3,2
        - 3,3
        - 3,4
        - 2,5
        - 2,6
        - 4,0
        - 4,7
      short: コライダー
      verdict: Tilemap Colliderを付けると、Collider TypeがNoneでない壁・地面タイルに当たり判定が付く。背景とは別のTilemapに分けると管理しやすい
  summary: Gridの下のTilemapに、パレットのタイルを繰り返し塗ってマップを作る。当たり判定はTilemap Colliderで付ける。
tips:
  - 継ぎ目がずれて見えたら、タイル画像の大きさが全部そろっているか確かめる
  - 背景と当たり判定は別のTilemapに分けておくと、後から直しやすい
  - コードで置くときはSetTileにセルの座標(Vector3Int)を渡す形で確かめるとよい
---

## 概要

**Tilemap**は、格子状に**タイルを並べて**、2Dのマップを作る機能。同じタイルを繰り返し使うので、効率よく広いマップを作れる。レイヤーごとに、Tilemapを分けて管理する。

## 基礎文法

| 要素 | 役割 |
| --- | --- |
| Grid | 格子の親。セルの大きさを決める |
| Tilemap | タイルを置く層 |
| Tile Palette | 塗るタイルを選ぶ道具 |

## つまずきやすい点

- タイルの画像の大きさが、そろっていないと、継ぎ目がずれる
- 背景と当たり判定を、別のTilemapに分けると、管理しやすい
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```csharp
using UnityEngine;
using UnityEngine.Tilemaps;

public class PlaceTile : MonoBehaviour
{
    [SerializeField] private Tilemap tilemap;
    [SerializeField] private TileBase tile;

    private void Start()
    {
        tilemap.SetTile(new Vector3Int(0, 0, 0), tile);  // セルにタイルを置く
    }
}
```
