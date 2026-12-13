---
name: SDF(符号付き距離関数)の基礎
category: プログラミング言語
subcategory: シェーダー言語
summary: 点から形の境界までの距離を、内側を負・外側を正で返す関数。0の等高線が形の輪郭になり、滑らかな縁取りや合成ができる。
operationSteps:
- label: 距離を計算する
  note: 中心からの距離から半径を引く
- label: 符号で内側と外側
  note: 負なら内側、正なら外側、0が境界
- label: 境界で形を描く
  note: 距離が0以下の場所を塗ると円になる
- label: 滑らかに縁取る
  note: smoothstepで境界付近をなめらかにする
- label: 形を合成する
  note: minで和、maxで積のように組み合わせる
visual:
  kind: grid
  question: 円のSDFは、場所ごとにどんな符号と値になる?
  legend:
  - key: in
    label: 内側(負)
    tone: green
  - key: edge
    label: 境界付近
    tone: amber
  - key: out
    label: 外側(正)
    tone: gray
  rows:
  - y=2
  - y=1
  - y=0
  - y=-1
  - y=-2
  cols:
  - x=-2
  - x=-1
  - x=0
  - x=1
  - x=2
  rowLabel: y
  colLabel: x
  steps:
  - values:
      0,0: '1.33'
      0,1: '0.74'
      0,2: '0.5'
      0,3: '0.74'
      0,4: '1.33'
      1,0: '0.74'
      1,1: '-0.09'
      1,2: '-0.5'
      1,3: '-0.09'
      1,4: '0.74'
      2,0: '0.5'
      2,1: '-0.5'
      2,2: '-1.5'
      2,3: '-0.5'
      2,4: '0.5'
      3,0: '0.74'
      3,1: '-0.09'
      3,2: '-0.5'
      3,3: '-0.09'
      3,4: '0.74'
      4,0: '1.33'
      4,1: '0.74'
      4,2: '0.5'
      4,3: '0.74'
      4,4: '1.33'
    short: 距離計算
    verdict: 半径1.5の円では中心で-1.5、中心から離れるほど値が増える
  - cells:
      0,0: out
      0,1: out
      0,2: out
      0,3: out
      0,4: out
      1,0: out
      1,4: out
      2,0: out
      2,4: out
      3,0: out
      3,4: out
      4,0: out
      4,1: out
      4,2: out
      4,3: out
      4,4: out
      1,1: in
      1,2: in
      1,3: in
      2,1: in
      2,2: in
      2,3: in
      3,1: in
      3,2: in
      3,3: in
    short: 符号
    verdict: 負のマスが円の内側、正のマスが外側
  - cells:
      1,1: edge
      1,3: edge
      3,1: edge
      3,3: edge
    short: 境界
    verdict: 値が0に近い-0.09のマスが境界付近で、0の等高線が輪郭になる
  - focus:
    - 1,1
    - 1,3
    - 3,1
    - 3,3
    short: 滑らかに
    verdict: smoothstepで0付近をなめらかにすると縁が滑らかになる
  - focus:
    - 2,2
    short: 合成
    verdict: ○ もう1つの形のSDFとminを取れば和、maxを取れば積になる(図は1つ目の円)
  summary: 符号付き距離の0の等高線が輪郭。符号で内外、絶対値で境界までの遠さが分かる。
tips:
- smoothstepの幅はピクセル換算に合わせると、拡大しても縁の太さが安定する
- SDFのmin合成は距離として正確でなくなる場合があり、輪郭付近以外は目安になる
- 文字のSDFテクスチャは拡大に強いが、細部は生成時の解像度で決まる
---

## 概要

SDF(Signed Distance Function、符号付き距離関数)は、点から形の境界までの距離を返す関数で、内側を負、外側を正とする。値が0になる場所が輪郭であり、距離そのものが分かるため、滑らかな縁取り、輪郭線、ぼかし、形同士の合成が簡単な式で書ける。

## 仕組み

```glsl
varying vec2 vUv;

float sdCircle(vec2 p, float r) {
    return length(p) - r;  // 中心からの距離-半径
}

void main() {
    vec2 p = vUv * 2.0 - 1.0;      // -1から1の座標へ
    float d = sdCircle(p, 0.5);
    float alpha = 1.0 - smoothstep(-0.01, 0.01, d);  // 境界を滑らかに
    gl_FragColor = vec4(vec3(1.0), alpha);
}
```

2つの形の合成は、和が`min(d1, d2)`、積が`max(d1, d2)`、差が`max(d1, -d2)`で書ける。距離をそのまま使うと、輪郭線は`abs(d)`が小さい場所、グローは`exp(-abs(d))`のような式で表現できる。

## つまずきやすい点

- `smoothstep`の幅を固定値にすると、表示サイズによって縁のぼけ具合が変わる。ピクセル単位の変化量(`fwidth`)に合わせると安定する
- `min`で合成した距離は、輪郭から離れた場所では真の距離とずれることがある。レイマーチングなど距離の正確さが要る用途では注意する
- 座標系の縦横比が1でないと円が楕円になる。アスペクト比で補正してから距離を計算する

## 実装例(コード)

```glsl
float sdBox(vec2 p, vec2 halfSize) {
    vec2 q = abs(p) - halfSize;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
}
```
