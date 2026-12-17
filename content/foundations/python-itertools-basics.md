---
name: itertoolsで反復を組み立てる
category: プログラミング言語
subcategory: Python
summary: "無限列・連結・累積・組み合わせなど、反復の部品を遅延評価で組み合わせる標準ライブラリ。"
operationSteps:
  - label: "countで無限列を作る"
    note: "終わりが無いので、そのままでは回し切れない"
  - label: "isliceで必要な分だけ取る"
    note: "先頭から指定個数で打ち切る"
  - label: "chainで列をつなぐ"
    note: "複数の反復可能を1本の流れとして扱う"
  - label: "accumulateで累積する"
    note: "途中までの合計を順に返す"
  - label: "combinationsで組み合わせる"
    note: "順序を区別しない選び方を列挙する"
visual:
  kind: trace
  question: "無限に続くcountを、どうやって3個で止める?"
  language: python
  code: |
    from itertools import accumulate, chain, combinations
    from itertools import count, islice

    print(list(islice(count(10, 5), 3)))
    print(list(chain([1, 2], "ab")))
    print(list(accumulate([1, 2, 3, 4])))
    print(list(combinations("abc", 2)))
  vars:
    - { id: src, label: "count(10, 5)" }
    - { id: taken, label: "isliceで取った分" }
    - { id: rest, label: "そのほかの結果" }
  panes: [vars, output]
  steps:
    - short: "無限列"
      line: 4
      set: { src: "10, 15, 20, 25, ... (終わりなし)" }
      verdict: "countは10から5ずつ増え続け、単独では回し切れない"
    - short: "打ち切る"
      line: 4
      set: { taken: "[10, 15, 20]" }
      output: "[10, 15, 20]"
      verdict: "isliceが先頭3個だけを取り、残りは作らない"
    - short: "つなぐ"
      line: 5
      set: { rest: "[1, 2, 'a', 'b']" }
      output: "[1, 2, 'a', 'b']"
      verdict: "chainはリストと文字列を1本の流れとして順に返す"
    - short: "累積"
      line: 6
      set: { rest: "[1, 3, 6, 10]" }
      output: "[1, 3, 6, 10]"
      verdict: "accumulateは途中までの合計1、1+2、1+2+3…を返す"
    - short: "組み合わせ"
      line: 7
      set: { rest: "[('a','b'), ('a','c'), ('b','c')]" }
      output: "[('a', 'b'), ('a', 'c'), ('b', 'c')]"
      verdict: "○ combinationsは順序を区別せず、('b','a')は出さない"
  summary: "itertoolsは遅延評価の部品集で、無限列もisliceなどで打ち切って使える。"
tips:
  - "groupbyの前にキーで並べ替える。並べ替えなしでは同じキーが離れて現れるたび別グループになる。"
  - "無限列をlist()に渡さない。isliceで個数を区切るか、条件で止める形にしてから取り出す。"
  - "組み合わせや直積は個数が急増するので、要素数を先に見積もり、全部作らず順に処理する。"
---

## 概要

`itertools`は、反復処理の部品を集めた標準ライブラリ。多くの関数は結果を一度に作らず、要求された分だけを順に返すイテレータを返す(遅延評価)。そのため、無限に続く列や、巨大な組み合わせでも、必要な分だけを取り出して処理できる。

## 基礎文法

```python
from itertools import accumulate, chain, combinations, count, islice

print(list(islice(count(10, 5), 3)))   # [10, 15, 20]
print(list(chain([1, 2], "ab")))       # [1, 2, 'a', 'b']
print(list(accumulate([1, 2, 3, 4])))  # [1, 3, 6, 10]
print(list(combinations("abc", 2)))    # [('a','b'), ('a','c'), ('b','c')]
```

- `count(start, step)`は終わりの無い等差数列、`cycle`は列の繰り返し、`repeat`は同じ値の繰り返し
- `permutations`は順序を区別する並べ替え、`product`は直積(入れ子ループの置き換え)
- 結果はイテレータなので、表示や再利用が要るときだけ`list()`で実体化する

## 実装例(コード)

```python
from itertools import groupby

data = [("a", 1), ("b", 2), ("a", 3)]
data.sort(key=lambda x: x[0])  # groupbyの前にキーで並べ替える
for key, group in groupby(data, key=lambda x: x[0]):
    print(key, [v for _, v in group])
# a [1, 3]
# b [2]
```

## よくある誤解

- `groupby`は全体を集約しない。並べ替えずに使うと、同じキーが離れて現れるたびに別グループになる。また、次のグループへ進むと前のグループのイテレータは読み切れなくなる
- `list(count())`のように無限列を実体化しようとすると終わらない。`islice`で個数を区切るか、条件で止める
- イテレータは一度しか回せない。`chain`などの結果を2回使うなら、作り直すかリスト化する

## まとめ

`itertools`は「列を作る・つなぐ・区切る・組み合わせる」を遅延評価の部品として提供する。無限列と打ち切り、並べ替えと`groupby`のように、組み合わせ方を覚えるとループの手書きが減る。
