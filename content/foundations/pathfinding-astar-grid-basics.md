---
name: 経路探索(A*)の基礎
category: Framework
subcategory: ゲームエンジン基盤
summary: "ここまでの実コストと、ゴールまでの推定を足した評価で、次に調べる場所を選ぶ経路探索。"
operationSteps:
  - label: "スタートから候補を出す"
    note: "隣の場所について、実コストgと推定hを足したfを計算する"
  - label: "fが小さい候補を調べる"
    note: "推定が小さい側を先に調べ、そこから次の候補を出す"
  - label: "保留していた候補に戻る"
    note: "新しい候補と保留候補のfを比べ直し、小さい方から調べる"
  - label: "ゴールに到達する"
    note: "ゴールが調べる対象になった時点で、その経路が確定する"
  - label: "経路を復元する"
    note: "各場所に記録した「どこから来たか」を逆にたどる"
visual:
  kind: graph
  question: "A*は、どの候補から先に調べる?"
  legend:
    - { key: open, label: "候補(fを計算済み)", tone: amber, mark: "候" }
    - { key: closed, label: "調べ終わり", tone: gray, mark: "済" }
    - { key: path, label: "確定した経路", tone: green, mark: "道" }
  nodes:
    - { id: S, label: "S", x: 8, y: 50 }
    - { id: A, label: "A", x: 34, y: 18 }
    - { id: B, label: "B", x: 34, y: 82 }
    - { id: C, label: "C", x: 64, y: 18 }
    - { id: D, label: "D", x: 64, y: 82 }
    - { id: G, label: "G", x: 92, y: 50 }
  edges:
    - { from: S, to: A, label: "1" }
    - { from: S, to: B, label: "1" }
    - { from: A, to: C, label: "1" }
    - { from: B, to: D, label: "4" }
    - { from: C, to: G, label: "2" }
    - { from: D, to: G, label: "1" }
  steps:
    - short: "候補を出す"
      nodes: { S: closed, A: open, B: open }
      notes: { S: "g=0 f=4", A: "g=1 f=4", B: "g=1 f=3" }
      focus: [S]
      verdict: "Sの隣A・Bについて f = g + h を計算する。Bのf=3が小さい"
    - short: "Bを調べる"
      nodes: { B: closed, D: open }
      notes: { D: "g=5 f=6" }
      focus: [B]
      verdict: "推定が小さかったBを先に調べるが、先のDは f=6 と大きい"
    - short: "AとCを調べる"
      nodes: { A: closed, C: closed, G: open }
      notes: { C: "g=2 f=4", G: "g=4 f=4" }
      focus: [C]
      verdict: "保留していたA(f=4)に戻り、Cを経てゴールGが候補に入る"
    - short: "ゴール到達"
      nodes: { G: closed }
      focus: [G]
      verdict: "Gのf=4が残りの候補D(f=6)より小さいので、経路が確定する"
    - short: "経路復元"
      nodes: { S: path, A: path, C: path, G: path }
      edges: { "S>A": path, "A>C": path, "C>G": path }
      verdict: "○ 「どこから来たか」を逆にたどると S→A→C→G、合計コスト4"
  summary: "A*は f = g + h の小さい候補から調べる探索。推定hが過大評価でなく、小さいgでの更新も行うことが最短の保証になる。"
tips:
  - "推定hが実際の残りコストを超えると、最短でない経路を返すことがある"
  - "候補の管理には、fの小さい順に取り出せる優先度付きキューを使う"
  - "同じ場所へより小さいgで着いたら、記録を更新して候補に入れ直す"
---

## 概要

A*(エースター)は、スタートからゴールまでの経路を探す探索手法。調べる候補の優先順位を「ここまでの実コスト g」と「ゴールまでの推定コスト h」の合計 f = g + h で決める。ゲームではグリッドやナビメッシュ上の移動経路を求めるのに使われる。

## 仕組み

- 各候補について、スタートからの実コスト g と、ゴールまでの推定 h を持ち、f = g + h の小さい順に調べる
- 調べた場所からは隣の場所が新しい候補になり、それぞれの f が計算される
- 推定 h が「実際の残りコストを超えない」(過大評価しない)ことと、より小さい g で着いたら記録を更新して候補に入れ直すことを守れば、ゴールが候補から取り出された時点で最短経路が保証される。直線距離やマンハッタン距離がよく使われる
- 経路の復元のため、各場所に「どこから来たか」を記録しておく

## 具体例

SからA・Bへ各コスト1、AからCへ1、BからDへ4、CからGへ2、DからGへ1の地図を考える。推定hを A=3、B=2、C=2、D=1 とすると、最初はBの f=1+2=3 が小さく先に調べられるが、その先のDは f=6 と大きくなる。結局、保留していたA側からCを経てGへ進む S→A→C→G(合計4)が最短経路として確定する。推定が外れても、候補を捨てずに比べ直すことで正しい経路にたどり着く。

## よくある誤解

- 「推定が小さい方向へ進めば最短」とは限らない。A*は候補を保持して比べ直すからこそ、推定の外れを挽回できる
- 推定hを大きくしすぎると探索は速くなることがあるが、最短の保証は失われる
- hを常に0にすると、実コストだけを見るダイクストラ法と同じ動きになる

## 実装例(コード)

上の地図でのA*(Pythonで実行確認済み):

```python
import heapq

graph = {
    "S": [("A", 1), ("B", 1)],
    "A": [("S", 1), ("C", 1)],
    "B": [("S", 1), ("D", 4)],
    "C": [("A", 1), ("G", 2)],
    "D": [("B", 4), ("G", 1)],
    "G": [("C", 2), ("D", 1)],
}
h = {"S": 4, "A": 3, "B": 2, "C": 2, "D": 1, "G": 0}

def astar(start, goal):
    queue = [(h[start], 0, start, [start])]
    best = {start: 0}
    while queue:
        f, g, node, path = heapq.heappop(queue)
        if g > best.get(node, 10**9):
            continue
        if node == goal:
            return path, g
        for nxt, cost in graph[node]:
            ng = g + cost
            if ng < best.get(nxt, 10**9):
                best[nxt] = ng
                heapq.heappush(queue, (ng + h[nxt], ng, nxt, path + [nxt]))

print(astar("S", "G"))  # (['S', 'A', 'C', 'G'], 4)
```

## まとめ

A*は f = g + h で候補の優先順位を決める探索。推定が過大評価でないことと、より小さいgでの更新を行うことが、最短経路の保証の条件になる。
