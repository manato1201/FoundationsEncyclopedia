---
name: 教師あり学習と教師なし学習
category: IT知識
subcategory: AI基礎
summary: 正解ラベル付きデータで予測を学ぶ教師あり学習と、ラベルなしデータから構造を見つける教師なし学習の違い。
claim: 正解ラベルがあるかどうかで、学ぶものと評価の仕方が変わる。
operationSteps:
- label: データを用意する
  note: 教師ありは入力と正解の組、教師なしは入力だけを用意する
- label: 学習する
  note: 教師ありは正解に近づく規則を、教師なしは似たものの集まりや構造を探す
- label: 出力を見る
  note: 教師ありは分類・数値予測、教師なしはグループ分けや次元圧縮などが得られる
- label: 評価する
  note: 教師ありは未使用データの正解と比べる。教師なしは目的に合うか人が確かめる場面が多い
- label: 目的で選ぶ
  note: 当てたい正解が定義できるか、ラベルを用意できるかで選ぶ
quiz:
- question: 教師なし学習の例として最も近いものはどれか
  choices:
  - 写真に「猫」と付けたデータで分類器を学ぶ
  - ラベルのない顧客データを似た者同士に分ける
  - 正解の売上を使って来月の売上を予測する
  answer: 1
  explanation: 正解ラベルなしで、データ内部の似通いからグループを見つけるのが教師なし学習。
visual:
  kind: zones
  question: 正解ラベルがあると、学習は何が変わる?
  arrows: false
  legend:
    - { key: labeled, label: 入力+正解の組, tone: blue, mark: 答 }
    - { key: unlabeled, label: 入力だけ(正解なし), tone: violet, mark: "？" }
    - { key: out, label: 学習の出力, tone: green, mark: 出 }
  zones:
    - { id: sup, label: 教師あり, note: 写真と正解が対になっている }
    - { id: uns, label: 教師なし, note: 写真だけが山になっている }
  items:
    - { id: pair1, label: "写真＝「猫」" }
    - { id: pair2, label: "写真＝「犬」" }
    - { id: photo1, label: "写真＝？" }
    - { id: photo2, label: "写真＝？" }
    - { id: photo3, label: "写真＝？" }
    - { id: pred, label: "予測:「猫」" }
    - { id: group, label: "グループA/B" }
  steps:
    - short: データ
      place: { pair1: sup, pair2: sup, photo1: uns, photo2: uns, photo3: uns, pred: null, group: null }
      state: { pair1: labeled, pair2: labeled, photo1: unlabeled, photo2: unlabeled, photo3: unlabeled }
      verdict: 教師ありは「写真＝猫」の組、教師なしは「写真＝？」だけを用意する
    - short: 学習
      highlight: [pair1, pair2, photo1, photo2, photo3]
      verdict: 教師ありは正解に近づく規則を、教師なしは似た写真の集まりを探す
    - short: 出力
      place: { pred: sup, group: uns }
      state: { pred: out, group: out }
      highlight: [pred, group]
      verdict: 教師ありは新しい写真への予測を、教師なしは分け方や表現を出す
    - short: 評価
      highlight: [pred]
      callout: { value: "正解と比べる", label: "教師なしには無い" }
      verdict: 教師ありは未使用データの正解と比較できる。教師なしは目的に合うか人が確認する
    - short: 選ぶ
      zoneFocus: [sup, uns]
      verdict: "○ 正解を定義できラベルを用意できるなら教師あり、構造の発見が目的なら教師なし"
  summary: 教師ありは入力と正解の組から予測を学び、教師なしは入力だけからグループや構造を見つける。報酬で行動を学ぶ強化学習は第三の型。
tips:
- 教師ありの評価では学習に使った行を除く。同じ行で測ると正解率が良く見えすぎる
- クラスタリングは特徴量の尺度で結果が変わる。単位の違う列は標準化の要否を先に決める
- ラベルが一部だけある場合は、半教師あり・自己教師ありの選択肢も検討する
---

## 概要

機械学習は、正解ラベルの有無で大きく分かれる。**教師あり学習**は「写真と『猫』というラベル」のような組から、新しい入力への答えを予測する規則を学ぶ。**教師なし学習**はラベルのないデータから、似たもの同士のグループ(クラスタリング)や、少ない数値への圧縮(次元圧縮)といった構造を見つける。報酬を手がかりに行動を選ぶ**強化学習**は、また別の型になる。

## 仕組み

| 項目 | 教師あり | 教師なし |
| --- | --- | --- |
| データ | 入力と正解の組 | 入力だけ |
| 出力の例 | 分類、数値予測 | グループ分け、次元圧縮 |
| 評価 | 未使用データの正解と比較 | 目的への適合を人が確認することが多い |

- 分類(猫か犬か)と回帰(価格はいくらか)は、どちらも教師あり学習
- ラベル付けには人の作業がかかる。量と質がモデルの上限を決めやすい

## つまずきやすい点

- 教師なし学習のグループに、後から意味の名前を付けるのは人の仕事。グループ自体が正しい分類とは限らない
- ラベルが間違っていると、教師あり学習はその間違いごと覚える
- 「教師なしだから評価が不要」ではない。目的に合う分け方かを別途確かめる

## 実装例(コード)

```python
# 教師あり: 入力と正解の組 / 教師なし: 入力だけ
supervised = [([1.0, 2.0], "猫"), ([3.0, 1.0], "犬")]
unsupervised = [[1.0, 2.0], [3.0, 1.0], [1.1, 1.9]]
print(len(supervised), len(unsupervised))  # 2 3
print(supervised[0][1])  # 猫
```
