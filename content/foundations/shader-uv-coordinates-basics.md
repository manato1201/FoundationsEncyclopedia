---
name: UV座標の基礎
category: プログラミング言語
subcategory: シェーダー言語
summary: テクスチャ上の位置を通常0から1に割り当てる2次元座標で表す仕組み。頂点に割り当てられ、補間されてピクセルごとに届く。
operationSteps:
- label: UVの範囲を知る
  note: UもVも0から1で、左下が原点の慣習が多い
- label: 四隅の値を割り当てる
  note: 頂点ごとに(0,0)から(1,1)を割り当てる
- label: 補間でピクセルへ届く
  note: 三角形の内部では値がなめらかに補間される
- label: サンプリングに使う
  note: UVでテクスチャを引いて色を得る
- label: 範囲外の扱いを決める
  note: 繰り返しや端の色で伸ばすなどラップ方式を選ぶ
visual:
  kind: grid
  question: 四隅にUVを割り当てると、内部のピクセルはどの値になる?
  legend:
  - key: corner
    label: 頂点のUV
    tone: blue
  - key: inner
    label: 補間されたUV
    tone: green
  rows:
  - V=1
  - V=0.66
  - V=0.33
  - V=0
  cols:
  - U=0
  - U=0.33
  - U=0.66
  - U=1
  rowLabel: V(縦)
  colLabel: U(横)
  steps:
  - cells:
      0,0: corner
      0,3: corner
      3,0: corner
      3,3: corner
    values:
      0,0: (0,1)
      0,3: (1,1)
      3,0: (0,0)
      3,3: (1,0)
    short: 範囲
    verdict: UVはU・Vとも0から1の範囲で表す
  - focus:
    - 0,0
    - 3,3
    short: 四隅
    verdict: 四隅の頂点に(0,0)から(1,1)を割り当てる
  - cells:
      1,1: inner
      1,2: inner
      2,1: inner
      2,2: inner
    values:
      1,1: .33,.66
      1,2: .66,.66
      2,1: .33,.33
      2,2: .66,.33
    short: 補間
    verdict: ○ 内部のピクセルは四隅の値が補間されて届く
  - focus:
    - 1,1
    short: サンプリング
    verdict: 届いたUVでテクスチャを引き、その位置の色を得る
  - focus:
    - 0,3
    - 3,3
    short: 範囲外
    verdict: ○ 図の外側に当たる1超え・0未満のUVは、繰り返し等のラップ方式で扱いが決まる
  summary: 頂点のUVが補間されてピクセルごとに届き、テクスチャの位置を指す。
tips:
- Vの向きはAPIや画像形式で上下が逆になることがある。表示が逆ならまず疑う
- UVに2を掛けてfractで小数部だけ取ると、2回繰り返すタイル状に並ぶ
- UVの歪みは頂点密度と三角形の形で決まる。大きな面ほど引き伸ばされやすい
---

## 概要

UV座標は、テクスチャ上の位置をU(横)とV(縦)の2値で表す座標系で、通常はどちらも0から1に割り当てる(範囲外の値も渡せる)。解像度に依存しないため、テクスチャサイズが変わっても同じ割り当てが使える。頂点ごとに割り当てられ、ラスタライズで補間されてフラグメントシェーダーへ届く。

## 仕組み

```glsl
// 頂点シェーダー: UVをそのまま渡す
varying vec2 vUv;
void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}

// フラグメントシェーダー: UVでテクスチャを引く
uniform sampler2D uTexture;
varying vec2 vUv;
void main() {
    gl_FragColor = texture2D(uTexture, vUv);
}
```

UVに定数を掛けると繰り返し回数が変わり、`fract(vUv)`で小数部だけを取るとタイル状に並ぶ。範囲外の扱いはラップ方式(繰り返し、端の色で伸ばす、鏡像)で決まる。

## つまずきやすい点

- V軸の向きはグラフィックスAPIや画像の読み込み方法で上下が逆になることがある。テクスチャが上下反転して見えたら、まずこれを疑う
- UVはラスタライズ時に補間される(透視投影では奥行きを考慮した補間)。大きな三角形ではテクスチャが引き伸ばされて見えることがある
- 0から1の範囲外のUVを渡したときの見え方はラップ設定次第で、既定値もAPIやエンジンで違う(OpenGL系は繰り返し、端の色で伸ばす既定の環境もある)

## 実装例(コード)

```glsl
// UVをそのまま色として表示する確認用シェーダー
varying vec2 vUv;
void main() {
    gl_FragColor = vec4(vUv.x, vUv.y, 0.0, 1.0);
}
```
