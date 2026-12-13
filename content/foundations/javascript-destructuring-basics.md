---
name: 分割代入の基礎(JavaScript)
category: プログラミング言語
subcategory: JavaScript
summary: オブジェクトや配列の中身を、名前を指定して一度に変数へ取り出す書き方。
operationSteps:
  - label: "オブジェクトから名前で取り出す"
    note: "const { name } = user の形"
  - label: "別名を付ける"
    note: "age: yearsで名前を変えて受ける"
  - label: "既定値を用意する"
    note: "roleがないときはguestになる"
  - label: "配列は位置で取り出す"
    note: "先頭をfirst、残りをrestへ"
  - label: "取り出した値を使う"
    note: "元のオブジェクトは変わらない"
visual:
  kind: zones
  question: "name・years・role・first・restには何が入る?"
  arrows: false
  legend:
    - { key: src, label: "取り出し元", tone: amber, mark: "元" }
    - { key: got, label: "取り出した変数", tone: green, mark: "取" }
    - { key: unused, label: "取り出さない", tone: gray, mark: "未" }
  zones:
    - { id: user, label: "user", note: "オブジェクト" }
    - { id: vars, label: "変数", note: "取り出した先" }
    - { id: arr, label: "配列", note: "[10, 20, 30]" }
  items:
    - { id: uname, label: "name: \"Aoi\"" }
    - { id: uage, label: "age: 20" }
    - { id: ucity, label: "city: \"Kyoto\"" }
    - { id: vname, label: "name = \"Aoi\"" }
    - { id: vyears, label: "years = 20" }
    - { id: vrole, label: "role = \"guest\"" }
    - { id: a10, label: "10" }
    - { id: a20, label: "20" }
    - { id: a30, label: "30" }
    - { id: vfirst, label: "first = 10" }
    - { id: vrest, label: "rest = [20, 30]" }
  steps:
    - short: "名前で"
      place: { uname: user, uage: user, ucity: user, vname: vars, vyears: null, vrole: null, a10: arr, a20: arr, a30: arr, vfirst: null, vrest: null }
      state: { uname: src, uage: src, ucity: src, vname: got, a10: src, a20: src, a30: src }
      highlight: [uname, vname]
      verdict: "プロパティ名と同じ名前の変数へ、そのまま値が入る"
    - short: "別名"
      place: { vyears: vars }
      state: { vyears: got }
      highlight: [uage, vyears]
      verdict: "age: yearsと書くと、ageの値20をyearsという名前で受け取る"
    - short: "既定値"
      place: { vrole: vars }
      state: { vrole: got, ucity: unused }
      highlight: [vrole]
      verdict: "userにroleはない(undefined)ので、既定値のguestが入る"
    - short: "位置で"
      place: { vfirst: vars, vrest: vars }
      state: { vfirst: got, vrest: got }
      highlight: [a10, a20, a30, vfirst, vrest]
      verdict: "配列は位置で取り出し、先頭がfirst、残りの2要素がrestへ集まる"
    - short: "結果"
      highlight: [vname, vyears, vrole, vfirst, vrest, ucity]
      verdict: "○ cityのように指定しなかったプロパティは、単に取り出されないだけである"
  summary: "分割代入は名前・別名・既定値・位置を指定して、中身を一度に変数へ取り出す。"
tips:
  - 既定値は値がundefinedのときだけ効き、nullが入っているときはそのままnullになる。
  - 入れ子の分割代入は途中の値がundefinedだと例外になるので、既定値で守るとよい。
  - 関数の引数で分割代入すると、必要なプロパティが宣言の場所で読み取れる。
---

## 概要

分割代入は、オブジェクトのプロパティや配列の要素を、パターンの形で一度に変数へ取り出す構文。`user.name` のような繰り返しを減らし、必要なものだけを宣言の場所で示せる。

## 基礎文法

```javascript
const user = { name: "Aoi", age: 20, city: "Kyoto" };
const { name, age: years, role = "guest" } = user;
const [first, ...rest] = [10, 20, 30];
console.log(name, years, role, first, rest);
// Aoi 20 guest 10 [ 20, 30 ]
```

- `age: years` は別名、`role = "guest"` は既定値
- 配列では位置で取り出し、`...rest` に残りを集められる
- 変数の入れ替えは `[a, b] = [b, a]` と書ける

## つまずきやすい点

- 既定値が効くのは値が `undefined` のときだけ。`null` が入っていれば `null` のままになる
- 入れ子を取り出すとき、途中のプロパティが `undefined` だと例外になる。`const { a: { b } = {} } = obj;` のように既定値で守る
- 宣言済みの変数へ分割代入するときは、文頭の `{` がブロックと解釈されるため、全体を丸括弧で囲む

## 実装例(コード)

```javascript
function greet({ name, role = "guest" }) {
  return `${name} (${role})`;
}
console.log(greet({ name: "Aoi" }));               // Aoi (guest)
console.log(greet({ name: "Ren", role: "admin" })); // Ren (admin)
```
