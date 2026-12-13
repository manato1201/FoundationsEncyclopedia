---
name: 線形回帰の基礎
category: IT知識
subcategory: AI基礎
summary: 入力と数値の正解の関係を直線で表し、傾きと切片をデータから求めて予測する方法。
claim: 線形回帰は、データに最も合う直線の傾きと切片を求める。
operationSteps:
- label: データを置く
  note: (1,2)、(2,4)、(3,6)の3点を用意する
- label: 平均を求める
  note: xの平均は2、yの平均は4
- label: 傾きを求める
  note: 最小二乗法で傾きは2になる
- label: 切片を求める
  note: 切片は4-2×2=0。直線はy=2x
- label: 予測する
  note: x=4ではy=8と予測する。データの範囲外は外挿になる
quiz:
- question: 点(1,2)、(2,4)、(3,6)に最も合う直線はどれか
  choices:
  - y=x+1
  - y=2x
  - y=3x-1
  answer: 1
  explanation: どの点もy=2xを満たすので、傾き2・切片0が最も合う。
visual:
  kind: graph
  question: "3点から傾きと切片はどう求まる?"
  legend:
    - { key: data, label: "データの点", tone: blue, mark: "点" }
    - { key: line, label: "回帰直線 y=2x", tone: green, mark: "線" }
    - { key: extrap, label: "外挿の予測", tone: pink, mark: "予" }
  nodes:
    - { id: p1, label: "(1,2)", x: 24, y: 72 }
    - { id: p2, label: "(2,4)", x: 44, y: 50 }
    - { id: p3, label: "(3,6)", x: 64, y: 28 }
    - { id: pred, label: "(4,8)?", x: 86, y: 8, hidden: true }
  edges:
    - { from: p1, to: p2 }
    - { from: p2, to: p3 }
    - { id: eextrap, from: p3, to: pred, label: "範囲外", hidden: true }
  steps:
    - short: "データ"
      nodes: { p1: data, p2: data, p3: data }
      focus: [p1, p2, p3]
      verdict: "(1,2)、(2,4)、(3,6)の3点を用意する"
    - short: "平均"
      notes: { p2: "平均(2,4)" }
      focus: [p2]
      verdict: "xの平均は2、yの平均は4。直線はこの中心の点を通る"
    - short: "傾き"
      edges: { "p1>p2": line, "p2>p3": line }
      notes: { p3: "傾き 2" }
      focus: [p1, p2, p3]
      verdict: "最小二乗法で傾き2。xが1増えるとyは2増える直線になる"
    - short: "切片"
      notes: { p1: "切片 0" }
      focus: [p1]
      verdict: "切片は4-2×2=0。直線はy=2xに決まった"
    - short: "予測"
      nodes: { pred: extrap }
      edges: { eextrap: extrap }
      focus: [pred]
      callout: { value: "x=4 → 8" }
      verdict: "○ x=4の予測は8。ただし点の範囲の外への外挿で、外れることがある"
  summary: "平均(2,4)から傾き2・切片0を求め、直線y=2xでx=4を8と予測する。"
tips:
- 最小二乗の直線は平均(2,4)を通るので、切片は平均から逆算できる
- x=4の予測8は学習範囲1〜3の外の外挿で、範囲内の予測より外れやすい
- 外れ値1点で傾き2の直線が引っ張られるため、残差の大きい点を確かめる
---

## 概要

**線形回帰**は、入力と数値の正解の関係を直線(入力が複数なら平面)で表す、回帰の基本形。直線の傾きと切片は、二乗誤差の合計が最小になるよう決める(最小二乗法)。単純で解釈しやすく、複雑なモデルを使う前の基準(ベースライン)としても使われる。

## 仕組み

- 式: `y = 傾き × x + 切片`(入力が複数なら、各入力に係数が付く)
- 係数の符号と大きさから、どの入力が効いているか読み取りやすい
- 関係が曲がっているデータには、そのままでは合わない

## つまずきやすい点

- 学習データの範囲の外へ直線を伸ばす外挿は、大きく外れることがある
- 外れ値があると直線が引っ張られる。絶対誤差を使う方法なども検討する
- 相関があっても因果とは限らない。係数の解釈には注意する

## 実装例(コード)

```python
xs, ys = [1, 2, 3], [2, 4, 6]
mx, my = sum(xs) / len(xs), sum(ys) / len(ys)
slope = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)
intercept = my - slope * mx
print(slope, intercept, slope * 4 + intercept)  # 2.0 0.0 8.0
```
