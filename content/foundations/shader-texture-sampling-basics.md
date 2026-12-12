---
name: テクスチャサンプリングの基礎
category: プログラミング言語
subcategory: シェーダー言語
masteryBadge: review
summary: UV座標を使ってテクスチャから色を取り出す処理。フィルタリングとラップモードで見え方が変わる。
operationSteps:
  - label: "頂点にUV座標を持たせる"
    note: "各頂点に、画像の位置(UV)を割り当てる"
  - label: "UVがピクセルごとに補間される"
    note: "頂点の間は、自動で、補間される"
  - label: "サンプラーで色を取り出す"
    note: "UVの位置から、テクスチャの色を読む"
  - label: "フィルタリングで滑らかにする"
    note: "近傍の値を、混ぜて、滑らかにする"
  - label: "ラップモードで範囲外を扱う"
    note: "0〜1の外のUVは、繰り返しや端の引き伸ばしなどで扱う"
visual:
  kind: grid
  question: UV=(0.6,0.6)の色は、フィルタとラップでどう変わる?
  legend:
    - key: texel
      label: テクセル
      tone: blue
      mark: ・
    - key: near
      label: 近傍(混ぜる)
      tone: amber
      mark: 混
    - key: hit
      label: 取り出した色
      tone: green
      mark: ○
  rows:
    - v=.125
    - v=.375
    - v=.625
    - v=.875
  cols:
    - u=.125
    - u=.375
    - u=.625
    - u=.875
  rowLabel: V
  colLabel: テクスチャ(4×4のテクセル)
  steps:
    - short: UVを持たせる
      cells:
        0,0: texel
        0,1: texel
        0,2: texel
        0,3: texel
        1,0: texel
        1,1: texel
        1,2: texel
        1,3: texel
        2,0: texel
        2,1: texel
        2,2: texel
        2,3: texel
        3,0: texel
        3,1: texel
        3,2: texel
        3,3: texel
      values:
        0,0: (0,0)
        0,3: (1,0)
        3,0: (0,1)
        3,3: (1,1)
      verdict: 各頂点に画像の位置UV(0〜1)を割り当てる
    - short: 補間される
      cells:
        1,1: near
        1,2: near
        2,1: near
        2,2: near
      values:
        1,1: 赤
        1,2: 緑
        2,1: 青
        2,2: 白
      focus:
        - 1,1
        - 2,2
      verdict: 頂点の間のピクセルではUVが自動で補間され、(0.6,0.6)付近を指す（行・列の値はテクセル中心）
    - short: 色を取り出す
      cells:
        2,2: hit
      values:
        2,2: 白
      focus:
        - 2,2
      verdict: Point(最近傍)なら、中心(0.625,0.625)が最も近い白テクセルがそのまま返る
    - short: フィルタリング
      cells:
        1,1: near
        1,2: near
        2,1: near
        2,2: near
      values:
        1,1: 赤
        1,2: 緑
        2,1: 青
        2,2: 混色
      focus:
        - 2,2
      verdict: ○ Bilinearは近傍4テクセルを距離に応じて混ぜるので、境界が滑らかになる
    - short: ラップモード
      cells:
        0,0: hit
        0,3: hit
      values:
        0,0: 'Repeat: u=1.2→0.2'
        0,3: 'Clamp: 端の色'
      verdict: △ UVが1を超えた場合（例u=1.2）、Repeatは繰り返し、Clampは端の色を引き伸ばす（2つは代替ケース）
  summary: UVは補間されてピクセルごとに決まり、フィルタで混ぜ方、ラップで範囲外の扱いが決まる。
tips:
  - ドット絵がぼやけるときは、テクスチャ側のフィルタ設定がPointになっているか確かめる
  - 遠景でちらつくときは、ミップマップを使うサンプリングになっているか疑う
  - 見た目が大きく崩れるときは、UV自体が0〜1に収まっているか先に確かめる
---

## 概要

テクスチャサンプリングは、UV座標(通常0〜1の範囲)を指定してテクスチャ画像から色を取得する処理。フラグメントシェーダーの中で最も頻繁に使われる操作の1つで、`sample`や`tex2D`のような関数を通じて行う。

## 基礎文法

```hlsl
Texture2D _MainTex;
SamplerState sampler_MainTex;

float4 FragMain(Varyings IN) : SV_Target {
    float4 color = _MainTex.Sample(sampler_MainTex, IN.uv);
    return color;
}
```

- **フィルタリング**: 拡大・縮小時にどう補間するか。Point(最近傍、ドット絵向き)、Bilinear(滑らかに補間)、Trilinear(ミップマップも補間)などがある
- **ラップモード**: UV座標が0〜1の範囲を超えたときの挙動。Repeat(繰り返し)、Clamp(端の色を伸ばす)、Mirror(反転して繰り返す)などがある

## つまずきやすい点

- Pointフィルタでドット絵を表示するつもりが、テクスチャのインポート設定側がBilinearのままだと、意図せずぼやけた表示になる。シェーダー側とテクスチャアセット側の設定は別々に管理されている点に注意
- ミップマップ(遠景描画用に事前生成した縮小版テクスチャ)を考慮せずにサンプリング関数を選ぶと、遠くのオブジェクトでちらつき(エイリアシング)が発生することがある
- UV座標が意図せず0〜1の範囲外になる(法線マップの計算誤差等)場合、ラップモードの設定によって見た目が大きく変わる。デバッグ時は「UV座標自体が正しい範囲に収まっているか」を疑うのが定石

## 実装例(コード)

```hlsl
// UVをタイル状に繰り返しつつ、境界だけスクロールさせる例
float2 scrolledUv = IN.uv + float2(_Time.y * 0.1, 0);
float4 color = _MainTex.Sample(sampler_MainTex, scrolledUv);
```
