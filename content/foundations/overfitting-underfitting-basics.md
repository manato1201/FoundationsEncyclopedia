---
name: 過学習と未学習
category: IT知識
subcategory: AI基礎
summary: 訓練データに合わせすぎて未知で外れる過学習と、単純すぎて訓練でも合わない未学習の見分け方。
claim: 訓練誤差と検証誤差の両方を見ると、複雑さが足りないか、合わせすぎか分かる。
operationSteps:
- label: 単純なモデルを試す
  note: 訓練誤差30%・検証誤差32%と、どちらも高い(未学習)
- label: 複雑さを上げる
  note: 訓練誤差12%・検証誤差15%まで、両方が下がる
- label: さらに複雑にする
  note: 訓練誤差2%まで下がるが、検証誤差は28%へ上がる(過学習)
- label: 差で見分ける
  note: 両方高いなら未学習、訓練だけ低いなら過学習
- label: 対策を選ぶ
  note: データ追加・正則化・早期終了などで、検証誤差が最小の付近を選ぶ
quiz:
- question: 訓練誤差2%・検証誤差28%の状態はどれか
  choices:
  - 未学習
  - 過学習
  - どちらでもなく理想的
  answer: 1
  explanation: 訓練だけに合わせ込み、未知の検証データで大きく外れているのが過学習。
visual:
  kind: bars
  question: "複雑さを上げると、訓練誤差と検証誤差はどう動く?"
  approx: "数値は説明用の例"
  legend:
    - { key: under, label: "未学習", tone: amber, mark: "高" }
    - { key: best, label: "最小付近", tone: green, mark: "○" }
    - { key: over, label: "過学習", tone: violet, mark: "差" }
  bars:
    - { id: sTrain, label: "単純・訓練", tone: blue }
    - { id: sVal, label: "単純・検証", tone: pink }
    - { id: mTrain, label: "中くらい・訓練", tone: blue }
    - { id: mVal, label: "中くらい・検証", tone: pink }
    - { id: cTrain, label: "複雑・訓練", tone: blue }
    - { id: cVal, label: "複雑・検証", tone: pink }
  max: 40
  unit: "%"
  scaleLabel: "誤差%（小さいほど良い）— 下へ行くほど複雑"
  steps:
    - short: "単純"
      values: { sTrain: 30, sVal: 32, mTrain: 12, mVal: 15, cTrain: 2, cVal: 28 }
      labels: { sTrain: "30%", sVal: "32%", mTrain: "12%", mVal: "15%", cTrain: "2%", cVal: "28%" }
      state: { sTrain: under, sVal: under }
      focus: [sTrain, sVal]
      verdict: "× 単純すぎると訓練30%・検証32%と両方高い（未学習）"
    - short: "複雑さを上げる"
      state: { mTrain: best, mVal: best }
      focus: [mTrain, mVal]
      verdict: "中くらいでは訓練12%・検証15%。両方が下がり、未知にも当たる"
    - short: "複雑すぎる"
      state: { cTrain: over, cVal: over }
      focus: [cTrain, cVal]
      verdict: "× 複雑にしすぎると訓練2%まで下がるが検証は28%へ悪化（過学習）"
    - short: "差で見分ける"
      focus: [sVal, cTrain, cVal]
      callout: { value: "差26ポイント", label: "複雑: 訓練2%と検証28%" }
      verdict: "両方高い=未学習、訓練だけ低い=過学習。検証誤差はU字に下がって上がる"
    - short: "対策"
      focus: [mTrain, mVal]
      verdict: "○ 検証誤差が最小の付近（15%）を選ぶ。データ追加や正則化も効く"
  summary: "未学習は訓練・検証とも誤差が高く、過学習は訓練だけ低く検証が高い。検証誤差が最小の複雑さを選ぶ。"
tips:
- 訓練誤差だけが下がり続け、検証誤差が上がり始めた時点を早期終了の候補にする
- 複雑さや正則化の強さは、検証誤差が最小になる付近を複数候補で比べる
- 両誤差が高い未学習に正則化を強めるのは逆効果。特徴追加やモデル変更を先に試す
---

## 概要

**未学習**はモデルが単純すぎて、訓練データのパターンすら捉えられない状態。**過学習**は逆に、訓練データの偶然の癖やノイズまで覚えてしまい、新しいデータで外れる状態。どちらも、訓練誤差と検証誤差を並べて見ると見分けられる。

## 仕組み

| 状態 | 訓練誤差 | 検証誤差 | 対策の例 |
| --- | --- | --- | --- |
| 未学習 | 高い | 高い | 複雑なモデル、特徴の追加、学習を長く |
| 良い状態 | 低い | 低い | その設定を採用 |
| 過学習 | とても低い | 高い | データ追加、正則化、早期終了、単純化 |

- 学習の途中で検証誤差が上がり始めたら止めるのが早期終了
- 訓練データを増やすと、過学習は起きにくくなる

## つまずきやすい点

- 訓練誤差が下がり続けることを「良くなっている」と判断しない
- 検証誤差で何度も調整しすぎると、検証データへの過学習も起きる
- データの偏りが原因の外れは、複雑さの調整では直らない

## 実装例(コード)

```python
# しきい値は説明用の仮置き。実務では基準モデルや許容誤差から決める
def diagnose(train_err, val_err):
    if train_err > 0.2 and val_err > 0.2:
        return "未学習"
    if val_err - train_err > 0.1:
        return "過学習"
    return "良好"

print(diagnose(0.30, 0.32))  # 未学習
print(diagnose(0.02, 0.28))  # 過学習
print(diagnose(0.12, 0.15))  # 良好
```
