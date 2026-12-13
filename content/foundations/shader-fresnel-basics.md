---
name: フレネル反射の基礎
category: プログラミング言語
subcategory: シェーダー言語
summary: 視線が面に対して浅い角度になるほど反射が強くなる現象。正面では弱く、輪郭付近で強くなるため、縁の光沢として現れる。
operationSteps:
- label: 正面から見る
  note: 視線と法線が平行で反射は最小
- label: 角度を付ける
  note: 30度から60度でも反射はまだ弱い
- label: 浅い角度で見る
  note: 85度付近から反射が急に強くなる
- label: 輪郭で最大になる
  note: 90度で反射率が最大に達する
visual:
  kind: bars
  question: 視線の角度で、反射率はどう変わる?
  max: 100
  unit: '%'
  scaleLabel: Schlick近似 F0=0.04 の反射率
  approx: F0=0.04(誘電体の目安)としたSchlick近似の計算値
  bars:
  - id: d0
    label: 0度(正面)
    tone: blue
  - id: d30
    label: 30度
    tone: cyan
  - id: d60
    label: 60度
    tone: green
  - id: d85
    label: 85度
    tone: amber
  - id: d90
    label: 90度(輪郭)
    tone: pink
  legend:
  - key: weak
    label: 弱い反射
    tone: gray
  - key: strong
    label: 強い反射
    tone: amber
  steps:
  - values:
      d0: 4
      d30: 4
      d60: 7
      d85: 65
      d90: 100
    focus:
    - d0
    state:
      d0: weak
    short: 正面
    verdict: 正面(0度)の反射率は約4%で最小
  - focus:
    - d30
    - d60
    state:
      d30: weak
      d60: weak
    short: 角度を付ける
    verdict: 30度で約4%、60度でも約7%と、まだ弱い
  - focus:
    - d85
    state:
      d85: strong
    short: 浅い角度
    verdict: 85度では約65%まで急に強くなる
  - focus:
    - d90
    state:
      d90: strong
    short: 輪郭
    verdict: ○ 90度の輪郭で100%に達し、縁が光って見える
  summary: 反射率は正面で約4%、輪郭で100%。浅い角度で急に強くなるのがフレネル反射。
tips:
- F0は材質で決まる。金属はF0自体が高く色も付くため、誘電体と扱いが違う
- 法線と視線は正規化してから内積を取る。長さが1でないと角度がずれる
- 内積が負になる裏面では0に丸めないと、反射率が1を超えて破綻する
---

## 概要

フレネル反射は、視線が面に対して浅い角度で当たるほど反射が強くなる物理現象。水面を真上から見ると底が見え、遠くの水面が空を映して光るのはこのためである。3D描画では、物体の輪郭付近が光る縁取りとして現れる。

## 仕組み

反射率はSchlick近似で計算されることが多い。`F0`は正面から見たときの反射率で、誘電体では約0.04が目安になる。

```glsl
// N: 法線、V: 視線方向(どちらも正規化済み)
float cosTheta = max(dot(N, V), 0.0);
float F0 = 0.04;
float fresnel = F0 + (1.0 - F0) * pow(1.0 - cosTheta, 5.0);
```

この式では、正面(0度)で約4%、60度で約7%、85度で約65%、90度で100%になる。反射率を環境光やリムライトの強さに掛けて使う。

## つまずきやすい点

- 金属は`F0`自体が高く、反射に色が付く。誘電体の0.04をそのまま使うと金属らしくならない
- 法線と視線方向は正規化してから内積を取る。補間された法線は長さが1でなくなるため、フラグメントシェーダー側で正規化し直す
- 内積が負になる裏面側では0に丸める。丸めないと`pow`の結果が想定を超え、反射率が1を超える

## 実装例(コード)

```glsl
// リムライト: 輪郭付近だけを光らせる
float rim = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.0);
vec3 color = baseColor + rimColor * rim;
```
