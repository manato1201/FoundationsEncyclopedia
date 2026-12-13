---
name: データリーク(情報漏れ)の基礎
category: IT知識
subcategory: AI基礎
summary: 本来知り得ない情報が学習や前処理に混ざり、評価が良く見えすぎる問題。分割前に全データで前処理するのが典型例。
claim: テストや未来の情報が混ざると、評価は良く見えすぎる。
operationSteps:
- label: 全データで前処理する
  note: 分割前に、全データの平均で欠損を埋めてしまう
- label: 分割して学習する
  note: その後に訓練とテストへ分け、モデルを学習する
- label: 評価が良く見える
  note: テストの情報が平均に混ざっているため、性能が過大に出る
- label: 漏れに気づく
  note: 本番では未来や未知のデータの平均は知り得ない
- label: 順序を直す
  note: 先に分割し、前処理の基準は訓練データだけで決める
quiz:
- question: データリークの典型例はどれか
  choices:
  - 訓練データだけで平均を求める
  - 分割前に全データの平均で前処理する
  - テストを最後に1回だけ使う
  answer: 1
  explanation: テストを含む全データで基準を決めると、テストの情報が学習へ漏れる。
visual:
  kind: nodes
  question: "分割前の前処理で、評価はなぜ良く見える?"
  legend:
    - { key: leak, label: "漏れている", tone: pink, mark: "漏" }
    - { key: ok, label: "正しい順序", tone: green, mark: "正" }
    - { key: unused, label: "使わない", tone: gray, mark: "×" }
  nodes:
    - { id: train, label: "訓練行", col: 0, tag: "学習に使う", outputs: [行] }
    - { id: test, label: "テスト行", col: 0, tag: "未来・未知", outputs: [行, 評価] }
    - { id: meanall, label: "平均(全データ)", col: 1, tag: "分割前に計算", inputs: [訓練, テスト], outputs: [平均] }
    - { id: meantrain, label: "平均(訓練だけ)", col: 1, tag: "分割後に計算", inputs: [訓練], outputs: [平均] }
    - { id: model, label: "学習", col: 2, tag: "モデル", inputs: [全平均, 訓平均], outputs: [モデル] }
    - { id: evaln, label: "評価", col: 3, tag: "スコア", inputs: [モデル, テスト], outputs: [結果] }
  edges:
    - { id: trall, from: "train.行", to: "meanall.訓練" }
    - { id: teall, from: "test.行", to: "meanall.テスト" }
    - { id: allmodel, from: "meanall.平均", to: "model.全平均" }
    - { id: modeval, from: "model.モデル", to: "evaln.モデル" }
    - { id: teeval, from: "test.評価", to: "evaln.テスト" }
    - { id: trtrain, from: "train.行", to: "meantrain.訓練" }
    - { id: trainmodel, from: "meantrain.平均", to: "model.訓平均" }
  steps:
    - short: "全データで前処理"
      show: [train, test, meanall]
      connect: [trall, teall]
      flow: [trall, teall]
      state: { test: leak, meanall: leak }
      values: { "meanall.平均": "テスト入り" }
      focus: [test, meanall]
      verdict: "テスト行まで平均の計算に入った。この線が漏れの経路"
    - short: "学習する"
      show: [model]
      connect: [allmodel]
      flow: [teall, allmodel]
      state: { model: leak }
      focus: [model]
      verdict: "分割と学習はその後。テストの情報入りの平均で埋めたデータで学ぶ"
    - short: "評価が良く見える"
      show: [evaln]
      connect: [modeval, teeval]
      flow: [modeval, teeval]
      state: { evaln: leak }
      values: { "evaln.結果": "高すぎる" }
      callout: { value: "高すぎる評価" }
      focus: [evaln]
      verdict: "× 評価するテストの情報が既に混ざっているので、未知への性能より良く出る"
    - short: "漏れに気づく"
      disconnect: [teall]
      state: { test: ok }
      focus: [test, meanall]
      verdict: "本番では未来や未知のデータの平均は知り得ない。テストを基準作りから切り離す"
    - short: "順序を直す"
      show: [meantrain]
      disconnect: [trall, allmodel]
      connect: [trtrain, trainmodel]
      flow: [trtrain, trainmodel, modeval, teeval]
      state: { meantrain: ok, model: ok, evaln: ok, meanall: unused }
      values: { "meantrain.平均": "訓練だけ", "evaln.結果": "正直な評価" }
      focus: [meantrain, test]
      verdict: "○ 先に分割し、基準は訓練行だけで作って、同じ変換を離れたテスト行へ当てる"
  summary: "分割前に全データで前処理するとテストの情報が漏れ、評価が過大になる。先に分割し基準は訓練だけで決める。"
tips:
- 平均・最大値などの前処理の基準は、分割後の訓練データだけで決める
- 結果確定後にしか分からない列は、予測時点の特徴から外す
- 同じ対象の行が訓練とテストに分かれていないか、IDで確認する
---

## 概要

**データリーク**は、予測時点では知り得ない情報が学習に混ざることで、評価が実際より良く見える問題。典型例は、分割前に全データの平均や最大値で前処理すること、結果が確定した後にしか分からない列を特徴に使うこと、同じ対象のデータが訓練とテストに分かれること。

## 仕組み

- 前処理の基準は訓練データだけで決め、検証・テストへ同じ変換を当てる
- 特徴は「予測する時点で手に入るか」で選ぶ
- 時系列では、過去を訓練・未来をテストに分ける
- 交差検証でも、各試行の訓練側だけで前処理を決める

## つまずきやすい点

- 評価が異常に良いときは、まずリークを疑う
- 対象を特定できるIDのような列は、答えを覚える近道になることがある
- 本番のデータの集まり方と、学習データの作り方がずれていないか確認する

## 実装例(コード)

```python
# 正しい順序: 先に分割し、平均は訓練データだけで求める
train = [1.0, 2.0, 3.0]
test = [100.0]
mean = sum(train) / len(train)
print(mean)  # 2.0(テストの100は含めない)
```
