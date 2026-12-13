---
name: 集合(set)とタプル(tuple)の基礎(Python)
category: プログラミング言語
subcategory: Python
summary: 順序を保って変更できないタプルと、重複を持たず所属判定が速い集合の使い分け。
operationSteps:
  - label: "同じ値の並びから作る"
    note: "(1, 2, 2)と{1, 2, 2}で比べる"
  - label: "重複の扱いを見る"
    note: "タプルは残し、集合は1つにまとめる"
  - label: "変更できるか試す"
    note: "タプルへの代入はTypeErrorになる"
  - label: "要素を足す"
    note: "集合はaddで後から増やせる"
  - label: "所属を確かめる"
    note: "inによる判定は集合が得意"
visual:
  kind: grid
  question: (1, 2, 2)と{1, 2, 2}は、重複と変更をどう扱う?
  legend:
  - key: keep
    label: 保持
    tone: cyan
    mark: 保
  - key: dup
    label: 重複
    tone: pink
    mark: 重
  - key: empty
    label: 消えた
    tone: gray
    mark: ×
  - key: added
    label: 追加
    tone: green
    mark: +
  rows:
  - タプル (1, 2, 2)
  - 集合 {1, 2, 2}
  cols:
  - 位置0
  - 位置1
  - 位置2
  - add後
  rowLabel: 入れ物
  colLabel: マス
  initial:
  - - '1'
    - '2'
    - '2'
    - —
  - - '1'
    - '2'
    - ×
    - —
  steps:
  - short: 作る
    cells:
      0,0: keep
      0,1: keep
      0,2: keep
      1,0: keep
      1,1: keep
      1,2: empty
    focus:
    - 0,2
    - 1,2
    verdict: 同じ並びから作っても、集合は重複の2のマスが消えて2要素になる
  - short: 重複
    cells:
      0,1: dup
      0,2: dup
    focus:
    - 0,1
    - 0,2
    - 1,1
    verdict: タプルは2が2マスに残り、集合は同じ値が1マスだけ
  - short: 変更
    focus:
    - 0,0
    - 1,0
    verdict: タプルへの代入はTypeError。集合はaddやremoveで変更できる
  - short: 追加
    cells:
      1,3: added
    values:
      1,3: '3'
    focus:
    - 1,3
    - 0,3
    verdict: 集合はadd(3)でその場で増える。タプルは新しいものを作り直す
  - short: 所属
    cells:
      1,1: added
    focus:
    - 1,1
    verdict: ○ 順序と不変性はタプル、重複排除と所属判定は集合が向く
  summary: タプルは順序のある不変の並び、集合は重複のない所属判定のための入れ物である。
tips:
  - 辞書のキーに使いたい並びはタプルにする。ただし中身も全てハッシュ可能な場合に限る。
  - 重複を消した後に順序も保ちたいときは、dict.fromkeysで元の順に戻せる。
  - 集合の表示順に意味はないので、順序が要る出力ではsortedで並べ直す。
---

## 概要

タプルは順序を持ち、作った後に変更できない並び。集合(set)は重複を持たず、順序にも意味がなく、`in` による所属判定が速い。どちらもリストとは役割が違う。

## 基礎文法

```python
t = (1, 2, 2)
s = {1, 2, 2}
s.add(3)
print(t, len(t))       # (1, 2, 2) 3
print(sorted(s))       # [1, 2, 3]
print(2 in s)          # True
```

- 要素1つのタプルは `(1,)` とカンマが要る。`(1)` はただの数値になる
- 空の集合は `set()` と書く。`{}` は空の辞書になる
- 集合同士は `|`(和)、`&`(積)、`-`(差)で組み合わせられる

## つまずきやすい点

- タプルへの代入 `t[0] = 9` は `TypeError` になる。ただし中身がリストなら、そのリスト自体は変更できる
- 集合の要素にはリストのような変更可能な値は入れられない(ハッシュ可能である必要がある)
- 集合の表示順は保証されない。順序に依存した出力や比較をしない

## 実装例(コード)

```python
seen = set()
unique = []
for value in [3, 1, 3, 2, 1]:
    if value not in seen:
        seen.add(value)
        unique.append(value)
print(unique)  # [3, 1, 2] と、初出の順序を保って重複が消える
```
