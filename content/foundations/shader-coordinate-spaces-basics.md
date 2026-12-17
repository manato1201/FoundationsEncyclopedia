---
name: 座標空間の基礎
category: プログラミング言語
subcategory: シェーダー言語
summary: 頂点はモデル→ワールド→ビュー→クリップと座標空間を移りながら画面位置になる。各空間の役割の区別が核。
operationSteps:
  - label: モデル空間から始める
    note: モデル自身の原点基準の座標
  - label: ワールド空間へ移す
    note: 配置位置・回転・拡大を反映する
  - label: ビュー空間へ移す
    note: カメラから見た位置に直す
  - label: クリップ空間へ移す
    note: 透視投影を掛け、wで割る前の形になる
  - label: 画面位置になる
    note: wで割ったNDCからピクセル位置が決まる
visual:
  kind: graph
  directed: true
  question: 頂点(1, 2, 0)は、空間を移るごとにどういう値になる?
  legend:
    - { key: done, label: "変換済み", tone: green, mark: "済" }
    - { key: now, label: "いまの空間", tone: amber, mark: "今" }
  nodes:
    - { id: model, label: "モデル", x: 8, y: 50 }
    - { id: world, label: "ワールド", x: 30, y: 50 }
    - { id: view, label: "ビュー", x: 52, y: 50 }
    - { id: clip, label: "クリップ", x: 74, y: 50 }
    - { id: screen, label: "画面", x: 93, y: 50 }
  edges:
    - { from: model, to: world }
    - { from: world, to: view }
    - { from: view, to: clip }
    - { from: clip, to: screen }
  steps:
    - short: モデル空間
      nodes: { model: now }
      notes: { model: "(1, 2, 0)" }
      focus: [model]
      verdict: モデルの原点を基準にした座標。配置場所はまだ関係ない
    - short: ワールドへ
      nodes: { model: done, world: now }
      notes: { world: "(11, 2, 0)" }
      edges: { "model>world": done }
      focus: [world]
      verdict: x方向へ10配置すると、ワールドでは(11, 2, 0)になる
    - short: ビューへ
      nodes: { world: done, view: now }
      notes: { view: "(0, 0, -5)" }
      edges: { "world>view": done }
      focus: [view]
      verdict: カメラが(11, 2, 5)にあって-z向きなら、正面5先の(0, 0, -5)
    - short: クリップへ
      nodes: { view: done, clip: now }
      notes: { clip: "(0, 0, 3.8, 5)" }
      edges: { "view>clip": done }
      focus: [clip]
      verdict: 透視投影を掛けた4成分(zはnear/far設定による例)。w=5が奥行きによる縮小の元になる
    - short: 画面へ
      nodes: { clip: done, screen: now }
      notes: { screen: "中央" }
      edges: { "clip>screen": done }
      focus: [screen]
      verdict: "○ wで割るとNDCは(0, 0, 0.76)で、画面の中央に写る"
  summary: モデル→ワールド→ビュー→クリップ→画面。どの空間の値かを常に意識する。
tips:
  - ライティングの計算は、法線と光源の向きを同じ空間にそろえてから行う。
  - 行列の掛ける順序は列優先・行優先で逆になるので、環境の約束を確認する。
  - 法線の変換には、拡大縮小の影響を除く専用の行列が要る場合がある。
---

## 概要

頂点シェーダーの主な仕事は、頂点の座標を空間から空間へ移していくこと。モデル自身の座標(モデル空間)から、シーン全体の座標(ワールド空間)、カメラ基準(ビュー空間)、透視投影後(クリップ空間)を経て画面位置になる。

## 基礎文法

```glsl
// GLSLの例。行列はuniformとして渡される想定
uniform mat4 model;      // モデル → ワールド
uniform mat4 view;       // ワールド → ビュー
uniform mat4 projection; // ビュー → クリップ

layout(location = 0) in vec3 position; // モデル空間の頂点

void main() {
    vec4 worldPos = model * vec4(position, 1.0);
    vec4 viewPos  = view * worldPos;
    gl_Position   = projection * viewPos; // クリップ空間
}
```

- `vec4(position, 1.0)`の`1.0`は平行移動を効かせるための成分。向きベクトルでは`0.0`にして移動の影響を消す
- クリップ空間では`w`で割る前の値を持ち、割った結果がNDC(正規化デバイス座標)になる
- まとめて`projection * view * model`と1つの行列に合成して渡すことも多い

## つまずきやすい点

- 違う空間の値を混ぜて計算すると、見た目が静かに壊れる。法線と光の向き、カメラ位置などが同じ空間かを確認する
- NDCのzの範囲やyの向きはAPIで違う。OpenGL系とDirectX系の作法を混ぜない
- 拡大縮小が軸ごとに違うモデルでは、法線をそのままモデル行列で変換すると向きがずれる

## 実装例(コード)

```glsl
// ワールド空間の位置をフラグメントへ渡し、距離で色を変える例
// 頂点シェーダー側
out vec3 vWorldPos;
// mainの中で: vWorldPos = worldPos.xyz;

// フラグメントシェーダー側
in vec3 vWorldPos;
uniform vec3 cameraPos; // ワールド空間
out vec4 fragColor;

void main() {
    float d = distance(vWorldPos, cameraPos);
    float fog = clamp(d / 50.0, 0.0, 1.0);
    fragColor = vec4(mix(vec3(0.2, 0.4, 0.8), vec3(0.9), fog), 1.0);
}
```

## まとめ

頂点はモデル→ワールド→ビュー→クリップと移り、`w`で割って画面位置になる。今扱っている値がどの空間のものかを言えることが、シェーダーのデバッグの出発点。
