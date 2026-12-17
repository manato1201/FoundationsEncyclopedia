---
name: RLHFの基礎
category: IT知識
subcategory: AI基礎
summary: 人の好みの評価を使ってモデルを調整する学習方法。好ましい回答が選ばれやすくなるよう、報酬や好みデータで方向付ける。
operationSteps:
- label: 回答の候補を作る
  note: 同じ質問に対してモデルが複数の回答を生成する
- label: 人が好みを選ぶ
  note: 評価者が2つの回答のうち好ましい方を選ぶ
- label: 好みを数値化する
  note: 選ばれた回答に高い点が付くよう報酬モデルを学習する
- label: モデルを調整する
  note: 高い報酬の回答が出やすくなるよう生成モデルを更新する
- label: 逸脱を抑えて評価する
  note: 元のモデルから離れすぎないよう制約し、人の評価で確かめる
visual:
  kind: graph
  directed: true
  question: 人の好みは、どうやってモデルの学習に届く?
  legend:
    - { key: gen, label: 生成, tone: blue, mark: 生 }
    - { key: human, label: 人の評価, tone: amber, mark: 人 }
    - { key: train, label: 学習, tone: violet, mark: 学 }
    - { key: check, label: 人で確認, tone: green, mark: 確 }
  nodes:
    - { id: model, label: 生成モデル, x: 14, y: 22 }
    - { id: cand, label: 回答A・B, x: 50, y: 14 }
    - { id: human, label: 評価者, x: 86, y: 22 }
    - { id: reward, label: 報酬モデル, x: 86, y: 80 }
    - { id: update, label: モデル更新, x: 38, y: 80 }
  edges:
    - { from: model, to: cand }
    - { from: cand, to: human }
    - { from: human, to: reward }
    - { from: reward, to: update }
    - { from: update, to: model }
  steps:
    - short: 候補を作る
      nodes: { model: gen, cand: gen }
      edges: { "model>cand": gen }
      notes: { cand: 同じ質問への候補 }
      focus: [cand]
      verdict: 同じ質問への複数の回答を用意する
    - short: 人が選ぶ
      nodes: { human: human }
      edges: { "cand>human": human }
      notes: { human: 例:Bを選択 }
      focus: [human]
      verdict: 正解文を書くのではなく、どちらが好ましいかを選ぶ
    - short: 好みを数値化
      nodes: { reward: train }
      edges: { "human>reward": train }
      notes: { reward: 選ばれた方に高得点 }
      focus: [reward]
      verdict: 好みの選択を再現する報酬モデルを学習する
    - short: モデルを調整
      nodes: { update: train, model: train }
      edges: { "reward>update": train, "update>model": train }
      notes: { model: 高得点が出やすく }
      focus: [update, model]
      verdict: 報酬の高い回答が出やすくなるよう生成モデルを更新する
    - short: 評価する
      nodes: { model: check }
      notes: { update: 逸脱を抑制, model: 人も改善を確認 }
      focus: [human, model]
      callout: { value: 人の評価, label: 点数だけで判断しない }
      verdict: ○ 元のモデルから離れすぎないよう抑え、報酬の点数だけでなく人の評価でも改善を確かめる
  summary: 人の好みの選択を報酬に変え、その報酬が高くなる方向へモデルを調整するのがRLHF。報酬の過剰最適化に注意が要る。
tips:
- 報酬モデルは人の好みの近似にすぎず、高得点が正しさを保証しない。
- 元のモデルから離れすぎる更新は、文章の崩れや偏りの原因になる。
- 好みペアを直接使うDPOなど、報酬モデルを省く方法も広く使われる。
---

## 概要

**RLHF(Reinforcement Learning from Human Feedback)**は、人の好みの評価を手がかりにモデルを調整する学習方法。指示に従う・有害な出力を避けるといった、正解文を1つに決めにくい性質を教えるために使われる。事前学習と指示学習の後に置かれることが多い。

## 仕組み

- 同じ質問に対する複数の回答を人に見せ、好ましい方を選んでもらう
- 選ばれた回答に高い点が付くよう、報酬モデルを学習する
- 生成モデルは、報酬の高い回答が出やすくなる方向へ強化学習で更新される
- 元のモデルから離れすぎないよう、ずれへの罰則を入れて文章の崩れを抑える
- 報酬モデルを別に作らず、好みペアから直接生成モデルを調整する方法(DPOなど)も使われる

## 具体例

「謝罪文を書いて」という質問に、丁寧だが長い回答Aと、簡潔で要点を押さえた回答Bがあるとする。評価者がBを選ぶ記録が集まると、報酬モデルは「簡潔で要点のある謝罪文」に高い点を付けるようになり、生成モデルはその方向へ寄っていく。正解文を人が書く必要はなく、比較の判断だけを集めればよいのが利点。

## よくある誤解

- RLHFは知識を教える方法ではない。事実の正しさは事前学習や検索([RAGの基礎](/foundations/rag-basics))の側で担保する
- 報酬の点数を上げること自体が目的化すると、長くて無難なだけの回答など、報酬の抜け道を学習することがある
- 評価者の好みには偏りがあり、集めた集団の価値観がモデルに反映される

## 実装例(コード)

```python
import math

# 選ばれた回答と選ばれなかった回答の報酬の差から、好みを当てた度合いを見る
r_chosen, r_rejected = 1.2, 0.4
p = 1 / (1 + math.exp(-(r_chosen - r_rejected)))
print(round(p, 3), round(-math.log(p), 3))  # 0.69 0.371
```

## まとめ

RLHFは「どちらが好ましいか」という人の比較判断を、報酬という数値に変えてモデルへ伝える方法。好みの近似である報酬を過信せず、人の評価で最終確認することが欠かせない。
