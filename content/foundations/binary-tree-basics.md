---
name: 二分木の基礎
category: IT知識
subcategory: データ構造・計算量
summary: 各ノードが最大2つの子を持つ木構造。特に「二分探索木」は検索・挿入・削除をO(log n)で行える。
operationSteps:
  - label: ルートノードの値と比較する
    note: 探している値がルートより小さいか大きいかを確認する
  - label: 左か右の子へ進む
    note: 小さければ左の子、大きければ右の子へ移動する
  - label: 到達するまで繰り返す
    note: 子ノードがなくなるか、値が一致するまで同じ比較を続ける
  - label: 見つかった位置で検索・挿入を行う
    note: この経路がO(log n)の計算量の由来になる(木がバランスしている場合)
visual:
  kind: graph
  directed: true
  question: 二分探索木で60を探すと、どの道をたどる?
  legend:
  - key: cur
    label: 比較中
    mark: ▶
    tone: pink
  - key: passed
    label: 通った
    mark: □
    tone: amber
  - key: found
    label: 見つけた
    mark: ✓
    tone: green
  nodes:
  - id: n40
    label: '40'
    x: 50
    y: 10
  - id: n20
    label: '20'
    x: 27
    y: 44
  - id: n60
    label: '60'
    x: 73
    y: 44
  - id: n10
    label: '10'
    x: 14
    y: 82
  - id: n30
    label: '30'
    x: 40
    y: 82
  - id: n50
    label: '50'
    x: 60
    y: 82
  - id: n70
    label: '70'
    x: 86
    y: 82
  edges:
  - from: n40
    to: n20
    label: 小さい
  - from: n40
    to: n60
    label: 大きい
  - from: n20
    to: n10
  - from: n20
    to: n30
  - from: n60
    to: n50
  - from: n60
    to: n70
  steps:
  - short: ルートと比較
    nodes:
      n40: cur
    notes:
      n40: 60 > 40
    focus:
    - n40
    verdict: 60はルート40より大きい
  - short: 右の子へ
    nodes:
      n40: passed
      n60: cur
    edges:
      n40>n60: cur
    notes:
      n20: 見ない
    focus:
    - n60
    verdict: 大きいので右の子60へ進む。左の20以下は見ない
  - short: 一致するまで
    nodes:
      n60: found
    notes:
      n60: 一致(2回)
    focus:
    - n60
    verdict: 60と一致。比較は2回で済んだ
  - short: 経路の意味
    nodes:
      n40: passed
      n60: found
    verdict: ○ 1段ごとに候補が半分になるのがO(log n)の由来
  summary: 左は自分より小さく右は大きい、という約束が探索を速くする。偏ると一直線になりO(n)に悪化する。
tips:
  - 整列済みデータを順に挿入すると木が偏るため、実務では自己平衡木の標準実装を使うとよい
  - 通りがけ順で走査すると昇順に取り出せる性質は、整列の代わりとして覚えておくとよい
  - 再帰で走査を書くときは、偏った木で深さが増えることを想定して上限を確かめるとよい
---

## 概要

二分木(binary tree)は、各ノードが最大2つの子ノード(左の子・右の子)を持つ木構造。その中でも「二分探索木」は、各ノードについて「左の子孫は全て自分より小さい値、右の子孫は全て自分より大きい値」というルールを保つことで、検索・挿入・削除を平均O(log n)で行えるようにしたもの。

## 基礎文法

```python
class TreeNode:
    def __init__(self, value):
        self.value = value
        self.left = None
        self.right = None

def insert(node, value):
    if node is None:
        return TreeNode(value)
    if value < node.value:
        node.left = insert(node.left, value)
    else:
        node.right = insert(node.right, value)
    return node

def search(node, value):
    if node is None or node.value == value:
        return node
    return search(node.left, value) if value < node.value else search(node.right, value)
```

## つまずきやすい点

- 挿入する値の順序によっては、木が左右にバランスよく分岐せず「一直線」に近い偏った形になることがある(既にソート済みのデータを順に挿入した場合等)。この場合、計算量はO(log n)ではなくO(n)まで悪化してしまう(連結リストと同じ状態になる)
- この偏りの問題を避けるため、実務ではAVL木や赤黒木のような「自己平衡木」(挿入・削除のたびに自動的にバランスを取り直す木構造)が使われることが多い
- 二分木の走査(全ノードを訪問する順序)には「行きがけ順」「通りがけ順」「帰りがけ順」など複数の方式があり、それぞれ結果の順序が異なる。二分探索木を「通りがけ順」で走査すると、値が昇順に並んだ結果が得られるという性質はよく利用される

## 実装例(コード)

```python
# 通りがけ順の走査: 二分探索木では昇順の結果が得られる
def inorder(node, result):
    if node is None:
        return
    inorder(node.left, result)
    result.append(node.value)
    inorder(node.right, result)
```
