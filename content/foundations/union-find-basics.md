---
name: "Union-Find(素集合データ構造)の基礎"
category: IT知識
subcategory: "データ構造・計算量"
summary: "要素を「同じグループか」で管理する。グループの合体と判定を、ほぼ一定の時間で行える。"
claim: "Union-Findは、グループの合体と、同じグループかの判定を、すばやく行う。"
operationSteps:
  - label: "最初は全員が自分だけのグループ"
    note: "各要素の親を、自分自身にして始める"
  - label: "findで代表を調べる"
    note: "親をたどっていき、そのグループの代表(根)を見つける"
  - label: "unionでグループを合体する"
    note: "2つの要素の代表を求め、片方の代表を、もう片方の下につなぐ"
  - label: "経路を圧縮する"
    note: "findの途中でたどった要素を、直接、代表につなぎ替えると、次からの探索が速くなる"
  - label: "同じグループかを判定する"
    note: "2つの要素の代表が同じなら、同じグループ"
quiz:
  - question: "Union-Findで「同じグループか」を判定する方法はどれか"
    choices:
      - "2つの要素の代表が同じかを比べる"
      - "全要素を1つずつ比べる"
      - "ランダムに選ぶ"
    answer: 0
    explanation: "findで代表を求め、一致すれば同じグループ。"
visual:
  items:
    - id: e0
      label: 要素 0
    - id: e1
      label: 要素 1
    - id: e2
      label: 要素 2
    - id: e3
      label: 要素 3
    - id: e4
      label: 要素 4
    - id: e5
      label: 要素 5
  kind: tree
  legend:
    - key: root
      label: 代表(根)
      mark: ✓
      tone: green
    - key: cur
      label: 調べ中
      mark: ▶
      tone: pink
    - key: member
      label: メンバー
      tone: gray
      mark: ・
  mode: tree
  question: 0〜5を合体していくと、代表はどう決まる?
  steps:
    - short: 全員が単独
      state:
        e0: root
        e1: root
        e2: root
        e3: root
        e4: root
        e5: root
      verdict: 最初は全員が自分だけのグループで、自分が代表
      values:
        e0: 自分
        e1: 自分
        e2: 自分
        e3: 自分
        e4: 自分
        e5: 自分
    - focus:
        - e1
        - e3
      parent:
        e1: e0
        e3: e2
      short: unionで合体
      state:
        e0: root
        e1: cur
        e2: root
        e3: cur
        e4: root
        e5: root
      verdict: union(0,1)とunion(2,3)で、代表は0と2になる
      values:
        e0: 自分
        e1: '0'
        e2: 自分
        e3: '2'
        e4: 自分
        e5: 自分
    - focus:
        - e2
      parent:
        e2: e0
        e5: e4
      short: さらに合体
      state:
        e0: root
        e1: member
        e2: cur
        e3: member
        e4: root
        e5: cur
      verdict: 代表2を0の下に繋ぎ、{0,1,2,3}が1つのグループに。union(4,5)で4と5も合体する
      values:
        e0: 自分
        e1: '0'
        e2: '0'
        e3: '2'
        e4: 自分
        e5: '4'
    - focus:
        - e3
      parent:
        e3: e0
      short: 経路圧縮
      state:
        e0: root
        e1: member
        e2: member
        e3: cur
        e4: root
        e5: member
      verdict: find(3)の途中で3を直接0に繋ぎ替え、次から速い
      values:
        e0: 自分
        e1: '0'
        e2: '0'
        e3: '0'
        e4: 自分
        e5: '4'
    - focus:
        - e1
        - e3
        - e5
      short: 同じか判定
      state:
        e0: root
        e1: cur
        e2: member
        e3: cur
        e4: root
        e5: cur
      verdict: ○ 1と3は代表0で同じ、5は代表4で別グループ
      values:
        e0: 自分
        e1: '0'
        e2: '0'
        e3: '0'
        e4: 自分
        e5: '4'
  summary: 代表が同じかどうかで判定し、合体は代表同士を繋ぐだけ。分割は基本的にできない。
  valueLabel: 親
tips:
  - 経路圧縮と小さい木を大きい木へ繋ぐ工夫を両方入れると、ほぼ定数時間で使える
  - 代表の値は合体のたびに変わるため、代表そのものに意味を持たせないよう注意するとよい
  - グループを分割する操作はできないため、分割が要る問題では別の方法を選ぶとよい
---

## 概要

**Union-Find**(素集合データ構造)は、要素をグループに分けて管理する。「この2つは同じグループか」の判定(find)と、「2つのグループを1つにする」操作(union)を、非常に速く行える。ネットワークのつながりや、閉路の検出に使う。

## 基礎文法

| 操作 | 意味 |
| --- | --- |
| find(x) | xの属するグループの代表を返す |
| union(a, b) | aとbのグループを合体する |
| 経路圧縮 | findのときに、親のつなぎ方を短くする工夫 |

## つまずきやすい点

- 経路圧縮と、小さい木を大きい木につなぐ工夫(サイズ・ランクによる併合)を組み合わせると、ほぼ定数の時間になる
- グループを分割する操作は、基本的にできない。合体だけを扱う
- 代表は、合体のたびに変わる場合がある。代表の値そのものに意味を持たせない

## 実装例(コード)

```python
parent = list(range(10))

def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]  # 経路を圧縮する
        x = parent[x]
    return x

def union(a, b):
    parent[find(b)] = find(a)
```
