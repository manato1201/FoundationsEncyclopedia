---
name: 交差検証の基礎
category: IT知識
subcategory: AI基礎
summary: データをk個に分け、検証の役割を順に回して全データで評価し、分割の偶然によるばらつきを減らす方法。
claim: 検証役を回すと、全データで評価でき、分割の偶然に左右されにくい。
operationSteps:
- label: 5つに分ける
  note: データを5つの塊(フォールド)に分ける
- label: 1回目を評価する
  note: 1つ目を検証、残り4つを訓練にして評価する
- label: 検証役を回す
  note: 検証の塊を順に変えて、5回学習と評価を繰り返す
- label: 平均を取る
  note: 5回の評価の平均とばらつきで、設定の良さを比べる
- label: テストは別に残す
  note: 最終確認用のテストデータは、交差検証の外に残す
quiz:
- question: 5分割交差検証で、学習と評価は何回行うか
  choices:
  - 1回
  - 5回
  - 25回
  answer: 1
  explanation: 検証役を5つの塊で順に回すので、学習と評価は5回行う。
visual:
  kind: grid
  question: 5つの塊で、検証役はどう回る?
  rows:
  - 1回目
  - 2回目
  - 3回目
  - 4回目
  - 5回目
  cols:
  - 塊1
  - 塊2
  - 塊3
  - 塊4
  - 塊5
  legend:
  - key: train
    label: 訓練
    tone: blue
    mark: 訓
  - key: val
    label: 検証
    tone: amber
    mark: 検
  steps:
  - short: 5つに分ける
    values:
      0,0: 塊1
      0,1: 塊2
      0,2: 塊3
      0,3: 塊4
      0,4: 塊5
    verdict: データを5つの塊に分ける。まだ学習はしていない
  - short: 1回目
    cells:
      0,0: val
      0,1: train
      0,2: train
      0,3: train
      0,4: train
    verdict: 塊1を検証、残り4塊を訓練にして評価する
  - short: 検証役を回す
    cells:
      1,0: train
      1,1: val
      1,2: train
      1,3: train
      1,4: train
      2,0: train
      2,1: train
      2,2: val
      2,3: train
      2,4: train
      3,0: train
      3,1: train
      3,2: train
      3,3: val
      3,4: train
      4,0: train
      4,1: train
      4,2: train
      4,3: train
      4,4: val
    verdict: 検証役を順に回し、5回すべてで学習と評価を行う
  - short: 平均を取る
    focus:
    - 0,0
    - 1,1
    - 2,2
    - 3,3
    - 4,4
    verdict: 5回の評価の平均とばらつきで比べる。全データが1回ずつ検証に使われた
  - short: テストは別
    verdict: ○ 最終確認のテストデータは交差検証の外に残し、調整には使わない
  summary: 5分割では学習と評価を5回行い、全データが1回ずつ検証役になる。平均とばらつきで設定を比べる。
  rowLabel: 試行
  colLabel: データの塊
tips:
- 平均だけでなく5回のばらつきも見て、差がばらつきの範囲内なら優劣を断定しない
- 時系列データはランダムに分けず、時間順に区切って未来を検証側にする
- 設定選びに使った交差検証の外に、最終確認用のテストデータを残す
---

## 概要

**交差検証**は、検証データの分け方の偶然で評価がぶれるのを減らす方法。データをk個の塊に分け、1つを検証・残りを訓練にする試行を、検証役を回しながらk回繰り返す。全データが1回ずつ検証に使われ、評価の平均とばらつきで設定を比べられる。データが少ないときに特に有効。

## 仕組み

- kは5や10がよく使われる。kが大きいほど学習回数が増え、計算時間がかかる
- 分類では各塊のクラス割合をそろえる層化分割と組み合わせることが多い
- 前処理の基準は、各試行の訓練側だけで決める

## つまずきやすい点

- 時系列データで塊をランダムに作ると、未来のデータで過去を評価することになる
- 同じ人のデータが複数の塊に分かれると、評価が良く見える
- 交差検証で選んだ設定の最終確認には、別に残したテストデータを使う

## 実装例(コード)

```python
data = list(range(10))
folds = [data[i::5] for i in range(5)]  # 5つの塊
for i, val in enumerate(folds):
    train = [x for j, f in enumerate(folds) if j != i for x in f]
    print(i, len(train), len(val))
# 各行 8 2(訓練8件・検証2件を5回)
```
