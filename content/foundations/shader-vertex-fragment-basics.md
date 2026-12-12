---
name: 頂点シェーダー/フラグメントシェーダーの役割分担
category: プログラミング言語
subcategory: シェーダー言語
summary: GPUパイプラインの2段階(頂点変換と画素の色決定)を、それぞれが何を担うかで理解する。
operationSteps:
  - label: "頂点データを入力する"
    note: "位置・法線・UVなどの、頂点の情報が入る"
  - label: "頂点シェーダーが位置を変換する"
    note: "座標を、画面の位置へ変換する"
  - label: "三角形がピクセルに分解される"
    note: "ラスタライズで、ピクセルへ分けられる"
  - label: "フラグメントシェーダーが色を決める"
    note: "ピクセルごとに、色を計算する"
  - label: "フレームバッファへ書き込む"
    note: "深度テストなどを経て、画面の画像へ書き込まれる"
visual:
  kind: zones
  question: 三角形1枚は、頂点とピクセルのどちらでおおよそ何回処理される?
  legend:
    - key: vert
      label: 頂点
      tone: blue
      mark: 頂
    - key: pix
      label: ピクセル
      tone: amber
      mark: 画
    - key: done
      label: 書き込み済み
      tone: green
      mark: ✓
  zones:
    - id: input
      label: 頂点データ
    - id: vs
      label: 頂点シェーダー
    - id: raster
      label: ラスタライズ
    - id: fs
      label: フラグメント
    - id: fb
      label: フレームバッファ
  items:
    - id: v1
      label: 頂点A
      tone: blue
    - id: v2
      label: 頂点B
      tone: blue
    - id: v3
      label: 頂点C
      tone: blue
    - id: p1
      label: 画素×多数
      tone: amber
    - id: col
      label: 色RGBA
      tone: green
  steps:
    - short: 頂点データを入力
      place:
        v1: input
        v2: input
        v3: input
        p1: raster
        col: fb
      state:
        p1: pix
        col: pix
      callout:
        value: 3 頂点
      verdict: 位置・法線・UVを持つ頂点3つが入力される
    - short: 位置を変換
      place:
        v1: vs
        v2: vs
        v3: vs
      highlight:
        - v1
        - v2
        - v3
      callout:
        value: おおむね3回実行
      verdict: 頂点シェーダーはおおむね頂点の数だけ動き（頂点キャッシュで変わりうる）、画面の位置へ変換する
    - short: ピクセルに分解
      place:
        v1: raster
        v2: raster
        v3: raster
      state:
        p1: pix
      highlight:
        - p1
      callout:
        value: 画素が多数
      verdict: 三角形の内側がピクセルに分解され、値は補間される
    - short: 色を決める
      place:
        p1: fs
      highlight:
        - p1
      callout:
        value: 覆われた分だけ
      verdict: △ フラグメントシェーダーは覆われたフラグメントの数だけ動く。重い処理はここに響く
    - short: 書き込む
      place:
        p1: fb
        col: fb
      state:
        col: done
        p1: done
      highlight:
        - col
      verdict: ○ 深度テストを経て色がフレームバッファへ書き込まれる
  summary: 頂点シェーダーはおおむね頂点の数、フラグメントシェーダーは覆われたフラグメントの数だけ実行される。
tips:
  - 重い計算は実行回数の多いフラグメント側に置く前に、頂点側へ移せないか考えるとよい
  - 頂点からフラグメントへ渡す値は、出力構造体を経由して補間されることを忘れない
  - モデルが描かれないときは、座標空間の変換順序を疑うとよい
---

## 概要

多くのシェーダー言語(HLSL/GLSL等)は、頂点シェーダーとフラグメントシェーダー(ピクセルシェーダー)という2つの主要ステージを持つ。頂点シェーダーは「頂点をどこに描くか」、フラグメントシェーダーは「そのピクセルを何色にするか」を担当し、役割が明確に分離されている。

## 基礎文法

```hlsl
// 頂点シェーダー: モデル座標→クリップ空間座標への変換が主な仕事
float4 VertMain(float3 positionOS : POSITION) : SV_POSITION {
    return TransformObjectToHClip(positionOS);
}

// フラグメントシェーダー: そのピクセルの最終的な色(RGBA)を返すのが仕事
float4 FragMain() : SV_Target {
    return float4(1, 0, 0, 1); // 単色の赤
}
```

## つまずきやすい点

- 頂点シェーダーはおおむね「頂点の数」だけ（頂点キャッシュの効き方で変わりうる）、フラグメントシェーダーは「覆われたフラグメントの数」だけ実行される（ピクセルと1対1とは限らない）。後者の方が呼び出し回数が桁違いに多くなりやすく、重い処理を書くと直接負荷に直結する
- 頂点シェーダーで計算した値をフラグメントシェーダーで使うには、頂点シェーダーの出力構造体を経由する必要がある(その間の値はラスタライズ時に自動的に補間される)
- 座標空間(オブジェクト空間/ワールド空間/ビュー空間/クリップ空間)の変換順序を誤ると、モデルが正しく描画されない

## 実装例(コード)

```hlsl
struct Varyings {
    float4 positionCS : SV_POSITION;
    float2 uv : TEXCOORD0;
};

Varyings Vert(Attributes IN) {
    Varyings OUT;
    OUT.positionCS = TransformObjectToHClip(IN.positionOS);
    OUT.uv = IN.uv; // フラグメントシェーダー側へ補間されて渡る
    return OUT;
}
```
