---
name: Render TargetとScene Captureの基礎
category: ツール別
subcategory: UnrealEngine
summary: 別の視点から描いた映像をテクスチャに焼き、ミニマップ・監視カメラ・バックミラーのような表示に使う。
operationSteps:
  - label: "Render Targetを作る"
    note: "映像の受け皿になるテクスチャアセットを、解像度を決めて作る"
  - label: "Scene Captureを置く"
    note: "撮りたい視点にSceneCaptureComponent2Dを配置する"
  - label: "受け皿を指定する"
    note: "Texture TargetにRender Targetを設定し、描き先を結ぶ"
  - label: "撮影する"
    note: "毎フレーム自動、または必要なときだけCaptureSceneで撮る"
  - label: "画面に貼る"
    note: "マテリアルやUIにRender Targetを貼って、映像として見せる"
visual:
  kind: graph
  directed: true
  question: "監視カメラの映像は、どうやってモニターの画面に映る?"
  legend:
    - { key: prep, label: "受け皿", tone: cyan, mark: "受" }
    - { key: cam, label: "撮る視点", tone: violet, mark: "視" }
    - { key: filled, label: "映像あり", tone: green, mark: "映" }
    - { key: shown, label: "表示中", tone: blue, mark: "示" }
  nodes:
    - { id: scene, label: "レベルの風景", x: 22, y: 22, hidden: true }
    - { id: capture, label: "Scene Capture", x: 78, y: 22, hidden: true }
    - { id: target, label: "Render Target", x: 78, y: 78 }
    - { id: screen, label: "モニター・UI", x: 22, y: 78, hidden: true }
  edges:
    - { id: e1, from: scene, to: capture, label: "撮る" }
    - { id: e2, from: capture, to: target }
    - { id: e3, from: target, to: screen, label: "貼る" }
  steps:
    - short: "受け皿を作る"
      nodes: { target: prep }
      notes: { target: "空の受け皿" }
      focus: [target]
      verdict: "まず映像の受け皿になるRender Targetを、解像度を決めて作る"
    - short: "視点を置く"
      nodes: { scene: cam, capture: cam }
      edges: { e1: cam }
      notes: { scene: "撮られる側" }
      focus: [capture]
      verdict: "撮りたい場所にSceneCaptureComponent2Dを置く。向きがカメラの向きになる"
    - short: "描き先を指定"
      edges: { e2: prep }
      notes: { target: "描き先を指定" }
      focus: [target]
      verdict: "Texture TargetにRender Targetを指定し、映像の描き先を結ぶ"
    - short: "撮影"
      nodes: { target: filled }
      edges: { e2: filled }
      notes: { target: "最新の映像" }
      focus: [target]
      verdict: "CaptureSceneで撮るたびに、Render Targetの中身が最新の映像に置き換わる"
    - short: "画面に貼る"
      nodes: { screen: shown }
      edges: { e3: shown }
      notes: { screen: "監視映像" }
      focus: [screen]
      verdict: "○ モニターのマテリアルに貼れば、監視カメラの映像として見える"
  summary: "Scene Captureが撮り、Render Targetが受け取り、マテリアルやUIが貼る。3点セットで映像になる。"
tips:
  - 映像が真っ黒なら、Texture Targetの指定と撮影の有無を先に確かめる
  - 毎フレーム撮影は描画をもう1回行うため、解像度と頻度を絞る
  - ミニマップのような固定画は、撮影を止めて使い回せないか考える
---

## 概要

**Render Target**は、描画結果を書き込めるテクスチャ。**SceneCaptureComponent2D**は、置いた視点から見た風景をそのテクスチャへ描くコンポーネント。組み合わせると、監視カメラのモニター、ミニマップ、車のバックミラー、ポータルの向こう側のような「別の視点の映像」を画面の中に貼れる。

## 基礎文法

| 要素 | 役割 |
| --- | --- |
| Render Target(TextureRenderTarget2D) | 映像の受け皿。解像度と形式を持つ |
| SceneCaptureComponent2D | 撮る視点。位置と向きがカメラになる |
| `TextureTarget` | 描き先のRender Targetを指定するプロパティ |
| `CaptureScene()` | その場で1回撮影する |
| `bCaptureEveryFrame` | 毎フレーム自動で撮影するか |

## つまずきやすい点

- 撮影は「シーンをもう1回描く」処理で、解像度と頻度に比例して重くなる。ミニマップなら解像度を落とす、変化したときだけ撮る、といった絞り込みが要る
- よくある誤解は「Render Targetは普通のテクスチャと同じ」こと。中身は実行中に書き換わるため、貼った先の表示も撮影のたびに更新される
- 映像が真っ黒なときは、TextureTargetの指定漏れか、撮影が一度も走っていないことが多い
- 撮る対象を絞りたい場合は、表示・非表示にするActorの指定など、キャプチャ側の設定で調整する

## 実装例(コード)

```cpp
// 必要なときだけ1回撮影する例(毎フレーム撮影はbCaptureEveryFrame)
void AMonitor::RefreshImage()
{
    if (CaptureComponent && CaptureComponent->TextureTarget)
    {
        CaptureComponent->CaptureScene();
    }
}
```

## まとめ

撮る視点(Scene Capture)、受け皿(Render Target)、貼る場所(マテリアルやUI)の3点で、別の視点の映像を画面に組み込める。撮影コストの絞り込みが運用の要点。
