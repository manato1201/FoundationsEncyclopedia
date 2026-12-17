---
name: 貪欲法の基礎
category: IT知識
subcategory: データ構造・計算量
summary: その場で最良の選択を繰り返す方法。区間スケジューリングのように、選び方に根拠がある問題では最適解になる。
operationSteps:
  - label: 終了時刻の早い順に並べる
    note: 活動を終わる時刻で並べ替えると、早く空くものから検討できる
  - label: 最初に終わる活動を選ぶ
    note: 1時から3時の活動を選ぶと、残りの時間を最も多く残せる
  - label: 重なる活動を飛ばす
    note: 2時から4時は選んだ活動と重なるので飛ばし、3時から5時を選ぶ
  - label: 同じ規則で続ける
    note: 5時から7時を選び、6時から8時は重なるので飛ばす
  - label: 最後まで選び終える
    note: 7時から9時も選べて、合計4つの活動が最大数になる
visual:
  kind: timeline
  question: 重ならない活動を最大何個選べる?
  duration: 9
  tick: 1
  unit: 時
  tracks:
    - { id: cand, label: 候補A, tone: gray }
    - { id: cand2, label: 候補B, tone: gray }
    - { id: chosen, label: 採用, tone: green }
  spans:
    - { id: a1, from: 1, to: 3, label: "1-3", track: cand, tone: gray, hidden: true }
    - { id: a2, from: 2, to: 4, label: "2-4", track: cand2, tone: gray, hidden: true }
    - { id: a3, from: 3, to: 5, label: "3-5", track: cand, tone: gray, hidden: true }
    - { id: a4, from: 5, to: 7, label: "5-7", track: cand2, tone: gray, hidden: true }
    - { id: a5, from: 6, to: 8, label: "6-8", track: cand, tone: gray, hidden: true }
    - { id: a6, from: 7, to: 9, label: "7-9", track: cand2, tone: gray, hidden: true }
    - { id: c1, from: 1, to: 3, label: "1-3", track: chosen, tone: green, hidden: true }
    - { id: c3, from: 3, to: 5, label: "3-5", track: chosen, tone: green, hidden: true }
    - { id: c4, from: 5, to: 7, label: "5-7", track: chosen, tone: green, hidden: true }
    - { id: c6, from: 7, to: 9, label: "7-9", track: chosen, tone: green, hidden: true }
  steps:
    - short: 終了順に並べる
      playhead: 0
      reveal: [a1, a2, a3, a4, a5, a6]
      verdict: 開始ではなく終了時刻で並べるのが、この問題の勘所
    - short: 最初を選ぶ
      playhead: 3
      reveal: [c1]
      focus: [c1]
      verdict: 最も早く終わる1-3を選ぶ。残り時間が最大になる
    - short: 重なりを飛ばす
      playhead: 5
      reveal: [c3]
      focus: [a2, c3]
      verdict: 2-4は重なるので飛ばし、3-5を選ぶ
    - short: 同じ規則で
      playhead: 7
      reveal: [c4]
      focus: [a5, c4]
      verdict: 5-7を選び、重なる6-8を飛ばす
    - short: 選び終える
      playhead: 9
      reveal: [c6]
      callout: { value: "4個", label: 選べた活動 }
      verdict: ○ 7-9も選べて合計4個。これが最大数になる
  summary: 終了時刻の早い順に、重ならないものを選ぶ貪欲法が、この問題では最適解になる。
tips:
  - 貪欲法が最適になるかは問題ごとに証明が要る。反例がないか必ず疑う
  - コイン問題のように、額面次第で貪欲法が最適でなくなる例を覚えておくとよい
  - 並べ替えの基準(終了時刻か開始時刻か)が成否を分ける。基準の根拠を言語化する
---

## 概要

貪欲法は、将来を先読みせず「その場で最良の選択」を繰り返す方法。単純で速いが、最適解になるかどうかは問題の性質次第。区間スケジューリング(重ならない活動を最大数選ぶ)は、貪欲法が最適になる代表例。

## 仕組み

- 活動を終了時刻の早い順に並べる
- 直前に選んだ活動と重ならないものを、順に選んでいく
- 最も早く終わる活動を選ぶと残り時間が最大になるため、損をしないことが示せる

```python
activities = [(1, 3), (2, 4), (3, 5), (5, 7), (6, 8), (7, 9)]
chosen = []
last_end = -10**9
for start, end in sorted(activities, key=lambda x: x[1]):
    if start >= last_end:
        chosen.append((start, end))
        last_end = end
print(chosen)  # [(1, 3), (3, 5), (5, 7), (7, 9)]
```

## つまずきやすい点

- 「短い活動から選ぶ」「早く始まる順」では最適にならないことがある。基準選びが本質
- 0-1ナップサック問題のように、貪欲法では最適にならず動的計画法が要る問題も多い
- 思いついた貪欲法は、小さな反例を手で探してから採用する習慣が大切

## まとめ

貪欲法は「局所的な最良が全体の最適につながる」性質がある問題でのみ正しい。その性質を見抜くことが、使いこなしの核心。
