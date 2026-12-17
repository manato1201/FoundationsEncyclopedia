---
name: モーショントラッキングの基礎(Blender)
category: DCC
subcategory: Blender
summary: 実写映像の特徴点を追跡し、撮影カメラの動きを3D空間に復元してCGと合成する工程。
operationSteps:
  - label: 映像を読み込む
    note: ムービークリップエディターで撮影した映像を開き、フレーム範囲を確認する
  - label: 特徴点にマーカーを置く
    note: 建物の角など、フレームをまたいで見分けられる点へマーカーを配置する
  - label: マーカーを追跡する
    note: 各マーカーを前後のフレームへ自動追跡し、ずれた所を手で直す
  - label: カメラの動きを解く
    note: 追跡結果からカメラ位置と向きを推定し、誤差の大きさを確認する
  - label: CGを置いて合成する
    note: 復元したカメラでCGをレンダリングし、実写と重ねて位置を合わせる
visual:
  kind: graph
  directed: true
  question: 実写の点の動きから、カメラの動きはどう分かる?
  legend:
    - { key: track, label: 追跡, tone: cyan, mark: 追 }
    - { key: solve, label: 推定, tone: violet, mark: 推 }
    - { key: done, label: 合成できる, tone: green, mark: 合 }
  nodes:
    - { id: clip, label: 実写映像, x: 12, y: 20 }
    - { id: marker, label: 特徴点, x: 50, y: 20 }
    - { id: path, label: 軌跡, x: 88, y: 20 }
    - { id: camera, label: 3Dカメラ, x: 88, y: 80 }
    - { id: cg, label: CG合成, x: 45, y: 80 }
  edges:
    - { from: clip, to: marker }
    - { from: marker, to: path }
    - { from: path, to: camera }
    - { from: camera, to: cg }
  steps:
    - short: 映像を開く
      nodes: { clip: track }
      notes: { clip: 範囲を決める }
      focus: [clip]
      verdict: 撮影した映像を読み込み、使うフレーム範囲を決める
    - short: マーカー配置
      nodes: { marker: track }
      edges: { "clip>marker": track }
      notes: { marker: 角・模様に置く }
      focus: [marker]
      verdict: 建物の角など、動き続けても見分けられる特徴点へマーカーを置く
    - short: 追跡
      nodes: { path: track }
      edges: { "marker>path": track }
      notes: { path: 位置の列を記録 }
      focus: [path]
      verdict: 各マーカーの画面上の位置をフレームごとに追跡する
    - short: カメラ推定
      nodes: { camera: solve }
      edges: { "path>camera": solve }
      notes: { camera: 位置と向き・誤差確認 }
      focus: [camera]
      verdict: 点の軌跡の変化から、カメラの位置と向きの変化を逆算する
    - short: 合成確認
      nodes: { clip: done, camera: done, cg: done }
      edges: { "camera>cg": done }
      notes: { cg: 実写に重ねて確認 }
      focus: [cg]
      callout: { value: 重なる, label: CGが実写に張り付く }
      verdict: ○ 復元したカメラで描いたCGが実写に張り付けば、合成の土台が完成
  summary: 特徴点の軌跡を集め、カメラの動きを逆算すると、実写にCGを置ける。
tips:
  - マーカーは画面全体へ散らすと、カメラ推定が安定しやすい
  - 動く被写体の上へマーカーを置くと、カメラの動きと混ざって誤差になる
  - 推定誤差が大きいマーカーは無理に残さず、外して解き直す方が安定する
---

## 概要

**モーショントラッキング**(カメラトラッキング)は、実写映像に写った特徴点の動きから、撮影カメラの位置と向きの変化を推定する工程。Blenderにはムービークリップエディターを中心としたトラッキング機能があり、復元したカメラを使ってCGを同じ動きでレンダリングし、実写へ合成できる。

原理は、静止した風景の点が画面上でどう動くかを見れば、カメラがどう動いたかを逆算できる、というもの。点の軌跡を多数集め、つじつまの合うカメラの動きと点の3D位置を同時に求める。

## 具体例

机の上にCGのキャラクターを立たせる映像では、机の角、壁の模様、床の継ぎ目など、動かない場所の特徴点へマーカーを置いて追跡する。カメラを推定できたら、机の平面に合わせて原点と縮尺を決め、キャラクターを配置する。カメラが横へ動くほど視差が付き、奥行きの推定が安定する。

推定の良し悪しは、再投影誤差(推定した点の位置と実際のマーカー位置のずれ)で判断する。誤差の大きいマーカーは、追跡がずれているか、動く物へ置かれている可能性が高い。

## よくある誤解・つまずきやすい点

- カメラがその場で回転するだけの映像では視差が付かず、奥行きとカメラ位置の推定が不安定になる。少しでも移動のある撮影が向く
- 人や車など動く被写体の上へ置いたマーカーは、カメラの動きと被写体の動きが混ざるため、推定を壊す
- マーカーの数は多ければよいわけではなく、正確に追跡できている点が画面全体へ散っていることが重要
- レンズの歪みが強い映像では、歪み補正をしないと画面の端でCGがずれることがある

## 実装例(コード)

追跡した点の移動量を集計する考え方は、次のような単純な計算が土台になる。

```python
# あるマーカーの画面上の位置(フレームごと)
positions = [(0.50, 0.50), (0.52, 0.50), (0.54, 0.51)]
moves = [(round(b[0] - a[0], 2), round(b[1] - a[1], 2))
         for a, b in zip(positions, positions[1:])]
print(moves)  # [(0.02, 0.0), (0.02, 0.01)] 右へ動き、後半は少し上へも動く
```

## まとめ

モーショントラッキングは「点の軌跡からカメラを逆算する」工程。動かない特徴点を正確に追い、誤差の大きい点を除き、原点と縮尺を決めることが、実写とCGを馴染ませる鍵になる。
