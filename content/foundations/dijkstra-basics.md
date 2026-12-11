---
name: "ダイクストラ法の基礎"
category: IT知識
subcategory: "データ構造・計算量"
summary: "辺に重み(距離)があるグラフで、出発点から各点への最短の距離を求める方法。"
claim: "ダイクストラ法は、出発点に近い点から順に、最短の距離を確定させていく。"
operationSteps:
  - label: "出発点の距離を0にする"
    note: "出発点の距離を0、ほかの点を無限大(未確定)にして始める"
  - label: "距離が最小の未確定の点を選ぶ"
    note: "優先度付きキューから、いま一番近い点を取り出す"
  - label: "その点の距離を確定する"
    note: "取り出した点の距離が、最短として確定する"
  - label: "隣の点の距離を更新する"
    note: "その点を経由したほうが短ければ、隣の点の距離を書き換える"
  - label: "すべて確定するまで繰り返す"
    note: "優先度付きキューが空になるまで続ける。計算量はO((V+E) log V)が目安"
quiz:
  - question: "ダイクストラ法が正しく動くための条件はどれか"
    choices:
      - "辺の重みが負でないこと"
      - "グラフが木であること"
      - "点の数が偶数であること"
    answer: 0
    explanation: "負の重みの辺があると、確定した距離があとから短くなる場合があり、前提が崩れる。"
visual:
  edges:
    - from: A
      label: '2'
      to: B
    - from: A
      label: '5'
      to: C
    - from: B
      label: '1'
      to: C
    - from: B
      label: '4'
      to: D
    - from: C
      label: '1'
      to: D
    - from: D
      label: '3'
      to: E
    - from: B
      label: '9'
      to: E
  kind: graph
  legend:
    - key: cur
      label: 確定させる点
      mark: ▶
      tone: pink
    - key: done
      label: 距離が確定
      mark: ✓
      tone: green
    - key: cand
      label: 候補の距離
      mark: □
      tone: amber
    - key: path
      label: 最短路の辺
      mark: —
      tone: blue
  nodes:
    - id: A
      label: A
      x: 8
      'y': 50
    - id: B
      label: B
      x: 38
      'y': 15
    - id: C
      label: C
      x: 38
      'y': 85
    - id: D
      label: D
      x: 68
      'y': 50
    - id: E
      label: E
      x: 92
      'y': 50
  question: Aから各点への最短距離は、どの順に確定する?
  steps:
    - focus:
        - A
      nodes:
        A: cur
      notes:
        A: '0'
      short: Aを0にする
      verdict: 出発点Aの距離は0、他は未確定
    - focus:
        - B
      nodes:
        A: done
        B: cand
        C: cand
      notes:
        B: '2'
        C: '5'
      short: 最小を選ぶ
      verdict: Aの隣はB=2、C=5。最小のBを選ぶ
    - focus:
        - C
      nodes:
        B: done
        C: cand
        D: cand
        E: cand
      notes:
        C: '3'
        D: '6'
        E: '11'
      short: Bを確定
      verdict: B経由でCが5→3に短縮。次はC=3
    - focus:
        - D
      nodes:
        C: done
        D: cand
      notes:
        D: '4'
      short: 隣を更新
      verdict: C経由でDが6→4に短縮。次はD=4
    - edges:
        A>B: path
        B>C: path
        C>D: path
        D>E: path
      focus:
        - E
      nodes:
        D: done
        E: done
      notes:
        E: '7'
      short: 全部確定
      verdict: ○ EはA→B→C→D→Eで7。近い順に確定した
  summary: 未確定の中で距離が最小の点を確定していく。辺の重みが負だと前提が崩れる。
tips:
  - 辺の重みに負の値が混ざる問題では使わず、ベルマンフォード法など別の方法を選ぶとよい
  - 経路そのものが必要なら、距離と一緒に直前の点も記録しておくとよい
  - 優先度付きキューを使い、古い候補を取り出したら読み飛ばす形にすると実装が素直になる
---

## 概要

**ダイクストラ法**は、辺に**負でない重み**(距離や時間)があるグラフで、出発点から各点までの最短の距離を求めるアルゴリズム。道路の経路探索の基本になる。優先度付きキュー(ヒープ)で、次に確定する点を効率よく選ぶ。

## 基礎文法

| 方法 | 辺の重み | 用途 |
| --- | --- | --- |
| 幅優先探索 | すべて同じ(辺の数) | 辺の数で最短 |
| ダイクストラ法 | 負でない | 重み付きの最短経路 |
| ベルマンフォード法 | 負もよい | 負の辺があるとき |

## つまずきやすい点

- 辺の重みに**負の値**があると、正しく動かない。負の辺があるときは、別の方法を使う
- 優先度付きキューを使わない単純な実装は、点の数の2乗の時間がかかる
- 最短の経路そのものがほしいときは、各点の「直前の点」も記録しておく

## 実装例(コード)

```python
import heapq

def dijkstra(graph, start):
    dist = {start: 0}
    heap = [(0, start)]
    while heap:
        d, node = heapq.heappop(heap)
        if d > dist.get(node, float('inf')):
            continue
        for nxt, w in graph[node]:
            nd = d + w
            if nd < dist.get(nxt, float('inf')):
                dist[nxt] = nd
                heapq.heappush(heap, (nd, nxt))
    return dist
```
