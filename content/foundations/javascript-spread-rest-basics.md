---
name: スプレッドとレストの基礎(JavaScript)
category: プログラミング言語
subcategory: JavaScript
summary: "...で展開するスプレッドと、残りを集めるレスト。コピーは浅い点に注意する。"
operationSteps:
  - label: "オブジェクトを展開してコピーする"
    note: "{ ...orig }で新しいオブジェクトを作る"
  - label: "1段目を書き換える"
    note: "copy.aの変更はorig.aへ影響しない"
  - label: "入れ子を書き換える"
    note: "入れ子は共有され、origにも変更が見える"
  - label: "結果を確認する"
    note: "表示は1と99で、浅いコピーだと分かる"
  - label: "レストと展開を使い分ける"
    note: "...numsは集約、Math.max(...list)は展開"
visual:
  kind: graph
  question: "コピー側を書き換えると、元のorigはどこまで変わる?"
  directed: true
  legend:
    - { key: own, label: "別々に持つ", tone: blue, mark: "別" }
    - { key: shared, label: "同じ実体を共有", tone: pink, mark: "共" }
    - { key: rest, label: "レスト・展開", tone: green, mark: "…" }
  nodes:
    - { id: orig, label: "orig", x: 12, y: 22 }
    - { id: copy, label: "copy", x: 12, y: 78 }
    - { id: aorig, label: "a(orig)", x: 48, y: 8 }
    - { id: acopy, label: "a(copy)", x: 48, y: 92 }
    - { id: nested, label: "nested", x: 55, y: 50 }
    - { id: nums, label: "...nums", x: 88, y: 22, hidden: true }
    - { id: list, label: "...[4,9,2]", x: 88, y: 78, hidden: true }
  edges:
    - { from: orig, to: aorig }
    - { from: copy, to: acopy }
    - { from: orig, to: nested }
    - { from: copy, to: nested }
  steps:
    - short: "コピー"
      nodes: { orig: own, copy: own, aorig: own, acopy: own, nested: shared }
      edges: { "orig>nested": shared, "copy>nested": shared }
      notes: { aorig: "a=1", acopy: "a=1", nested: "b=2(1つだけ)" }
      focus: [nested]
      verdict: "{ ...orig }で新しいオブジェクトができるが、nestedへの矢印は同じ実体を指す"
    - short: "浅い"
      notes: { acopy: "a=9" }
      focus: [acopy, aorig]
      verdict: "copy.a=9は別々に持つ値の書き換えで、orig.a=1へ影響しない"
    - short: "共有"
      notes: { nested: "b=99" }
      focus: [nested, orig, copy]
      callout: { value: "b=99", label: "両方から見える" }
      verdict: "入れ子は1つの実体を共有するので、copy.nested.b=99がorigにも見える"
    - short: "結果"
      notes: { orig: "a=1, b=99" }
      focus: [orig]
      verdict: "○ 表示は1と99。コピーは1段目だけの浅いコピーである"
    - short: "レスト"
      nodes: { nums: rest, list: rest }
      notes: { nums: "[1,2,3]→合計6", list: "展開→最大9" }
      focus: [nums, list]
      verdict: "引数側の...numsは集約、呼び出し側の...[4, 9, 2]は展開になる"
  summary: "スプレッドは展開、レストは集約。オブジェクトのコピーは入れ子を共有する浅いコピーである。"
tips:
  - 入れ子まで分けたいときはstructuredCloneを使い、浅いコピーで済ませない。
  - 後ろに書いたプロパティが勝つので、既定値の上書きは{ ...defaults, ...opts }の順にする。
  - レスト引数は最後に1つだけ置け、後ろに別の引数を続けることはできない。
---

## 概要

`...` は書く場所で意味が変わる。オブジェクトや配列の中、呼び出しの引数では展開(スプレッド)、関数の引数や分割代入では残りの集約(レスト)になる。展開によるコピーは1段目だけの浅いコピーである。

## 基礎文法

```javascript
const orig = { a: 1, nested: { b: 2 } };
const copy = { ...orig };
copy.a = 9;
copy.nested.b = 99;
console.log(orig.a, orig.nested.b); // 1 99

function sum(...nums) {
  return nums.reduce((x, y) => x + y, 0);
}
console.log(sum(1, 2, 3), Math.max(...[4, 9, 2])); // 6 9
```

- 配列の連結は `[...a, ...b]`、要素の追加は `[...list, item]` と書ける
- 同じ名前のプロパティは、後ろに書いたものが勝つ
- レスト引数は本物の配列になるため、`map` や `reduce` がそのまま使える

## つまずきやすい点

- 浅いコピーでは入れ子のオブジェクトが共有され、片方の変更がもう片方に見える。深く分けたいときは `structuredClone` を使う
- 展開の順序を逆にすると、既定値が指定値を上書きしてしまう
- レスト引数は最後に1つだけ置ける。途中に置くと構文エラーになる

## 実装例(コード)

```javascript
const defaults = { theme: "light", size: 14 };
const opts = { size: 16 };
const config = { ...defaults, ...opts };
console.log(config); // { theme: 'light', size: 16 }
```
