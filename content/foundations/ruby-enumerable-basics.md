---
name: Enumerable(map/select/reduce)の基礎
category: プログラミング言語
subcategory: Ruby
summary: 配列などのコレクションを、変換・選別・集約のメソッド連鎖で処理する。eachがあればEnumerableのメソッド群が使える。
operationSteps:
- label: 元の配列を用意する
  note: 数値の配列を出発点にする
- label: selectで選別する
  note: 条件に合う要素だけを残す
- label: mapで変換する
  note: 各要素を別の値に変える
- label: reduceで集約する
  note: 要素を畳み込んで1つの値にする
- label: 結果を確認する
  note: 連鎖の最後に合計が得られる
visual:
  kind: zones
  question: "[1, 2, 3, 4]にselect・map・reduceを通すとどう変わる?"
  legend:
    - { key: keep, label: "残る要素", tone: green, mark: "残" }
    - { key: drop, label: "落ちる要素", tone: gray, mark: "落" }
    - { key: conv, label: "変換後", tone: blue, mark: "変" }
    - { key: sum, label: "集約結果", tone: violet, mark: "合" }
  zones:
    - { id: nums, label: "元の配列", note: "nums" }
    - { id: sel, label: "select後", note: "偶数だけ" }
    - { id: mapzone, label: "map後", note: "2倍" }
    - { id: red, label: "reduce後", note: "合計" }
  items:
    - { id: n1, label: "1" }
    - { id: n2, label: "2" }
    - { id: n3, label: "3" }
    - { id: n4, label: "4" }
    - { id: s2, label: "2" }
    - { id: s4, label: "4" }
    - { id: m4, label: "4" }
    - { id: m8, label: "8" }
    - { id: total, label: "12" }
  steps:
    - short: "元の配列"
      place: { n1: nums, n2: nums, n3: nums, n4: nums, s2: null, s4: null, m4: null, m8: null, total: null }
      state: { n1: keep, n2: keep, n3: keep, n4: keep }
      verdict: "出発点は1から4の配列"
    - short: "select"
      place: { s2: sel, s4: sel }
      state: { n1: drop, n3: drop, s2: keep, s4: keep }
      highlight: [n1, n3, s2, s4]
      verdict: "selectで偶数だけが残り、1と3が落ちて[2, 4]になる"
    - short: "map"
      place: { m4: mapzone, m8: mapzone }
      state: { m4: conv, m8: conv }
      highlight: [s2, s4, m4, m8]
      verdict: "mapで各要素が2倍され、2→4・4→8の[4, 8]になる"
    - short: "reduce"
      place: { total: red }
      state: { total: sum }
      highlight: [m4, m8, total]
      callout: { value: "12", label: "0+4+8" }
      verdict: "reduceで0+4+8と畳み込み、1つの合計12になる"
    - short: "結果"
      highlight: [total]
      zoneFocus: [red]
      verdict: "○ 連鎖の結果として12が得られる。元の配列は変わらない"
  summary: "selectで選び、mapで変え、reduceで畳む。連鎖で処理の流れが読める。"
tips:
- reduceの初期値を省くと先頭要素が起点になる。空配列ではnilが返る点に注意
- mapは新しい配列を返す。元の配列を変えたい場合はmap!だが破壊的変更に注意
- eachしかない自作クラスでもEnumerableをincludeすればmap等が使える
---

## 概要

`Enumerable`は、配列やハッシュなどのコレクションに共通する処理メソッド群。変換の`map`、選別の`select`、集約の`reduce`を連鎖させることで、ループと一時変数を使わずに処理の流れを書ける。

## 基礎文法

```ruby
nums = [1, 2, 3, 4]
evens = nums.select { |n| n.even? }     # [2, 4]
doubled = evens.map { |n| n * 2 }       # [4, 8]
total = doubled.reduce(0) { |sum, n| sum + n }  # 12

# 連鎖しても書ける
total = nums.select { |n| n.even? }.map { |n| n * 2 }.sum  # 12
```

他にも`reject`(条件に合わないものを残す)、`find`(最初に合う要素)、`sort_by`(キーで並べ替え)などが同じ形で使える。

## つまずきやすい点

- `reduce`の初期値を省略すると先頭要素が起点になる。空配列では`nil`が返るため、合計用途では初期値0を明示するか`sum`を使う
- `map`や`select`は新しい配列を返し、元の配列は変わらない。破壊版の`map!`は元の配列を書き換える
- 連鎖が長くなると途中経過が見えにくい。段ごとに変数へ受けるか、改行して1メソッド1行にする

## 実装例(コード)

```ruby
words = %w[apple banana kiwi]
long_words = words.select { |w| w.length >= 5 }
puts long_words.map(&:upcase).join(", ")  # APPLE, BANANA
```
