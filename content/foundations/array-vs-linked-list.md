---
name: 配列と連結リストの違い
category: IT知識
subcategory: データ構造・計算量
masteryBadge: done
summary: 連続したメモリに要素を並べるか、ポインタで繋ぐか。アクセスと挿入・削除のトレードオフが正反対になる。
operationSteps:
  - label: インデックスでアクセスする
    note: "配列はO(1)で直接計算できるが、連結リストは先頭から辿るためO(n)"
  - label: 末尾に要素を追加する
    note: どちらも比較的高速に行える
  - label: 中間に要素を挿入する
    note: 配列は後ろの要素を全てずらす必要があるが、連結リストはポインタの繋ぎ替えだけで済む
  - label: メモリ上の配置を比較する
    note: 配列は連続領域でキャッシュに乗りやすく、連結リストは散らばりやすい
visual:
  kind: graph
  directed: true
  question: 5番目の要素を取り出す・真ん中に挿入する、配列と連結リストはどちらが何回触る?
  legend:
  - key: direct
    label: 直接届く
    mark: ○
    tone: green
  - key: touch
    label: 辿る・散らばる
    mark: ●
    tone: amber
  - key: shift
    label: ずらす
    mark: →
    tone: pink
  - key: plain
    label: 触らない
    mark: ・
    tone: gray
  nodes:
  - id: a0
    label: '10'
    x: 8
    y: 24
  - id: a1
    label: '20'
    x: 20
    y: 24
  - id: a2
    label: '30'
    x: 32
    y: 24
  - id: a3
    label: '40'
    x: 44
    y: 24
  - id: a4
    label: '50'
    x: 56
    y: 24
  - id: a5
    label: '60'
    x: 68
    y: 24
  - id: a6
    label: '70'
    x: 80
    y: 24
  - id: a7
    label: '80'
    x: 92
    y: 24
  - id: l0
    label: '10'
    x: 8
    y: 68
  - id: l1
    label: '20'
    x: 20
    y: 84
  - id: l2
    label: '30'
    x: 32
    y: 64
  - id: l3
    label: '40'
    x: 44
    y: 86
  - id: l4
    label: '50'
    x: 56
    y: 66
  - id: l5
    label: '60'
    x: 68
    y: 84
  - id: l6
    label: '70'
    x: 80
    y: 64
  - id: l7
    label: '80'
    x: 92
    y: 82
  edges:
  - from: l0
    to: l1
  - from: l1
    to: l2
  - from: l2
    to: l3
  - from: l3
    to: l4
  - from: l4
    to: l5
  - from: l5
    to: l6
  - from: l6
    to: l7
  steps:
  - short: 5番目にアクセス
    nodes:
      a4: direct
      l0: touch
      l1: touch
      l2: touch
      l3: touch
      l4: touch
    notes:
      a0: 配列(連続)
      l0: リスト(散らばる)
      a4: 直接
      l4: 5回目
    focus:
    - a4
    - l4
    verdict: 配列は計算で直接1回、リストは先頭から5回辿る
  - short: 末尾に追加
    nodes:
      a0: plain
      a1: plain
      a2: plain
      a3: plain
      a4: plain
      a5: plain
      a6: plain
      a7: direct
      l0: plain
      l1: plain
      l2: plain
      l3: plain
      l4: plain
      l5: plain
      l6: plain
      l7: direct
    notes:
      a7: 書くだけ
      l7: 繋ぐだけ
    focus:
    - a7
    - l7
    verdict: 末尾追加はどちらもほぼ1回で済む
  - short: 真ん中に挿入
    nodes:
      a0: plain
      a1: plain
      a2: plain
      a3: plain
      a4: shift
      a5: shift
      a6: shift
      a7: shift
      l0: plain
      l1: plain
      l2: plain
      l3: direct
      l4: direct
      l5: plain
      l6: plain
      l7: plain
    edges:
      l3>l4: direct
    notes:
      a4: 後ろをずらす
      l3: 繋ぎ替え
    focus:
    - a4
    - l3
    - l4
    verdict: 位置が分かっていればリストは繋ぎ替えだけ。位置探しは先頭から辿る分が別にかかる
  - short: メモリ配置
    nodes:
      a0: direct
      a1: direct
      a2: direct
      a3: direct
      a4: direct
      a5: direct
      a6: direct
      a7: direct
      l0: touch
      l1: touch
      l2: touch
      l3: touch
      l4: touch
      l5: touch
      l6: touch
      l7: touch
    edges:
      l0>l1: touch
      l1>l2: touch
      l2>l3: touch
      l3>l4: touch
      l4>l5: touch
      l5>l6: touch
      l6>l7: touch
    notes:
      a0: 連続
      l0: 散らばる
    verdict: ○ 配列は連続でキャッシュに乗り、リストは散らばる
  summary: 配列は連続領域に並び計算で直接届く。リストはポインタを辿る代わり、繋ぎ替えで挿入できる。
tips:
  - 迷ったらまず可変長配列(Listやvector)を選び、挿入が頻繁な具体例が出てから連結リストを検討するとよい
  - 可変長配列の末尾追加は、容量を先に確保しておくと再確保のコピーを避けられる
  - 中間挿入が多い設計では、挿入位置までの探索コストも含めて測ってから構造を決めるとよい
---

## 概要

配列は要素をメモリ上に連続して並べるデータ構造で、連結リストは各要素(ノード)が次の要素へのポインタを持つことで繋がっているデータ構造。この違いが、ランダムアクセスと挿入・削除のパフォーマンス特性を正反対にする。

## 基礎文法

- **配列**: `array[5]`のようにインデックスを指定すれば、先頭アドレス+オフセットの計算だけで即座にアクセスできる([O(1)](/foundations/big-o-basics))。一方、途中への挿入・削除は、それより後ろの要素を全てずらす必要があり[O(n)](/foundations/big-o-basics)かかる
- **連結リスト**: 先頭から順にポインタを辿らないと目的の要素にたどり着けない(O(n)のアクセス)。一方、挿入・削除は前後のポインタを繋ぎ替えるだけで済み、その位置さえ分かっていればO(1)で行える

## つまずきやすい点

- 「連結リストは挿入・削除が速い」という理論上の性質だけを見て安易に採用すると、実際の性能では配列(可変長配列、C#の`List<T>`やC++の`std::vector`)の方が速いことが多い。連結リストは各ノードがメモリ上に散らばっているためキャッシュ効率が悪く、現代のCPUではこの影響が計算量以上に大きいことがある([CPUキャッシュとメモリ階層の基礎](/foundations/cpu-memory-basics)参照)
- 可変長配列(`ArrayList`等)は、容量を超えて要素を追加する際に内部で新しい大きな配列を確保してコピーする「再確保」が発生する。この操作自体はO(n)だが、頻度が低いため平均するとO(1)とみなせる(償却計算量)
- 「挿入・削除が本当に頻繁に、しかも先頭や中間で発生する」という具体的な使用パターンが明確な場合に限り、連結リストの利点が活きる。そうでない場合はまず配列ベースの構造を検討するのが実務的

## 実装例(コード)

```python
# 配列(リスト)の中間への挿入はO(n): 後ろの要素が全てずれる
arr = [1, 2, 4, 5]
arr.insert(2, 3)  # [1, 2, 3, 4, 5]
```
