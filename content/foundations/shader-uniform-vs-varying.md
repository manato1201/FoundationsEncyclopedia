---
name: UniformとVaryingの違い
category: プログラミング言語
subcategory: シェーダー言語
summary: シェーダーに値を渡す2つの経路。実行単位ごとに一定か、補間されて変化するかが分かれ目。
operationSteps:
  - label: "値の渡し方を2つ知る"
    note: "Uniform と、Varying(補間される値)がある"
  - label: "Uniformは全体で一定"
    note: "1回の描画の間、すべての頂点・ピクセルで同じ値"
  - label: "頂点シェーダーで値を出力する"
    note: "頂点ごとの値を、出力する(Varying)"
  - label: "ラスタライズで補間される"
    note: "頂点の間の、ピクセルへ、値が補間される"
  - label: "フラグメントシェーダーで受け取る"
    note: "ピクセルごとの、補間された値を使う"
visual:
  kind: compare
  question: 同じ色の値を、UniformとVaryingで渡すと何が違う?
  columns:
    - id: uni
      label: Uniform
      tag: 全体で一定
      tone: blue
      units:
        count: 9
        cols: 3
        label: ピクセルごとの値
    - id: vary
      label: Varying
      tag: 補間される
      tone: amber
      units:
        count: 9
        cols: 3
        label: ピクセルごとの値
  steps:
    - short: 渡し方2つ
      cells:
        uni:
          lit: 0
          text: CPUから1回設定
        vary:
          lit: 0
          text: 頂点ごとに出力
      verdict: 値の経路はUniformとVaryingの2つある
    - short: Uniformは一定
      cells:
        uni:
          lit: 9
          order: all
          text: 全ピクセルで同じ値
          note: '例: 基本色'
        vary:
          lit: 0
          text: まだ頂点だけ
      verdict: Uniformは1回の描画の間、すべての頂点・ピクセルで同じ値
    - short: 頂点で出力
      cells:
        uni:
          lit: 9
          order: all
          text: 全ピクセルで同じ値
        vary:
          lit: 3
          order: row
          text: 3頂点が別の値を持つ
          note: '例: UVや色'
      verdict: Varyingは頂点シェーダーが頂点ごとの値を出力する
    - short: 補間される
      cells:
        uni:
          lit: 9
          order: all
          text: 全ピクセルで同じ値
        vary:
          lit: 9
          order: diagonal
          text: 間がなめらかにつながる
      verdict: ラスタライズで頂点の間のピクセルへ値が補間される
    - short: 受け取る
      cells:
        uni:
          lit: 9
          order: all
          mark: good
          text: どこでも同じ
        vary:
          lit: 9
          order: diagonal
          mark: good
          text: ピクセルごとに違う
      verdict: ○ 一定ならUniform、場所で変えたいならVaryingと使い分ける
  summary: Uniformは描画全体で一定、Varyingは頂点の値が補間されてピクセルごとに変わる。
tips:
  - flat/nointerpolationを指定しない限り、補間されると壊れるID等はVaryingで渡さない。
  - 頂点ごとに変えたい値はUniformでは渡せないので、Attribute側で渡すとよい
  - HLSLやWGSLでは名前が違っても、定数バッファと補間される出力という概念で読み替えるとよい
---

## 概要

シェーダーが外部から値を受け取る経路には、大きく分けてUniform(GLSL用語、HLSLでは定数バッファ)とVarying(頂点シェーダーからフラグメントシェーダーへ渡す値)がある。Uniformは1回のドローコールの間、全ての頂点・ピクセルで同じ値を持つのに対し、Varyingは頂点ごとに異なる値を持ち、ラスタライズ時に自動的に補間される。

## 基礎文法

```glsl
// GLSLでの例
uniform mat4 uModelViewProjection; // ドローコール全体で共通(例: 変換行列)
uniform vec4 uBaseColor;           // マテリアル全体で共通の色

attribute vec3 aPosition; // 頂点ごとに異なる入力(頂点シェーダーの入力)
varying vec2 vUv;         // 頂点シェーダーからフラグメントシェーダーへ、補間されて渡る値

void main() {
    vUv = ...; // 頂点シェーダー側でvUvに値を設定
    gl_Position = uModelViewProjection * vec4(aPosition, 1.0);
}
```

## つまずきやすい点

- Uniformはドローコールごとに1回CPU側から設定するものであり、頂点やピクセルごとに変化させることはできない。頂点ごとに変化させたい値はAttribute(頂点シェーダーの入力)として渡す必要がある
- Varying(HLSLでは補間セマンティクスが付いた出力)は、頂点シェーダーからフラグメントシェーダーへ渡る間に自動的に線形補間される。この性質を理解せずにIDのような「補間されると壊れる値」をVaryingとして渡すと、意図しない中間値が出てバグになる
- 最近のシェーディング言語(HLSL、WebGPUのWGSL等)では`uniform`/`varying`という用語そのものは使わず、定数バッファやI/O構造体のセマンティクスとして表現されることが多いが、概念自体は共通している

## 実装例(コード)

```hlsl
// HLSLでの同等の表現
cbuffer PerDraw : register(b0) {
    float4x4 ModelViewProjection; // uniform相当
};

struct Varyings {
    float4 positionCS : SV_POSITION;
    float2 uv : TEXCOORD0; // varying相当、自動的に補間される
};
```
