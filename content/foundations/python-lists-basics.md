---
name: リスト(配列に相当)の基礎
category: プログラミング言語
subcategory: Python
masteryBadge: done
summary: Pythonには固定長の「配列」型が言語標準にはなく、可変長のlistが配列の役割を担う。
operationSteps:
  - label: リストを作る
    note: scores = [90, 80, 70] のように、値を並べて作る
  - label: appendで末尾に足す
    note: 可変長なので、後から要素を増やせる
  - label: 書き換えとinsert
    note: scores[0] = 100 で書き換え、insertで途中へ差し込む
  - label: removeで値を消す
    note: 値を指定して削除し、後ろが前に詰まる
  - label: スライスで一部を取り出す
    note: scores[1:3] はコピーを新しく作る
visual:
  colLabel: インデックス
  cols:
    - '0'
    - '1'
    - '2'
    - '3'
    - '4'
  kind: grid
  legend:
    - key: val
      label: 要素
      mark: 値
      tone: blue
    - key: new
      label: 増えた・変わった
      mark: 新
      tone: green
    - key: gone
      label: 消えた
      mark: 消
      tone: pink
    - key: copy
      label: スライスのコピー
      mark: 写
      tone: amber
  question: append・insert・remove・スライスで、scores はどう変わる?
  rowLabel: リスト
  rows:
    - scores
    - sliced
  steps:
    - cells:
        0,0: val
        0,1: val
        0,2: val
      short: 作る
      values:
        0,0: '90'
        0,1: '80'
        0,2: '70'
      verdict: scores = [90, 80, 70]。インデックスは0始まりで長さは3
    - cells:
        0,3: new
      focus:
        - 0,3
      short: append
      values:
        0,3: '60'
      verdict: append(60) で末尾に増え、[90, 80, 70, 60] の長さ4になる
    - cells:
        0,0: new
        0,1: new
        0,2: val
        0,3: val
        0,4: val
      focus:
        - 0,0
        - 0,1
      short: 書き換え・insert
      values:
        0,0: '100'
        0,1: '95'
        0,2: '80'
        0,3: '70'
        0,4: '60'
      verdict: scores[0] = 100 と insert(1, 95) で [100, 95, 80, 70, 60] になる
    - cells:
        0,4: gone
      focus:
        - 0,4
      short: remove
      values:
        0,0: '100'
        0,1: '95'
        0,2: '80'
        0,3: '70'
        0,4: 60→消
      verdict: remove(60) は値を指定して消し、[100, 95, 80, 70] の長さ4に戻る
    - cells:
        0,4: val
        1,0: copy
        1,1: copy
      focus:
        - 1,0
        - 1,1
      short: スライス
      values:
        0,4: ''
        1,0: '95'
        1,1: '80'
      verdict: ○ scores[1:3] は [95, 80] のコピー（浅いコピー）。sliced の要素を差し替えても scores には影響しない
  summary: list は可変長で、append・insert・remove で伸縮し、インデックスで読み書きする。スライスは参照ではなくコピーを作る。
tips:
  - 末尾への追加はappend、途中への挿入はinsertと、増やす場所で使い分ける。
  - スライスはコピーなので、変更を元のリストへ反映したいときは scores[1:3] = sliced のようにスライス代入する。
  - 型が混ざっても実行時まで気づけないことがあるので、要素の型は入れる側でそろえておく。
---

## 概要

C#やC++にある「サイズ固定の配列」型は、Pythonの標準的な書き方には登場しない。代わりに`list`という可変長のコレクション型が、[配列の基礎(C#)](/foundations/csharp-arrays-basics)が担う役割の多くを引き受けている。要素の型を混在させることもできる、動的型付け言語らしい柔軟性を持つ。

## 基礎文法

```python
scores = [90, 80, 70]     # リストの作成
scores.append(60)          # 末尾に要素を追加(可変長)
scores[0] = 100             # インデックスでの書き換え(0始まり)
scores.insert(1, 95)        # 途中への挿入
scores.remove(60)           # 値を指定して削除

length = len(scores)        # 要素数の取得
sliced = scores[1:3]        # スライス: インデックス1から3の手前まで
```

## つまずきやすい点

- Pythonの`list`は[配列と連結リストの違い](/foundations/array-vs-linked-list)でいう「配列」に近い実装(内部的には可変長配列)だが、任意の型を混在させられる点でC#の`List<T>`(単一の型`T`に固定)とは異なる。柔軟な反面、意図しない型が紛れ込んでも実行時までエラーに気づけないことがある
- スライス(`scores[1:3]`)は元のリストのコピーを新しく作る。元のリストへの参照(ビュー)ではないため、スライスした結果を変更しても元のリストには影響しない、という点はC++の`std::span`のような「参照ビュー」とは異なる挙動
- 本当に数値だけを大量に扱う場合、`list`よりも`array`モジュールや`numpy`配列の方が、メモリ効率・計算速度の面で有利なことが多い。`list`はあらゆる型を格納できる柔軟性の代償として、単純な数値配列としては効率が良くない

## 実装例(コード)

```python
# リスト内包表記との組み合わせ(既存のリストから新しいリストを作る)
scores = [90, 80, 70, 60]
passing = [s for s in scores if s >= 70]  # [90, 80, 70]
```
