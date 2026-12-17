---
name: トポロジカルソートの基礎
category: IT知識
subcategory: データ構造・計算量
summary: 依存関係の矢印に逆らわない実行順序を、入次数が0の点から取り除いていくことで求める。
operationSteps:
  - label: 依存関係を矢印で表す
    note: lintとcompileが終わらないとtestへ、testが終わらないとpackageへ進めない
  - label: 入次数を数える
    note: 各点へ入ってくる矢印の本数を数える。0の点は今すぐ実行できる
  - label: 入次数0を取り出す
    note: lintとcompileは依存がないので、先に実行できる
  - label: 矢印を消して更新する
    note: 実行済みの点から出る矢印を消すと、次の点の入次数が減る
  - label: 最後まで並べる
    note: 全点を並べ終えたら依存に逆らわない順序の完成。残れば循環がある
visual:
  kind: graph
  directed: true
  question: 依存に逆らわない実行順序は、どう決まる?
  legend:
    - { key: ready, label: 今すぐ実行できる, tone: amber, mark: "0" }
    - { key: done, label: 実行済み, tone: green, mark: "✓" }
    - { key: waiting, label: 依存待ち, tone: gray, mark: "待" }
  nodes:
    - { id: lint, label: lint, x: 8, y: 15 }
    - { id: compile, label: compile, x: 8, y: 85 }
    - { id: test, label: test, x: 52, y: 50 }
    - { id: package, label: package, x: 92, y: 50 }
  edges:
    - { from: lint, to: test }
    - { from: compile, to: test }
    - { from: compile, to: package }
    - { from: test, to: package }
  steps:
    - short: 矢印で表す
      nodes: { lint: waiting, compile: waiting, test: waiting, package: waiting }
      notes: { lint: "入0", compile: "入0", test: "入2", package: "入2" }
      verdict: 矢印は「先に終わるべき」向き。testは2つ待ち、packageも2つ待ち
    - short: 入次数を数える
      nodes: { lint: ready, compile: ready }
      focus: [lint, compile]
      verdict: 入次数0のlintとcompileは、依存なしで今すぐ実行できる
    - short: 取り出す
      nodes: { lint: done, compile: done }
      notes: { test: "入0", package: "入1" }
      verdict: 2つを実行するとtestへの矢印が消え、testの入次数が0になる
    - short: 矢印を消す
      nodes: { test: ready }
      focus: [test]
      verdict: testが実行可能に。packageはtest待ちで入次数1のまま
    - short: 並べ終える
      nodes: { test: done, package: done }
      notes: { package: "入0" }
      callout: { value: "lint→compile→test→package", label: 実行順序の一例 }
      verdict: ○ 全点を並べ終えた。途中で止まれば循環依存がある証拠
  summary: 入次数0を取り除き続けることで、依存に逆らわない順序が得られ、循環も検出できる。
tips:
  - 順序は一意ではない。入次数0が複数あれば、どれを先にしても正しい順序になる
  - 途中で入次数0がなくなったら循環がある。依存の輪を解く必要がある
  - ビルドやタスク実行、表計算の再計算順序など、依存解決の場面で広く使われる
---

## 概要

トポロジカルソートは、依存関係のある作業を「依存先が必ず先に来る」順序に並べる方法。ビルドのタスク順序や、モジュールの読み込み順序の決定に使われる。

## 仕組み

- 依存関係を有向グラフで表す。矢印は「先に終わるべき点→後の点」の向き
- 各点の入次数(入ってくる矢印の本数)を数え、0の点から順に取り出して並べる
- 取り出した点から出る矢印を消し、行き先の入次数を減らす(Kahnのアルゴリズム)
- 全点を並べ終えられなければ、グラフに循環(依存の輪)がある

```python
from collections import defaultdict, deque

nodes = ["lint", "compile", "test", "package"]
edges = [("lint", "test"), ("compile", "test"),
         ("compile", "package"), ("test", "package")]
graph = defaultdict(list)
indeg = {x: 0 for x in nodes}
for u, v in edges:
    graph[u].append(v)
    indeg[v] += 1

queue = deque([x for x in nodes if indeg[x] == 0])
order = []
while queue:
    u = queue.popleft()
    order.append(u)
    for v in graph[u]:
        indeg[v] -= 1
        if indeg[v] == 0:
            queue.append(v)
print(order)  # ['lint', 'compile', 'test', 'package']
```

## つまずきやすい点

- 答えの順序は1つとは限らない。依存のない作業同士は入れ替えても正しい
- 循環があるグラフでは順序が作れない。並べ残しが出たら、依存の輪を探す合図
- 矢印の向きを逆に定義する流儀もある。使う前に向きの約束を確認する

## まとめ

入次数0を取り除き続ける単純な手順で、依存順序の決定と循環検出の両方ができる。依存解決の基本道具。
