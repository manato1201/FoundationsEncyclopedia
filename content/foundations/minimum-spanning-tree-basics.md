---
name: 最小全域木の基礎
category: IT知識
subcategory: データ構造・計算量
summary: 全ての点を閉路なくつなぐ辺の集合のうち、重みの合計が最小のものを、安い辺から採用して作る。
operationSteps:
  - label: 辺を重みの小さい順に並べる
    note: A-BとC-Dが1、B-Cが2、A-Cが3、B-Dが4、A-Dが5の順
  - label: 安い辺から採用する
    note: A-BとC-Dは別々の集まりをつなぐので、両方採用する
  - label: 集まり同士をつなぐ
    note: B-Cを採用すると4点すべてが1つの集まりになる
  - label: 閉路になる辺を飛ばす
    note: 残りの辺は既につながった点同士で、足すと輪ができる
  - label: 合計を確認する
    note: 採用した辺は点の数-1本、重みの合計は4で最小
visual:
  kind: graph
  question: 全員をつなぐ最も安い配線は、どう選ぶ?
  legend:
    - { key: chosen, label: 採用した辺・点, tone: green, mark: "✓" }
    - { key: skipped, label: 閉路になるので見送り, tone: pink, mark: "×" }
    - { key: candidate, label: 検討中の辺, tone: amber, mark: "?" }
  nodes:
    - { id: A, label: A, x: 10, y: 15 }
    - { id: B, label: B, x: 90, y: 15 }
    - { id: C, label: C, x: 10, y: 85 }
    - { id: D, label: D, x: 90, y: 85 }
  edges:
    - { from: A, to: B, label: "1" }
    - { from: C, to: D, label: "1" }
    - { from: B, to: C, label: "2" }
    - { from: A, to: C, label: "3" }
    - { from: B, to: D, label: "4" }
    - { from: A, to: D, label: "5" }
  steps:
    - short: 安い順に並べる
      edges: { "A>B": candidate, "C>D": candidate }
      verdict: 重み1の辺が2本。安い順に検討するのがKruskal法
    - short: 採用する
      nodes: { A: chosen, B: chosen, C: chosen, D: chosen }
      edges: { "A>B": chosen, "C>D": chosen }
      verdict: A-BとC-Dを採用。まだ{A,B}と{C,D}の2つの集まり
    - short: 集まりをつなぐ
      edges: { "B>C": chosen }
      focus: [B, C]
      verdict: B-C(重み2)で2つの集まりがつながり、全点が1つに
    - short: 閉路を飛ばす
      edges: { "A>C": skipped, "B>D": skipped, "A>D": skipped }
      verdict: 残りの辺はどれも輪を作る。安くても採用しない
    - short: 合計を確認
      callout: { value: "1 + 1 + 2 = 4", label: 重みの合計 }
      verdict: ○ 辺は3本(点の数-1)。これが最小のつなぎ方
  summary: 安い辺から、閉路を作らないものだけ採用すると、最小全域木が得られる。
tips:
  - 閉路判定にはUnion-Findが定番。同じ集まりかどうかを高速に判定できる
  - 最小全域木は最短経路の集まりではない。全体の合計最小と個別の近さは別物
  - 同じ重みの辺が多いと答えは複数ありうる。合計の最小値は一意に決まる
---

## 概要

最小全域木(MST)は、重み付きグラフの全ての点を、閉路を作らずにつなぐ辺の集合のうち、重みの合計が最小のもの。配線や道路網など「全員をつなぐ最小コスト」の問題に現れる。

## 仕組み

- Kruskal法: 辺を重みの小さい順に見て、閉路を作らない辺だけ採用する
- 閉路になるかどうかは、両端が既に同じ集まりに属するかで判定する(Union-Findが定番)
- 採用する辺は「点の数-1」本で終わる。Prim法という、点から広げる別方式もある

```python
parent = {}

def find(x):
    parent.setdefault(x, x)
    while parent[x] != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x

edges = [(1, "A", "B"), (3, "A", "C"), (2, "B", "C"),
         (4, "B", "D"), (1, "C", "D"), (5, "A", "D")]
mst = []
for w, u, v in sorted(edges):
    if find(u) != find(v):      # 閉路にならない
        parent[find(u)] = find(v)
        mst.append((u, v, w))
print(mst, sum(w for _, _, w in mst))  # [('A','B',1), ('C','D',1), ('B','C',2)] 4
```

## つまずきやすい点

- 最小全域木の上で測った距離が、元のグラフの最短距離とは限らない。目的が違う
- 「安い辺から取る」貪欲な選び方が正しいのは、この問題に証明された性質があるから。一般の最適化で真似できない
- グラフが連結でなければ全域木は存在しない。その場合は成分ごとの最小全域森になる

## まとめ

最小全域木は「安い順に、輪を作らない辺だけ取る」という貪欲法で解ける代表例。閉路判定のUnion-Findとセットで覚えるとよい。
