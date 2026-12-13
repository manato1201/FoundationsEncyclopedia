---
name: 深度バッファとZファイティングの基礎
category: プログラミング言語
subcategory: シェーダー言語
summary: ピクセルごとに最も手前の深度を保持して前後関係を決める仕組み。深度の精度は手前に偏るため、near/far設定がちらつきを左右する。
operationSteps:
- label: 深度を書き込む
  note: 描画時にピクセルごとの深度を保存する
- label: 深度テストで比べる
  note: 保存値より手前なら描き、奥なら捨てる
- label: 精度は手前に偏る
  note: 1m地点で深度範囲の約90%を使い切る
- label: 近接面が競合する
  note: 深度がほぼ等しい面同士でちらつく
- label: near/farを締める
  note: 範囲を狭めるほど精度が上がる
visual:
  kind: bars
  question: near=0.1m、far=100mでは、深度の精度はどこに偏る?
  max: 100
  unit: '%'
  scaleLabel: 深度バッファ値(0から1を百分率表示)
  approx: 透視投影の深度式による計算値
  bars:
  - id: z01
    label: 0.1m(near)
    tone: blue
  - id: z05
    label: 0.5m
    tone: cyan
  - id: z1
    label: 1m
    tone: green
  - id: z10
    label: 10m
    tone: amber
  - id: z100
    label: 100m(far)
    tone: pink
  legend:
  - key: used
    label: 使い切った範囲
    tone: amber
  steps:
  - values:
      z01: 0
      z05: 80
      z1: 90
      z10: 99
      z100: 100
    focus:
    - z01
    short: 書き込む
    verdict: near面の0.1mが深度0、far面の100mが深度1になる
  - focus:
    - z05
    state:
      z05: used
    short: 比べる
    verdict: 0.5m地点ですでに深度の約80%を使い切っている
  - focus:
    - z1
    state:
      z1: used
    short: 精度の偏り
    verdict: ○ 1mで約90%、残り99m分は約10%の範囲に押し込まれる
  - focus:
    - z10
    - z100
    short: 競合
    verdict: 遠方では1%の範囲に90m分が入り、近接面同士の深度が区別できない
  - focus:
    - z01
    - z100
    short: 締める
    verdict: nearを大きく、farを小さくして範囲を締めると精度が上がる
  summary: 深度の精度は手前に大きく偏る。near/farの範囲を締めることがちらつき対策になる。
tips:
- nearを必要以上に小さくしない。0.01から0.1に上げるだけで遠方の精度が大きく改善
- 重なった面のちらつきは、面同士を少し離すかポリゴンオフセットで回避する
- 深度をそのまま色として表示すると手前が黒く潰れる。線形化してから可視化する
---

## 概要

深度バッファ(Zバッファ)は、ピクセルごとに「これまで描いた中で最も手前の深度」を保持するバッファ。新しいピクセルを描く前に保存値と比較し、手前なら描いて深度を更新、奥なら捨てることで、描画順によらず前後関係が正しく決まる。

## 仕組み

透視投影では、深度バッファに保存される値は距離に対して非線形で、手前側に精度が大きく偏る。near=0.1m、far=100mの場合、0.5m地点で深度範囲の約80%、1mで約90%を使い切り、残りの99m分は約10%の範囲に押し込まれる。

深度がほぼ等しい2つの面が重なると、ピクセルごとに勝敗が入れ替わってちらつく。これがZファイティングである。

## つまずきやすい点

- `near`を必要以上に小さくすると遠方の精度が急激に悪化する。nearを0.01から0.1に上げるだけでも改善は大きい。farも必要最小限に締める
- 壁に貼ったポスターのような近接面は、少し離して配置するか、ポリゴンオフセットで深度に下駄を履かせる
- 深度値をそのままグレースケール表示すると、手前が黒く潰れて見える。可視化する場合は距離へ線形化してから表示する

## 実装例(コード)

```glsl
// 深度バッファ値から視点距離へ戻す(線形化)
float linearizeDepth(float depth, float near, float far) {
    return (near * far) / (far - depth * (far - near));
}
```
