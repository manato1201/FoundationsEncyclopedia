---
name: "Cameraコンポーネントの基礎(Unity)"
category: ツール別
subcategory: Unity
summary: "シーンを画面に映す視点。画角と、映す距離の範囲で、見えるものが決まる。"
operationSteps:
  - label: "Cameraを置く"
    note: "カメラの位置と向きが、そのまま視点になる"
  - label: "画角(Field of View)を決める"
    note: "大きいほど広く、小さいほど望遠のように映る"
  - label: "映す距離の範囲を決める"
    note: "近すぎるものと遠すぎるものは映らない"
  - label: "投影の種類を選ぶ"
    note: "遠近感のあるPerspectiveか、平行投影のOrthographicか選ぶ"
  - label: "Gameビューで確認する"
    note: "実際に映る範囲と、切れてしまう物がないか見る"
visual:
  kind: graph
  question: "カメラに映るのは、どの範囲の物?"
  directed: true
  legend:
    - { key: seen, label: "映る", tone: green, mark: "映" }
    - { key: unseen, label: "映らない", tone: gray, mark: "外" }
    - { key: cam, label: "カメラ", tone: blue, mark: "視" }
  nodes:
    - { id: camera, label: "カメラ", x: 8, y: 50 }
    - { id: nearWall, label: "手前の壁", x: 30, y: 50 }
    - { id: hero, label: "主人公", x: 55, y: 50 }
    - { id: sideTree, label: "横の木", x: 72, y: 10 }
    - { id: farMt, label: "遠くの山", x: 93, y: 50 }
    - { id: rayTop, label: "画角の端", x: 93, y: 6 }
    - { id: rayBottom, label: "画角の端", x: 93, y: 94 }
  edges:
    - { from: camera, to: rayTop }
    - { from: camera, to: rayBottom }
    - { from: camera, to: nearWall }
    - { from: camera, to: hero }
    - { from: camera, to: sideTree }
    - { from: camera, to: farMt }
  steps:
    - short: "カメラを置く"
      nodes: { camera: cam, hero: seen, nearWall: unseen, sideTree: unseen, farMt: unseen }
      edges: { "camera>hero": seen, "camera>nearWall": unseen, "camera>sideTree": unseen, "camera>farMt": unseen }
      notes: { nearWall: "近すぎ", sideTree: "画角の外", farMt: "遠すぎ" }
      focus: [camera, hero]
      verdict: "上から見た図。主人公だけが視錐台の中。手前・横・遠くは範囲の外"
    - short: "画角を広げる"
      nodes: { sideTree: seen }
      edges: { "camera>sideTree": seen, "camera>rayTop": seen, "camera>rayBottom": seen }
      notes: { sideTree: "画角に入った", rayTop: "広げた画角" }
      focus: [sideTree]
      verdict: "画角(Field of View)を広げると、端の線が開いて横の木が入る"
    - short: "距離の範囲"
      nodes: { farMt: seen }
      edges: { "camera>farMt": seen }
      notes: { farMt: "遠くの限界内" }
      focus: [farMt, nearWall]
      verdict: "遠くの限界を伸ばすと山も映る。手前の壁は近い限界より手前で映らないまま"
    - short: "投影を選ぶ"
      notes: { camera: "Perspective" }
      focus: [camera]
      verdict: "画角はPerspective用。Orthographicは表示範囲の大きさ(Size)で決まる"
    - short: "確認"
      focus: [hero, sideTree, farMt]
      callout: { value: "映る 3つ", label: "手前の壁だけ外" }
      verdict: "○ 映る3つと映らない手前の壁を、Gameビューで確かめる"
  summary: "映るかどうかは画角と距離の範囲で決まる。範囲外の物は描画されない。"
tips:
  - "物が消えたら、画角の外か、距離の範囲の外かを先に疑う"
  - "距離の範囲を広げすぎると前後の重なり判定が荒くなるので、必要な分だけにする"
  - "2DではOrthographicが基本で、表示範囲は画角ではなくSizeで調整する"
---

## 概要

**Camera**は、シーンを画面に映す視点のコンポーネント。カメラの位置・向きに加え、画角と映す距離の範囲が、画面に見えるものを決める。

## 基礎文法

```csharp
Camera cam = Camera.main;      // MainCameraタグのカメラ
cam.fieldOfView = 60f;         // 画角(度)。Perspectiveのときだけ効く
cam.orthographicSize = 5f;     // Orthographic時の表示範囲の半分の高さ
cam.nearClipPlane = 0.3f;      // これより近い物は映らない
cam.farClipPlane = 100f;       // これより遠い物は映らない
cam.orthographic = false;      // trueで平行投影
```

| 設定 | 意味 |
| --- | --- |
| Field of View | 画角(Perspectiveのみ)。大きいほど広角、小さいほど望遠 |
| Size(Orthographic) | 平行投影時の表示範囲の半分の高さ |
| Clipping Planes | 映す距離の範囲(手前と奥の限界) |
| Projection | Perspective(遠近感あり)かOrthographic(平行投影) |

## つまずきやすい点

- 手前すぎる物・遠すぎる物・画角の外の物は映らない。「消えた」原因の多くはこの範囲外
- 距離の範囲を必要以上に広げると、前後の重なりの判定精度が落ち、面同士がちらつくことがある
- `Camera.main`はMainCameraタグの付いたカメラを指す。タグが無いとnullになる

## 実装例(コード)

```csharp
using UnityEngine;

public class CameraZoom : MonoBehaviour
{
    [SerializeField] private Camera cam;

    public void SetZoom(bool zoomed)
    {
        // 画角を小さくすると望遠のように大きく映る
        cam.fieldOfView = zoomed ? 30f : 60f;
    }
}
```
