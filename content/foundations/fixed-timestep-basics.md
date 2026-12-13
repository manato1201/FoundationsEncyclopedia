---
name: 固定タイムステップの基礎
category: Framework
subcategory: ゲームエンジン基盤
summary: 更新を一定の時間幅で刻むことで、フレームレートが変わっても物理や判定の結果を安定させる仕組み。
operationSteps:
- label: フレーム時間を受ける
  note: 前フレームからの経過時間を受け取る
- label: 累積する
  note: 経過時間をアキュムレータに足し込む
- label: 固定幅で進める
  note: たまった分だけ、一定の時間幅で更新を繰り返す
- label: 余りで補間する
  note: 固定幅に満たない余りは、描画位置の補間に使う
- label: 上限で暴走を止める
  note: 極端に長いフレームでは、進める量に上限を付ける
visual:
  kind: bars
  question: "フレーム時間がばらついても、更新はどう一定に保たれる?"
  approx: "数値は例（固定幅 dt = 1/60秒 ≒ 16.7ms）"
  bars:
    - { id: frame, label: "フレーム時間", tone: amber }
    - { id: acc, label: "アキュムレータ acc", tone: blue }
    - { id: dt, label: "固定幅 dt（基準）", tone: green }
  max: 100
  unit: "ms"
  scaleLabel: "時間（ms）— accがdtの棒を超えた分だけ更新する"
  steps:
    - short: "時間を受ける"
      values: { frame: 25, acc: 0, dt: 16.7 }
      labels: { frame: "25ms", acc: "0ms", dt: "16.7ms" }
      focus: [frame, dt]
      verdict: "1フレーム目に25msかかった。更新の刻みは16.7msで固定"
    - short: "累積する"
      values: { acc: 25 }
      labels: { acc: "25msたまった" }
      focus: [acc]
      verdict: "経過時間をaccに足す。dtの棒より長くなった"
    - short: "固定幅で進める"
      values: { acc: 8.3 }
      labels: { acc: "残り8.3ms" }
      focus: [acc, dt]
      callout: { value: "更新1回", label: "x = 1" }
      verdict: "dtの分だけ消費して1回更新。残りはdtに満たない8.3ms"
    - short: "余りで補間"
      values: { frame: 40, acc: 8.3 }
      labels: { frame: "40ms（3回目）", acc: "残り8.3ms = dtの半分" }
      focus: [acc]
      callout: { value: "alpha = 0.5", label: "x = 4" }
      verdict: "3フレーム目までで更新は合計4回。余りがdtの半分なので描画を半分補間する"
    - short: "上限を付ける"
      values: { frame: 100, acc: 8.3 }
      labels: { frame: "500→100msに制限", acc: "残り8.3ms" }
      focus: [frame]
      callout: { value: "更新6回まで", label: "x = 10" }
      verdict: "○ 0.5秒止まっても進めるのは上限100ms分で6回だけ。暴走を止める"
  summary: "経過時間をためて固定幅で消費し、余りは補間に使う。フレームのばらつきと更新の刻みを分ける。"
tips:
- 物理の安定が要る更新は固定幅にし、見た目だけの処理は通常のデルタタイムと使い分けるとよい
- 余りの割合alphaで描画位置を補間すると、固定幅の刻みによるカクつきを隠しやすい
- フレーム時間の上限を決め、重いフレームの後に更新が雪だるま式に増えないようにするとよい
---

## 概要

固定タイムステップは、ゲームの更新を常に一定の時間幅(例えば1/60秒)で刻む方法。フレーム時間がばらついても更新の刻みは一定なので、物理シミュレーションや当たり判定の結果が安定し、再現性も得やすい。描画のタイミングと更新の刻みを分けるのが要点。

## 仕組み

- 前フレームからの経過時間をアキュムレータにためる
- たまった時間が固定幅以上なら、固定幅ぶん更新してその分を差し引く。これを繰り返す
- 固定幅に満たない余りは次フレームへ持ち越す。余りの割合(alpha)は描画位置の補間に使える
- フレーム時間に上限を付けないと、重いフレームの後に更新回数が増え、さらに重くなる悪循環(スパイラル)に入る

## つまずきやすい点

- 更新回数がフレームごとに変わるため、補間なしでは動きがカクついて見えることがある
- 上限を付け忘れると、フリーズ明けに大量の更新が走ってさらに固まる
- 固定幅を細かくしすぎると更新回数が増えて負荷になる。必要な精度と相談して決める

## 実装例(コード)

```python
dt = 1 / 60          # 固定の時間幅
acc = 0.0            # 経過時間の累積
x = 0
for frame_time in [0.025, 0.01, 0.04, 0.5]:
    frame_time = min(frame_time, 0.1)  # 上限で暴走を止める
    acc += frame_time
    while acc >= dt:   # たまった分だけ固定幅で進める
        x += 1
        acc -= dt
    alpha = acc / dt   # 余りの割合。描画の補間に使う
print(x, round(alpha, 3))  # 10 0.5(最後は上限0.1秒で6回)
```
