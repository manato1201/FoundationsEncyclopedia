---
name: Transformerと注意機構(アテンション)
category: IT知識
subcategory: AI基礎
summary: 各トークンが他のトークンへどれだけ注意を向けるかを重みで表し、文脈を取り込む仕組み。大規模言語モデルの土台。
claim: 注意機構は、関係の強いトークンの情報を重く取り込む。
operationSteps:
- label: トークンに分ける
  note: 文を「私」「は」「猫」のトークンに分ける
- label: 注意の重みを求める
  note: 「猫」から見て、私0.1・は0.2・猫0.7の重みが付く(例)
- label: 重み付きで混ぜる
  note: 各トークンの表現を重み付きで足し、文脈を取り込む
- label: 全トークンで同時に行う
  note: 全てのトークンが互いに注意を向け合う計算を並列に行う
- label: 層を重ねる
  note: 注意と変換の層を重ねて、長い文脈の関係を捉える
quiz:
- question: 注意機構の重みの役割として正しいものはどれか
  choices:
  - 関係の強いトークンの情報を重く取り込む
  - トークンを削除する
  - 文の文字数を数える
  answer: 0
  explanation: 重みの大きいトークンの表現を多く混ぜて、文脈を取り込む。
visual:
  kind: graph
  question: 「猫」は、どのトークンにどれだけ注意を向ける?
  directed: true
  legend:
  - key: strong
    label: 強い注意
    tone: green
    mark: 強
  - key: weak
    label: 弱い注意
    tone: gray
    mark: 弱
  - key: self
    label: 自分自身
    tone: blue
    mark: 自
  nodes:
  - id: watashi
    label: 私
    x: 10
    y: 20
  - id: wa
    label: は
    x: 10
    y: 80
  - id: neko
    label: 猫
    x: 85
    y: 50
  edges:
  - from: neko
    to: watashi
  - from: neko
    to: wa
  - from: neko
    to: neko
  steps:
  - short: トークンに分ける
    nodes:
      watashi: weak
      wa: weak
      neko: self
    focus:
    - watashi
    - wa
    - neko
    verdict: 文を「私」「は」「猫」の3トークンに分ける
  - short: 重みを求める
    edges:
      neko>watashi: weak
      neko>wa: weak
      neko>neko: strong
    notes:
      watashi: '0.1'
      wa: '0.2'
      neko: '0.7'
    focus:
    - neko
    verdict: 「猫」への注意の重みは私0.1・は0.2・猫0.7で、合計は1.0(例)
  - short: 重み付きで混ぜる
    focus:
    - neko
    verdict: 表現を0.1・0.2・0.7の重みで足し、「猫」に文脈を取り込む
  - short: 同時に計算
    focus:
    - watashi
    - wa
    - neko
    verdict: 全トークンが互いに注意を向け合う計算を、並列に行える
  - short: 層を重ねる
    focus:
    - watashi
    - wa
    - neko
    verdict: ○ 注意と変換の層を重ね、離れたトークン同士の関係も捉える
  summary: '注意の重み(例: 0.1・0.2・0.7、合計1.0)で表現を混ぜ、文脈を取り込むのがTransformerの核。'
tips:
- 生成モデルでは未来のトークンをマスクし、重みを0にしてから正規化する。
- クエリとキーの内積は次元の平方根で割ってからソフトマックスする。
- ヘッドごとに重みが違うため、1つの重み表だけで関係を断定しない。
---

## 概要

**Transformer**は、注意機構(アテンション)を核とするネットワークで、大規模言語モデルの土台になっている。各トークンは、他のトークンとの関係の強さから注意の重みを求め、重み付きで表現を混ぜて文脈を取り込む。文を順に読む方式と違い、学習時や入力文の処理では全トークンの注意を並列に計算できる。生成時は通常1トークンずつ出力する。

## 仕組み

- 重みはクエリ・キー・バリューと呼ばれる3つの変換から計算される
- 重みの合計は1になるよう正規化される(ソフトマックス)
- 語順の情報は、位置を表す情報を別に加えて与える
- 複数の注意を並行させるマルチヘッド注意で、違う種類の関係を同時に捉える

## つまずきやすい点

- 注意の重みが大きいことは、その語が答えの根拠である保証ではない
- トークン数が増えると、注意の計算量はおおむね2乗で増える
- 注意機構だけでは語順が分からないため、位置の情報が要る

## 実装例(コード)

```python
weights = {"私": 0.1, "は": 0.2, "猫": 0.7}  # 説明用の例
print(sum(weights.values()))  # 1.0(合計が1になるよう正規化される)
```
