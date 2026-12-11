---
name: リスト内包表記
category: プログラミング言語
subcategory: Python
masteryBadge: next
summary: for文とif文を1行に凝縮してリストを構築するPythonの構文糖衣。可読性と速度を両立させやすい。
operationSteps:
  - label: "元になるイテラブルを用意する"
    note: "リストやrangeなどを用意する"
  - label: "for部分で要素を取り出す"
    note: "[式 for 変数 in 元] の形"
  - label: "if部分で絞り込む"
    note: "条件に合う要素だけを、対象にする"
  - label: "式で値を変換する"
    note: "各要素から、新しい値を作る"
  - label: "新しいリストができる"
    note: "1行で、結果のリストを作る"
visual:
  colLabel: 要素の位置
  cols:
    - '0'
    - '1'
    - '2'
    - '3'
  kind: grid
  legend:
    - key: src
      label: 元の語
      mark: 元
      tone: gray
    - key: take
      label: 条件を満たす
      mark: 残
      tone: blue
    - key: drop
      label: 条件で落ちる
      mark: 落
      tone: pink
    - key: done
      label: 変換後の値
      mark: 済
      tone: green
  question: '[w.lower() for w in words if len(w) > 4] で、どの語が残る?'
  rowLabel: 段階
  rows:
    - words
    - len>4
    - 結果
  steps:
    - cells:
        0,0: src
        0,1: src
        0,2: src
        0,3: src
      short: 元を用意
      values:
        0,0: Sort
        0,1: Search
        0,2: Tree
        0,3: Graph
      verdict: 元のリスト words は Sort・Search・Tree・Graph の4語
    - cells:
        0,0: take
        0,1: take
        0,2: take
        0,3: take
      focus:
        - 0,0
        - 0,1
        - 0,2
        - 0,3
      short: forで取り出す
      verdict: for w in words で4語を1つずつ取り出す
    - cells:
        1,0: drop
        1,1: take
        1,2: drop
        1,3: take
      short: ifで絞る
      values:
        1,0: 4字×
        1,1: 6字○
        1,2: 4字×
        1,3: 5字○
      verdict: len(w) > 4 を満たすのは Search(6字)と Graph(5字)だけ
    - cells:
        2,1: done
        2,3: done
      focus:
        - 2,1
        - 2,3
      short: 式で変換
      values:
        2,1: search
        2,3: graph
      verdict: 残った語に w.lower() がかかり、小文字の search と graph になる
    - cells:
        2,0: done
        2,1: done
      clear: false
      short: 新しいリスト
      values:
        2,0: search
        2,1: graph
        2,3: ''
      verdict: ○ 結果は ["search", "graph"]。絞り込みと変換を1行で書けた
  summary: 内包表記は [式 for 変数 in 元 if 条件] の順に読む。取り出す・絞る・変換する、の3役が1行に並ぶ。
tips:
  - forが3段以上に重なる内包表記は、通常のforループに戻して読み直せるか確かめる。
  - 内包表記の中では副作用を起こさず、値の変換と絞り込みだけに用途を限る。
  - 巨大なデータでは[]を()に変えたジェネレータ式にし、全部をメモリに作らないようにする。
---

## 概要

リスト内包表記(list comprehension)は、既存のイテラブルから新しいリストを1行で構築するPython独自の構文。`for`ループで`append`を繰り返すよりも簡潔で、CPython内部の最適化により実行速度も速いことが多い。

## 基礎文法

```python
squares = [x * x for x in range(10)]
evens = [x for x in range(20) if x % 2 == 0]
pairs = [(x, y) for x in range(3) for y in range(3) if x != y]
```

- `[式 for 変数 in イテラブル]` が基本形
- 末尾に `if 条件` を足すと絞り込みができる
- 辞書版(`{k: v for ...}`)・集合版(`{x for ...}`)・ジェネレータ版(`(x for ...)`)も同じ発想で書ける

## つまずきやすい点

- ネストが深くなる(2重・3重のfor)と可読性が急激に落ちる。3段以上は通常のforループに戻した方がよいことが多い
- 内包表記の中で副作用(状態変更)を起こすコードを書くと意図が読み取りにくくなる。値の変換・絞り込みに用途を限定するのが安全
- 巨大なデータに対しては`[...]`のリスト内包表記ではなく`(...)`のジェネレータ式を使うことでメモリを節約できる

## 実装例(コード)

```python
words = ["Sort", "Search", "Tree", "Graph"]
lowered_long = [w.lower() for w in words if len(w) > 4]
# ["sort", "search", "graph"]
```
