---
name: "平衡二分探索木の基礎"
category: IT知識
subcategory: "データ構造・計算量"
summary: "挿入や削除のたびに木の高さの偏りを直し、探索をO(log n)に保つ二分探索木。AVL木や赤黒木が代表例で、回転操作で形を整える。"
operationSteps:
  - label: "10を挿入する"
  - label: "20を右の子として挿入する"
  - label: "30を挿入し、右へ偏った鎖になる"
  - label: "回転で20を根にし、偏りを直す" 
visual:
  kind: graph
  question: "右へ偏った鎖は、回転でどう整う?"
  legend:
    - { key: cur, label: "いま入れた", tone: blue, mark: "今" }
    - { key: skewed, label: "偏った鎖（高さ3）", tone: pink, mark: "偏" }
    - { key: balanced, label: "回転後（高さ2）", tone: green, mark: "整" }
    - { key: before, label: "回転前", tone: gray, mark: "前" }
  nodes:
    - { id: a10, label: "10", x: 10, y: 14, hidden: true }
    - { id: a20, label: "20", x: 23, y: 50, hidden: true }
    - { id: a30, label: "30", x: 36, y: 86, hidden: true }
    - { id: b20, label: "20", x: 72, y: 14, hidden: true }
    - { id: b10, label: "10", x: 57, y: 72, hidden: true }
    - { id: b30, label: "30", x: 87, y: 72, hidden: true }
  edges:
    - { from: a10, to: a20 }
    - { from: a20, to: a30 }
    - { from: b20, to: b10 }
    - { from: b20, to: b30 }
  steps:
    - short: "10を挿入"
      nodes: { a10: cur }
      notes: { a10: "根" }
      focus: [a10]
      verdict: "最初は10だけが根（左が回転前の木）"
    - short: "20を挿入"
      nodes: { a20: cur }
      edges: { "a10>a20": cur }
      notes: { a20: "10の右の子" }
      focus: [a20]
      verdict: "20は10より大きいので、右下へ付く"
    - short: "30で鎖に"
      nodes: { a10: skewed, a20: skewed, a30: skewed }
      edges: { "a10>a20": skewed, "a20>a30": skewed }
      notes: { a30: "さらに右の子・高さ3" }
      focus: [a30]
      callout: { value: "高さ3", label: "斜めの鎖" }
      verdict: "右へ右へと伸びた斜めの鎖。探索が遅くなる"
    - short: "左回転"
      nodes: { a10: before, a20: before, a30: before, b20: balanced, b10: balanced, b30: balanced }
      edges: { "a10>a20": before, "a20>a30": before, "b20>b10": balanced, "b20>b30": balanced }
      notes: { a10: "回転前", b20: "根", b10: "左の子", b30: "右の子" }
      focus: [b20]
      callout: { value: "高さ2", label: "左回転の後（右）" }
      verdict: "○ 左回転で20が根に上がり、左右に子が付いた整った木になる"
  summary: "偏りを回転で直し続けることで、木の高さをlog n程度に保つ。"
tips:
  - "整列済みデータを順に挿入すると、平衡化なしでは鎖状に偏る"
  - "探索だけでなく挿入・削除もO(log n)に保たれるのが平衡木の価値"
  - "実装は複雑なため、通常は標準ライブラリの順序付き集合やマップを使う"
---

## 概要

二分探索木は、左の子に小さい値、右の子に大きい値を置くことで探索を速くする構造だが、挿入順序によっては一方向へ偏って鎖状になり、探索がO(n)に退化する。平衡二分探索木は、挿入・削除のたびに偏りを検出して形を直し、木の高さをO(log n)程度に保つ。AVL木と赤黒木が代表例。

## 仕組み

- 各節点で左右の部分木の高さの差などを監視し、許容範囲を超えたら回転操作で形を組み替える
- 図の例では、10・20・30と昇順に挿入して右へ偏った木を、左回転で20を根とする形へ直している
- 回転は二分探索木の大小関係を壊さずに高さだけを変える操作で、定数時間で行える
- AVL木は高さの差を厳密に保ち、赤黒木は色付けの規則で緩やかに保つ。どちらも探索・挿入・削除がO(log n)

## つまずきやすい点

- 平衡化の目的は探索の最悪ケースを防ぐこと。ランダムな挿入順序なら通常の二分探索木でも平均的には偏りにくいが、整列済み入力では確実に退化する
- ハッシュ表と違い、平衡木はキーの順序を保つため、「x以上の最小のキー」や範囲の列挙といった操作ができる
- 自前実装は回転のケース分けが多くバグが出やすい。実務では標準ライブラリの順序付き集合・マップ(C++のstd::map、JavaのTreeMap等)を使う

## 実装例(コード)

```python
# 回転前後の形を、探索の比較回数で比べる説明用の例
# 鎖状: 10 -> 20 -> 30。30を探すのに3回比較する
# 回転後: 20が根で、子が10と30。30を探すのに2回で済む

def search_steps(tree, target):
    # tree は (値, 左, 右) のタプル。比較回数を返す
    steps = 0
    node = tree
    while node is not None:
        steps += 1
        value, left, right = node
        if target == value:
            return steps
        node = left if target < value else right
    return steps

skewed = (10, None, (20, None, (30, None, None)))
balanced = (20, (10, None, None), (30, None, None))
print(search_steps(skewed, 30))    # 3
print(search_steps(balanced, 30))  # 2
```

要素数が増えるほど、鎖状の高さnと平衡木の高さlog nの差は大きく開く。
