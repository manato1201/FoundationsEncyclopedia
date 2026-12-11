---
name: "二分探索の基礎"
category: IT知識
subcategory: "データ構造・計算量"
summary: "並べ替え済みのデータを、真ん中と比べながら半分ずつに絞って、目的の値を探す。"
claim: "二分探索は、探す範囲を毎回半分にする。"
operationSteps:
  - label: "並べ替え済みであることを確認する"
    note: "二分探索は、データが昇順などに整列していることが前提"
  - label: "探す範囲の両端を決める"
    note: "最初は、配列の先頭(low)と末尾(high)を範囲にする"
  - label: "真ん中の値と比べる"
    note: "中央の要素が、探す値と等しいかを確認する"
  - label: "半分を捨てる"
    note: "探す値が中央より小さければ左半分、大きければ右半分だけを残す"
  - label: "見つかるか、範囲が空になるまで繰り返す"
    note: "毎回、範囲が半分になるので、計算量はO(log n)になる"
quiz:
  - question: "二分探索の計算量はどれか"
    choices:
      - "O(log n)"
      - "O(n)"
      - "O(n²)"
    answer: 0
    explanation: "探す範囲が毎回半分になるので、O(log n)。"
visual:
  colLabel: 添字
  cols:
    - '0'
    - '1'
    - '2'
    - '3'
    - '4'
    - '5'
    - '6'
    - '7'
    - '8'
    - '9'
    - '10'
    - '11'
    - '12'
    - '13'
    - '14'
  initial:
    - - '3'
      - '7'
      - '11'
      - '15'
      - '19'
      - '24'
      - '28'
      - '33'
      - '37'
      - '42'
      - '48'
      - '53'
      - '59'
      - '64'
      - '71'
  kind: grid
  legend:
    - key: in
      label: 探す範囲
      mark: □
      tone: amber
    - key: mid
      label: 真ん中
      mark: ▶
      tone: pink
    - key: out
      label: 捨てた範囲
      mark: ×
      tone: gray
    - key: found
      label: 見つけた
      mark: ✓
      tone: green
  question: 整列済みの15個から42を探すと、範囲はどう半分になる?
  rowLabel: ''
  rows:
    - 値
  steps:
    - cells:
        0,0: in
        0,1: in
        0,10: in
        0,11: in
        0,12: in
        0,13: in
        0,14: in
        0,2: in
        0,3: in
        0,4: in
        0,5: in
        0,6: in
        0,7: in
        0,8: in
        0,9: in
      short: 整列を確認
      verdict: 昇順に整列済み。範囲は添字0〜14の15個
    - callout:
        label: 真ん中と目標の比較
        value: 33 < 42
      cells:
        0,7: mid
      focus:
        - 0,7
      short: 両端を決める
      verdict: low=0、high=14。真ん中は添字7の33
    - callout:
        label: 残り7個。次は添字11の53
        value: 範囲 8〜14
      cells:
        0,0: out
        0,1: out
        0,11: mid
        0,2: out
        0,3: out
        0,4: out
        0,5: out
        0,6: out
        0,7: out
      focus:
        - 0,11
      short: 真ん中と比べる
      verdict: 33より42は大きいので、左半分を捨てる
    - callout:
        label: 残り3個
        value: 範囲 8〜10
      cells:
        0,11: out
        0,12: out
        0,13: out
        0,14: out
        0,9: mid
      focus:
        - 0,9
      short: 半分を捨てる
      verdict: 53より42は小さいので、右側を捨てて添字9を見る
    - cells:
        0,10: out
        0,8: out
        0,9: found
      focus:
        - 0,9
      short: 見つかる
      verdict: ○ 添字9の42を発見。15個でも比較は3回
  summary: 毎回範囲が半分になるのでO(log n)。100万個でも約20回の比較で済む。整列が前提。
tips:
  - 範囲の端はlow<=highとmid±1で書き、要素1個・不在の2ケースで必ず確かめるとよい
  - midはlow+(high-low)/2と書くと、大きな配列でも整数の桁あふれを避けられる
  - 1回だけ探すなら整列コストが無駄になるため、線形探索と比べてから選ぶとよい
---

## 概要

**二分探索**は、整列済みの配列から目的の値を探す方法。中央の値と比べて、探す範囲を毎回半分にする。要素が100万個あっても、確認は約20回で済む。先頭から順に調べる線形探索は、最大100万回かかる。

## 基礎文法

| 方法 | 計算量 | 前提 |
| --- | --- | --- |
| 線形探索 | O(n) | なし |
| 二分探索 | O(log n) | 整列済み |

## つまずきやすい点

- 整列していないデータには使えない。先に並べ替えるコストも考える
- 範囲の端の扱い(`<` か `<=` か、mid±1)を間違えると、無限ループになったり、見落としたりする
- 言語によっては、`(low + high) / 2` が整数の範囲を超える場合がある。`low + (high - low) / 2` と書くと安全

## 実装例(コード)

```python
def binary_search(items, target):
    low, high = 0, len(items) - 1
    while low <= high:
        mid = (low + high) // 2
        if items[mid] == target:
            return mid
        if items[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1
```
