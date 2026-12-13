---
name: 決定木とランダムフォレスト
category: IT知識
subcategory: AI基礎
summary: 条件でデータを繰り返し分けて予測する決定木と、多数の木の多数決で安定させるランダムフォレスト。
claim: 決定木は条件の分岐で予測し、多数決にすると安定する。
operationSteps:
- label: 条件で分ける
  note: 「気温が25度以上か」でデータを2つに分ける
- label: 分岐を重ねる
  note: 分かれた先でも条件で分け、葉に予測を置く
- label: 予測をたどる
  note: 気温28度・湿度40%の入力は、葉「売れる」へ進む
- label: 深さに注意する
  note: 深くしすぎると訓練データに合わせ込み、過学習する
- label: 多数決にする
  note: 条件の選び方を変えた木を多数作り、多数決で決めるのがランダムフォレスト
quiz:
- question: ランダムフォレストの考え方として正しいものはどれか
  choices:
  - 1本の木を限界まで深くする
  - 多数の木を作り、多数決や平均で決める
  - 条件を使わずランダムに答える
  answer: 1
  explanation: 少しずつ違う木を多数作って集計することで、1本の木の不安定さを減らす。
visual:
  kind: graph
  directed: true
  question: "気温28度・湿度40%は、どの葉へ進む?"
  legend:
    - { key: cond, label: "条件", tone: gray, mark: "?" }
    - { key: path, label: "たどった道", tone: green, mark: "進" }
    - { key: leaf, label: "予測の葉", tone: blue, mark: "葉" }
  nodes:
    - { id: root, label: "気温≥25°", x: 50, y: 12 }
    - { id: hot, label: "湿度≥60%", x: 24, y: 48, hidden: true }
    - { id: cold, label: "売れにくい", x: 80, y: 48, hidden: true }
    - { id: humid, label: "売れにくい", x: 10, y: 86, hidden: true }
    - { id: dry, label: "売れる", x: 42, y: 86, hidden: true }
  edges:
    - { from: root, to: hot, label: "はい" }
    - { from: root, to: cold, label: "いいえ" }
    - { from: hot, to: humid, label: "はい" }
    - { from: hot, to: dry, label: "いいえ" }
  steps:
    - short: "条件で分ける"
      nodes: { root: cond }
      focus: [root]
      verdict: "最初の条件「気温25度以上か」でデータを2つに分ける"
    - short: "分岐を重ねる"
      nodes: { hot: cond, cold: leaf, humid: leaf, dry: leaf }
      focus: [hot, cold, humid, dry]
      verdict: "分かれた先でも条件で分け、末端の葉に予測を置く"
    - short: "予測をたどる"
      nodes: { root: path, hot: path, dry: leaf }
      edges: { "root>hot": path, "hot>dry": path }
      notes: { root: "28°=はい", hot: "40%=いいえ", dry: "予測" }
      focus: [root, hot, dry]
      verdict: "○ 気温28度は「はい」、湿度40%は「いいえ」で、葉「売れる」へ進む"
    - short: "深さに注意"
      focus: [humid, dry, cold]
      verdict: "葉を増やしすぎると訓練データの癖まで分け切り、過学習する"
    - short: "多数決"
      notes: { root: "木を多数作る" }
      focus: [root]
      callout: { value: "多数決" }
      verdict: "条件の選び方を変えた木を多数作り多数決にするのがランダムフォレスト"
  summary: "条件の分岐をたどって葉の予測に着く。深さは過学習と相談し、多数の木の多数決で安定させる。"
tips:
- 深さと葉の最小件数は、検証データの成績で決め、訓練の正解率だけで決めない
- 最初の分岐は原因の説明とは限らない。相関の強い条件が選ばれるだけの場合がある
- ランダムフォレストでは木の本数を増やすほど結果は安定するが、予測は重くなる
---

## 概要

**決定木**は、「気温が25度以上か」のような条件でデータを繰り返し分け、葉に予測を置くモデル。判断の道筋を人が追いやすい反面、データが少し変わると木の形が大きく変わることがある。**ランダムフォレスト**は、使うデータや条件の候補をランダムに変えた木を多数作り、多数決(分類)や平均(回帰)で決めることで安定させる。

## 仕組み

- 分岐の条件は、分けた先がなるべく均一になるよう選ぶ
- 深さや葉の最小件数を制限すると、過学習を抑えられる
- 数値の尺度をそろえる前処理は、木系のモデルでは通常不要

## つまずきやすい点

- 1本の木の分岐を、原因と結果の説明と読み違えない
- 深い木は訓練データでは完璧でも、未知のデータで外れやすい
- ランダムフォレストは木の集まりなので、単体の木より判断の道筋は追いにくい

## 実装例(コード)

```python
def predict(temp, humidity):
    if temp < 25:
        return "売れにくい"
    if humidity >= 60:
        return "売れにくい"
    return "売れる"

print(predict(28, 40))  # 売れる
print(predict(20, 40))  # 売れにくい
```
