---
name: LLMのサンプリング(温度とtop-p)
category: IT知識
subcategory: AI基礎
summary: 次のトークンの確率分布から、温度やtop-pで選び方を調整して文章を生成する仕組み。
claim: 温度は確率分布の尖り具合を変え、生成の安定と多様さを調整する。
operationSteps:
- label: 確率分布を得る
  note: 次のトークン候補は猫50%・犬30%・鳥20%(例)
- label: 温度を下げる
  note: 温度0.5では分布が尖り、猫約66%・犬約24%・鳥約10%と一番手が選ばれやすくなる
- label: 温度を上げる
  note: 温度2では分布が平らになり、猫約42%・犬約32%・鳥約26%と多様になる
- label: top-pで絞る
  note: 累積確率が0.8に達する候補までで打ち切る。猫と犬の2つが残る
- label: 目的で決める
  note: 正確さが要る作業は低め、発想が要る作業は高めにする
quiz:
- question: 温度を上げると生成はどうなりやすいか
  choices:
  - 常に同じ答えになる
  - 多様だが、的外れも増えやすい
  - 必ず正確になる
  answer: 1
  explanation: 分布が平らになり、低確率の候補も選ばれやすくなる。
visual:
  kind: bars
  question: 温度を変えると、次のトークンの確率はどう変わる?
  bars:
  - id: neko
    label: 猫
    tone: green
  - id: inu
    label: 犬
    tone: blue
  - id: tori
    label: 鳥
    tone: amber
  max: 100
  unit: '%'
  scaleLabel: 次のトークンの確率(例)
  steps:
  - short: 分布を得る
    values:
      neko: 50
      inu: 30
      tori: 20
    labels:
      neko: 50%
      inu: 30%
      tori: 20%
    verdict: 候補は猫50%・犬30%・鳥20%。合計100%の分布から1つ選ぶ
  - short: 温度を下げる
    values:
      neko: 66
      inu: 24
      tori: 10
    labels:
      neko: 約66%
      inu: 約24%
      tori: 約10%
    focus:
    - neko
    verdict: 温度を0.5に下げると分布が尖り、一番手の猫が約66%まで上がる
  - short: 温度を上げる
    values:
      neko: 42
      inu: 32
      tori: 26
    labels:
      neko: 約42%
      inu: 約32%
      tori: 約26%
    verdict: 温度を2に上げると分布が平らになり、鳥も約26%まで選ばれやすくなる
  - short: top-pで絞る
    values:
      neko: 50
      inu: 30
      tori: 0
    labels:
      neko: 50%
      inu: 30%
      tori: 除外
    focus:
    - neko
    - inu
    verdict: 元の分布で累積0.8まで取ると猫50%+犬30%=80%で鳥は外れ、残りの中では約63%と約37%になる
  - short: 目的で決める
    values:
      neko: 50
      inu: 30
      tori: 20
    labels:
      neko: 50%
      inu: 30%
      tori: 20%
    verdict: ○ 正確さが要る作業は温度低め、発想が要る作業は高めに調整する
  summary: 温度で分布の尖り具合を変え、top-pで候補を累積確率で絞る。正確さと多様さの調整つまみになる。
  approx: 数値は説明用の例
tips:
- 温度0でも実装次第で出力が完全固定とは限らないため、再現性は実測する
- 正確さが要る抽出は温度低め、発想が要る生成は高めと作業ごとに分ける
- 温度とtop-pを同時に大きく変えず、片方ずつ変えて効きを比べる
---

## 概要

大規模言語モデルは、次のトークンの確率分布を出し、その中から1つ選ぶことを繰り返して文章を作る。**温度**は分布の尖り具合を変えるつまみで、下げると一番手が選ばれやすく安定し、上げると多様だが的外れも増えやすい。**top-p**は、確率の高い順に累積がpに達するまでの候補だけを残す絞り込み。

## 仕組み

| つまみ | 下げる・絞る | 上げる・緩める |
| --- | --- | --- |
| 温度 | 安定しやすい | 多様になりやすい |
| top-p | 候補が少なくなる | 候補が多くなる |

- コード生成や抽出など正確さが要る作業では、温度を低めにすることが多い
- 同じ入力でも、サンプリングがある限り出力は変わりうる

## つまずきやすい点

- 温度を下げても、事実の正しさが保証されるわけではない
- 温度とtop-pを両方大きく変えると、どちらが効いたか分からなくなる
- 再現性が要る用途では、設定値を記録しておく

## 実装例(コード)

```python
import random

candidates = [("猫", 0.5), ("犬", 0.3), ("鳥", 0.2)]
print(sum(p for _, p in candidates))  # 1.0
random.seed(0)
print(random.choices([c for c, _ in candidates],
                     weights=[p for _, p in candidates])[0])  # 鳥(seed固定の例)
```
