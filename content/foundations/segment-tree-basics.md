---
name: セグメント木の基礎
category: IT知識
subcategory: データ構造・計算量
summary: 区間ごとの合計を木に持つことで、区間集計と1点更新の両方をO(log n)で済ませるデータ構造。
operationSteps:
  - label: 区間ごとに合計を持つ
    note: 配列3、1、4、1について、全体9、左半分4、右半分5を木に持つ
  - label: 区間を木の部品で覆う
    note: 先頭3個の合計は、左半分4と3番目の要素4の組み合わせで表せる
  - label: 部品を足して答える
    note: 4+4=8。要素を1つずつ足さず、部品の数はO(log n)個で済む
  - label: 1点を更新する
    note: 3番目を4から10へ変えると、その葉を含む祖先だけ直す
  - label: 祖先を直し終える
    note: 右半分は11、全体は15になり、次の問いにも正しく答えられる
visual:
  kind: tree
  mode: tree
  question: 区間合計と1点更新を、なぜ両方速くできる?
  valueLabel: 区間の合計
  legend:
    - { key: part, label: 答えに使う部品, tone: blue, mark: "部" }
    - { key: updated, label: 更新で直す場所, tone: amber, mark: "更" }
    - { key: answer, label: 答え, tone: green, mark: "✓" }
  items:
    - { id: root, label: "全体[0,4)", note: 区間合計 }
    - { id: left, label: "左[0,2)", parent: root }
    - { id: right, label: "右[2,4)", parent: root }
    - { id: a0, label: "a[0]", parent: left }
    - { id: a1, label: "a[1]", parent: left }
    - { id: a2, label: "a[2]", parent: right }
    - { id: a3, label: "a[3]", parent: right }
  steps:
    - short: 合計を持つ
      values: { root: "9", left: "4", right: "5", a0: "3", a1: "1", a2: "4", a3: "1" }
      focus: [root, left, right]
      verdict: 葉は要素そのもの、親は子の合計。区間ごとの答えを先に持つ
    - short: 部品で覆う
      state: { left: part, a2: part }
      focus: [left, a2]
      verdict: 先頭3個は左半分[0,2)とa[2]でちょうど覆える
    - short: 足して答える
      state: { root: answer }
      callout: { value: "4 + 4 = 8", label: 先頭3個の合計 }
      verdict: 部品は最大でもO(log n)個。要素数に比例しない
    - short: 1点を更新
      values: { a2: "10" }
      state: { a2: updated, right: updated }
      focus: [a2, right]
      verdict: a[2]を10に変えたら、含む区間だけを下から直す
    - short: 祖先を直す
      values: { right: "11", root: "15" }
      state: { root: answer }
      verdict: ○ 更新も根までのO(log n)段だけ。問いと更新の両方が速い
  summary: 区間の答えを木に持ち、問いは部品の組み合わせ、更新は祖先の直し直しで済ませる。
tips:
  - 合計だけでなく最小値や最大値でも同じ形が使える。結合法則が成り立つ演算が条件
  - 更新のない静的な配列なら累積和の方が単純。更新があるかどうかで選ぶ
  - 区間の端の扱いを半開区間で統一すると、部品の組み合わせで迷いにくい
---

## 概要

セグメント木は、配列の区間に対する集計(合計、最小値など)と、要素の更新を両方速くするための木。区間を半分ずつに分け、各ノードにその区間の集計結果を持たせる。

## 仕組み

- 葉は要素そのもの、内部ノードは子2つの集計結果を持つ
- 区間集計は、区間をちょうど覆うノード数個(O(log n)個)の組み合わせで答える
- 1点更新では、その葉から根までの祖先だけを直す(O(log n)段)

```python
a = [3, 1, 4, 1, 5, 9, 2, 6]
n = len(a)
seg = [0] * (2 * n)
seg[n:] = a
for i in range(n - 1, 0, -1):
    seg[i] = seg[2 * i] + seg[2 * i + 1]

def query(l, r):  # [l, r) の合計
    l += n; r += n; s = 0
    while l < r:
        if l & 1: s += seg[l]; l += 1
        if r & 1: r -= 1; s += seg[r]
        l //= 2; r //= 2
    return s

print(seg[1], query(2, 6))  # 31 19
```

## つまずきやすい点

- 累積和は区間合計がO(1)だが、更新のたびに作り直しが要る。更新の有無が使い分けの分かれ目
- 合計以外でも使えるが、子の結果から親を作れる演算(結合法則が成り立つもの)に限る
- メモリは要素数の数倍を使う。大きな配列では確保量を見積もる

## まとめ

セグメント木は「区間の答えを部品として持つ」ことで、集計と更新の両方をO(log n)にそろえる。更新のある区間集計の定番。
