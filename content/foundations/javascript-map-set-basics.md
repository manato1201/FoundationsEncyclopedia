---
name: MapとSetの基礎(JavaScript)
category: プログラミング言語
subcategory: JavaScript
summary: 任意の値をキーにできるMapと、重複を持たないSetで、オブジェクトや配列と役割を分ける。
operationSteps:
  - label: "オブジェクトをキーにする"
    note: "Mapは文字列以外のキーも持てる"
  - label: "同じキーへ上書きする"
    note: "setし直すと値が置き換わる"
  - label: "重複のある並びからSetを作る"
    note: "[1, 2, 2, 3]の重複が消える"
  - label: "大きさを確かめる"
    note: "sizeで要素数が分かる"
  - label: "配列へ戻して使う"
    note: "スプレッドでSetを配列にできる"
visual:
  kind: zones
  question: "上書きと重複の後、MapとSetの中身はどうなる?"
  legend:
    - { key: entry, label: "対応の組", tone: blue, mark: "→" }
    - { key: member, label: "集合の要素", tone: green, mark: "∈" }
    - { key: gone, label: "消える", tone: gray, mark: "×" }
  zones:
    - { id: map, label: "Map m", note: "キー→値" }
    - { id: set, label: "Set s", note: "重複なし" }
    - { id: array, label: "配列 [...s]", note: "入れた順" }
  items:
    - { id: obj, label: "{id:1} → obj-key" }
    - { id: a1, label: "\"a\" → 1" }
    - { id: a2, label: "\"a\" → 2" }
    - { id: s1, label: "1" }
    - { id: s2, label: "2" }
    - { id: s2dup, label: "2(重複)" }
    - { id: s3, label: "3" }
  steps:
    - short: "キー"
      place: { obj: map, a1: map }
      state: { obj: entry, a1: entry }
      zoneFocus: [map]
      verdict: "オブジェクトそのものをキーにできるのが、通常のオブジェクトとの違い"
    - short: "上書き"
      place: { a1: null, a2: map }
      state: { a2: entry }
      highlight: [a2]
      verdict: "同じキー\"a\"へsetし直すと、組は増えず値が1から2に置き換わる"
    - short: "Set"
      place: { s1: set, s2: set, s2dup: set, s3: set }
      state: { s1: member, s2: member, s2dup: gone, s3: member }
      zoneFocus: [set]
      verdict: "[1, 2, 2, 3]から作ると、重複した2が1つにまとまる"
    - short: "size"
      place: { s2dup: null }
      callout: { value: "m=2 / s=3", label: "size" }
      verdict: "要素数はlengthでなくsizeで読む。mは2、sは3である"
    - short: "結果"
      place: { s1: array, s2: array, s3: array }
      zoneFocus: [array]
      verdict: "○ [...s]で配列へ戻せて、入れた順序のまま[1, 2, 3]になる"
  summary: "Mapは任意のキーの対応表、Setは重複のない集合で、どちらも入れた順序を保つ。"
tips:
  - Mapのキーがオブジェクトのときは、同じ参照でgetしないと値が見つからない。
  - 重複を消すだけなら[...new Set(list)]と書き、元の順序を保ったまま得られる。
  - 所属判定は配列のincludesよりSetのhasが速いので、繰り返し調べるなら移すとよい。
---

## 概要

`Map` はキーと値の対応表で、文字列以外の値もキーにでき、入れた順序を保つ。`Set` は重複を持たない値の集合で、所属判定と重複排除に向く。どちらも要素数は `size` で読む。

## 基礎文法

```javascript
const m = new Map();
m.set({ id: 1 }, "obj-key");
m.set("a", 1);
m.set("a", 2);
const s = new Set([1, 2, 2, 3]);
console.log(m.size, m.get("a"), s.size, [...s]);
// 2 2 3 [ 1, 2, 3 ]
```

- `has` で所属、`delete` で削除、`clear` で全消去ができる
- `for (const [key, value] of m)` のように、入れた順に反復できる
- Setは `add` で足し、同じ値を足しても増えない

## つまずきやすい点

- オブジェクトをキーにした場合、見た目が同じ別のオブジェクトでは `get` できない。同じ参照が必要になる
- `m["a"]` のような添字アクセスではMapの中身は読めない。`get` と `set` を使う
- JSONへ変換するとMapやSetはそのままでは中身が残らない。配列へ変換してから渡す

## 実装例(コード)

```javascript
const counts = new Map();
for (const word of ["a", "b", "a"]) {
  counts.set(word, (counts.get(word) ?? 0) + 1);
}
console.log([...counts]); // [ [ 'a', 2 ], [ 'b', 1 ] ]
```
