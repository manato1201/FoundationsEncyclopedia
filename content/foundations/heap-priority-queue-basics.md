---
name: ヒープと優先度付きキュー
category: IT知識
subcategory: データ構造・計算量
summary: 一番優先度の高い要素を、素早く取り出せるデータ構造。追加も取り出しもO(log n)。
claim: "ヒープは、最小(または最大)の要素をいつでも先頭に保つ。"
operationSteps:
  - label: 要素を追加する
    note: 木の末尾に追加する
  - label: 親と比べて、必要なら入れ替える
    note: 最小ヒープでは、親より小さければ入れ替えて、上へ動かす(上向きの整理)
  - label: 先頭は常に最小になる
    note: 根(先頭)を見るだけなら、O(1)で最小の要素が分かる
  - label: 先頭を取り出す
    note: 根を取り出し、末尾の要素を根に置いて、下へ向けて整理し直す
  - label: 次の最小が先頭に来る
    note: 追加も取り出しも、木の高さに比例するO(log n)で行える
quiz:
  - question: "最小ヒープで、最小の要素を見るだけの計算量はどれか"
    choices:
      - "O(1)"
      - "O(log n)"
      - "O(n)"
    answer: 0
    explanation: "最小の要素は、常に根(先頭)にあるので、見るだけなら定数時間で済む。"
visual:
  items:
    - id: v2
      label: '2'
    - id: v5
      label: '5'
      parent: v2
    - id: v4
      label: '4'
      parent: v2
    - id: v9
      label: '9'
      parent: v5
    - hidden: true
      id: v1
      label: '1'
      parent: v5
  kind: tree
  legend:
    - key: cur
      label: 移動中
      mark: ▶
      tone: pink
    - key: root
      label: 先頭(最小)
      mark: ✓
      tone: green
  mode: tree
  question: 最小ヒープに1を追加し、先頭を取り出すと木はどう変わる?
  steps:
    - focus:
        - v1
      reveal:
        - v1
      short: 末尾に追加
      state:
        v1: cur
        v2: root
      verdict: 1を木の末尾、5の子として追加する
    - focus:
        - v1
      parent:
        v1: v2
        v5: v1
      short: 親と入れ替え
      verdict: 親5より小さいので入れ替え、さらに親2とも入れ替わる
    - focus:
        - v1
      parent:
        v1: null
        v2: v1
      short: 先頭は最小
      state:
        v1: root
        v2: cur
      verdict: 1が根に来た。見るだけならO(1)
    - focus:
        - v9
      parent:
        v1: v5
        v2: v9
        v4: v9
        v5: v2
        v9: null
      short: 先頭を取り出す
      state:
        v1: cur
        v9: cur
      verdict: 1を取り出し、末尾の9を根に置く
    - focus:
        - v2
      parent:
        v2: null
        v4: v2
        v5: v9
        v9: v2
      short: 下へ整理
      state:
        v1: cur
        v2: root
        v9: cur
      verdict: ○ 9を小さい子2と入れ替え、次の最小2が先頭に来る
  summary: 親が子より小さい約束だけを保つ。全体は整列していないので、2番目の位置は決まっていない。
tips:
  - 全体が整列しているわけではないため、2番目以降の順序を前提にしないよう注意するとよい
  - 特定の要素を探すのはO(n)かかるため、検索が多い用途では別の構造を併用するとよい
  - 最大ヒープが要るときは、符号を反転して入れるなど言語の標準仕様を確認して使うとよい
---

## 概要

**優先度付きキュー**は、「優先度が一番高い要素を、先に取り出す」入れ物。これを効率よく実現するデータ構造が**ヒープ**(二分ヒープ)。ダイクストラ法のような最短経路の探索や、タスクの優先順位の管理に使われる。

## 基礎文法

最小ヒープでは、すべての親が、子より小さいか等しい。配列で表せる。

| 操作 | 計算量 |
| --- | --- |
| 先頭(最小)を見る | O(1) |
| 追加 | O(log n) |
| 先頭を取り出す | O(log n) |
| 全体を並べ替えた状態にする(ソート済み配列) | O(n log n) |

## つまずきやすい点

- ヒープは、先頭だけが最小と保証される。全体が整列しているわけではないので、2番目に小さい要素の位置は決まっていない
- 特定の要素を探すのは、O(n)かかる。探すことが多いなら、別のデータ構造を使う
- 言語によって、標準のヒープは最小ヒープのみの場合がある(Pythonの `heapq` など)。最大ヒープにしたいときは、符号を反転するなどの工夫をする

## 実装例(コード)

```python
import heapq

heap = []
for value in [5, 1, 4, 2]:
    heapq.heappush(heap, value)   # 追加 O(log n)

print(heapq.heappop(heap))  # 1(最小の要素)
print(heapq.heappop(heap))  # 2
```
