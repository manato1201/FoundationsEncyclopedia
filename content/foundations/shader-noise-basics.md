---
name: ノイズの基礎
category: プログラミング言語
subcategory: シェーダー言語
summary: 格子点へ乱数値を置き、間をなめらかに補間するバリューノイズが基本形。重ね合わせで自然な模様になる。
operationSteps:
  - label: 格子に分ける
    note: 座標を整数部分と小数部分に分ける
  - label: 格子点へ乱数値を置く
    note: ハッシュ関数で座標から決定的に値を出す
  - label: 間を補間する
    note: smoothstepでなめらかにつなぐ
  - label: スケールを変える
    note: 座標への倍率で模様の細かさが決まる
  - label: 複数を重ねる
    note: 細かさの違うノイズを足して自然に寄せる
visual:
  kind: grid
  question: 格子点の値0.2と0.8の間は、補間でどうつながる?
  legend:
    - { key: lattice, label: "格子点の値", tone: blue, mark: "格" }
    - { key: interp, label: "補間した値", tone: green, mark: "補" }
    - { key: sample, label: "いまの位置", tone: amber, mark: "今" }
  rows: ["y=1の格子行", "y=0の格子行"]
  cols: ["x=0", "x=0.25", "x=0.5", "x=1"]
  rowLabel: 格子
  colLabel: 位置
  steps:
    - short: 格子に分ける
      focus: ["1,0", "1,3"]
      verdict: 座標を整数の格子と、その中の小数位置に分ける
    - short: 乱数値を置く
      cells: { "1,0": lattice, "1,3": lattice, "0,0": lattice, "0,3": lattice }
      values: { "1,0": "0.2", "1,3": "0.8", "0,0": "0.6", "0,3": "0.4" }
      verdict: 格子点ごとにハッシュで0〜1の値(例)を決める
    - short: 補間する
      cells: { "1,1": interp, "1,2": interp }
      values: { "1,1": "0.29", "1,2": "0.5" }
      verdict: smoothstep補間ではx=0.25で約0.29、中央0.5でちょうど0.5
    - short: スケールを変える
      cells: { "1,1": sample }
      focus: ["1,1"]
      verdict: 座標に倍率を掛けると格子が細かくなり、模様の粒度が変わる
    - short: 重ねる
      cells: { "0,1": interp, "0,2": interp }
      values: { "0,1": "細かい層", "0,2": "粗い層" }
      verdict: "○ 細かさと強さの違う層を足し合わせると、雲や地形らしい模様になる"
  summary: 格子点の乱数値をsmoothstepで補間し、スケールの違う層を重ねる。
tips:
  - ハッシュの定数は見た目で選ぶものなので、縞が見えたら定数を変えてみる。
  - 層を重ねるほど計算が増えるので、必要な細かさで止める。
  - 時間で座標をずらすと、模様が流れるアニメーションになる。
---

## 概要

シェーダーで使うノイズは、テクスチャなしで模様を作るための関数。基本形のバリューノイズは、格子点へ乱数値を置き、その間をなめらかに補間して連続した値を得る。

## 基礎文法

```glsl
// 座標から決定的に0〜1の値を出すハッシュ
float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float valueNoise(vec2 p) {
    vec2 i = floor(p);        // 格子の番号
    vec2 f = fract(p);        // 格子の中の位置
    vec2 u = f * f * (3.0 - 2.0 * f); // smoothstep相当
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
```

- 同じ座標では常に同じ値になる(決定的)ため、フレームごとに模様がちらつかない
- 補間に`smoothstep`相当の曲線を使うと、格子の境界で傾きがつながり、継ぎ目が目立たない
- 入力座標への倍率(スケール)で模様の細かさが決まる

## つまずきやすい点

- 直線補間(`u = f`)だと格子の境界で模様の向きが急に変わり、格子状の継ぎ目が見える
- `sin`ベースのハッシュは精度の低い環境で縞が出ることがある。見た目が崩れたら別のハッシュを試す
- ノイズの値は0〜1の範囲だが、分布は一様ではない。しきい値で切る場合は見た目で調整する

## 実装例(コード)

```glsl
// 細かさの違う層を重ねる(fBmの形)
float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 4; i++) {
        v += amp * valueNoise(p);
        p *= 2.0;    // 次の層は2倍細かく
        amp *= 0.5;  // 強さは半分に
    }
    return v;
}

// フラグメント側での使用例(uvは0〜1想定)
// float n = fbm(uv * 8.0);
// fragColor = vec4(vec3(n), 1.0);
```

## まとめ

格子点の乱数値とsmoothstep補間がバリューノイズの核。スケールの違う層を重ねることで、雲・煙・地形のような自然な模様へ近づく。
