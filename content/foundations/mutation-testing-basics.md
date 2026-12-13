---
name: "ミューテーションテストの基礎"
category: Framework
subcategory: テスト・CI
summary: "コードをわざと小さく書き換え、テストがその変化に気づけるかを測る手法。テスト自体の強さを確かめる。"
operationSteps:
  - label: "コードを小さく書き換えた版を作る"
    note: "例:>=を>に変える、といった小さな変異を10個作る"
  - label: "各変異に対してテストを実行する"
    note: "テストが落ちれば、その変異に気づけたことになる"
  - label: "気づけた変異の割合を数える"
    note: "例:10個中8個に気づけたので80%"
  - label: "気づけなかった変異を調べる"
    note: "境界値のテストが足りない、といった弱点が見える"
  - label: "テストを補って再び測る"
    note: "弱点に絞ってテストを足す"
visual:
  kind: bars
  question: 作った10個の変異のうち、テストは何個に気づける?
  max: 10
  unit: 個
  scaleLabel: 目盛り 0〜10個(右端=10個)
  legend:
  - key: killed
    label: 気づけた
    tone: green
    mark: ✓
  - key: survived
    label: 気づけなかった
    tone: pink
    mark: 残
  bars:
  - id: total
    label: 作った変異ぜんぶ
    tone: gray
  - id: detected
    label: 気づけた変異
  - id: missed
    label: 気づけなかった変異
  steps:
  - short: 変異を作る
    values:
      total: 10
      detected: 0
      missed: 0
    labels:
      total: 10個
      detected: 0個
      missed: 0個
    focus:
    - total
    verdict: '>=を>に変えるような小さな変異を、例として10個作る'
  - short: テスト実行
    values:
      detected: 8
      missed: 2
    labels:
      detected: 8個
      missed: 2個
    state:
      detected: killed
      missed: survived
    verdict: 変異ごとにテストを実行し、落ちれば気づけたことになる
  - short: 割合を数える
    callout:
      value: 8/10 = 80%
      label: 気づけた割合
    focus:
    - detected
    verdict: 10個中8個に気づけた。残り2個はテストの弱点を示す
  - short: 弱点を調べる
    focus:
    - missed
    verdict: 気づけなかった2個は、境界値など確認の足りない場所を指す
  - short: 補って再測
    values:
      detected: 9
      missed: 1
    labels:
      detected: 9個
      missed: 1個
    verdict: ○ 弱点にテストを補うと検出は9個に増える。残りが等価変異なら無理に消さない
  summary: わざと壊して気づけるかを測ることで、カバレッジでは見えないテストの弱さが分かる。
tips:
  - "全体に一律に使うと時間がかかるため、重要なモジュールから絞って使う"
  - "気づけなかった変異は、まず境界値と条件の組み合わせを疑う"
  - "意味のない変異もあるため、割合の数値だけで目標を決めない"
---

## 概要

ミューテーションテストは、対象コードを小さく書き換えた版(ミュータント)を多数作り、既存のテストがその変化に気づいて失敗するかを測る手法。テストが「実行されたか」ではなく「間違いを検出できるか」を確かめる。

## 仕組み

- 変異の例:比較演算子を変える(`>=`を`>`に)、条件を反転する、戻り値を定数に替える
- 変異に対してテストが落ちれば「気づけた」、通ってしまえば「気づけなかった」と数える
- 気づけた割合が、テストの検出力の目安になる
- 気づけなかった変異は、境界値の確認不足など、テストの弱点の場所を示す

## つまずきやすい点

- 変異の数だけテストを実行するため、大きなコードベースでは時間がかかる。範囲を絞る
- 書き換えても振る舞いが変わらない変異もあり、割合が100%にならないこと自体は異常ではない
- カバレッジが高いのに気づけない変異が多い場合は、検証内容の薄いテストが多い兆候

## 実装例(コード)

```python
def is_adult(age):
    return age >= 18

# 変異: >= を > に変えると、18歳の扱いが変わる
# テストが17歳と20歳だけだと、この変異に気づけない
print(is_adult(17), is_adult(18), is_adult(20))
# False True True
```
