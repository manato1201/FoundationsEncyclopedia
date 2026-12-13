---
name: thisの決まり方(JavaScript)
category: プログラミング言語
subcategory: JavaScript
summary: thisは定義場所でなく呼び出し方で決まり、アロー関数だけは外側のthisを引き継ぐ。
operationSteps:
  - label: "メソッドとして呼ぶ"
    note: "obj.greet()ではthisはobjになる"
  - label: "切り離して呼ぶ準備をする"
    note: "関数だけを変数へ取り出す"
  - label: "callでthisを指定する"
    note: "f.call({name})で相手を差し替える"
  - label: "アロー関数を作る"
    note: "外側のthisをそのまま引き継ぐ"
  - label: "呼び出し方で結果が変わる"
    note: "同じ関数でもthis次第で答えが違う"
visual:
  kind: graph
  directed: true
  question: "同じgreetでも、呼び出し方でthis.nameはどう変わる?"
  legend:
    - { key: active, label: "いまのthis", tone: green, mark: "指" }
    - { key: detached, label: "切り離し", tone: pink, mark: "離" }
  nodes:
    - { id: greet, label: "greet()", x: 50, y: 46 }
    - { id: obj, label: "obj", x: 14, y: 16 }
    - { id: bound, label: "bound", x: 86, y: 16, hidden: true }
    - { id: arrow, label: "t", x: 50, y: 88, hidden: true }
  edges:
    - { id: eobj, from: greet, to: obj, label: "obj.greet()" }
    - { id: ebound, from: greet, to: bound, label: "f.call(...)", hidden: true }
    - { id: earrow, from: greet, to: arrow, label: "外側のthis", hidden: true }
  steps:
    - short: "メソッド"
      nodes: { obj: active }
      edges: { eobj: active }
      notes: { greet: "this = obj", obj: "name: obj" }
      focus: [greet, obj]
      verdict: "obj.greet()では、ドットの左のobjへ矢印が向く"
    - short: "切り離す"
      nodes: { greet: detached }
      notes: { greet: "thisは未定" }
      focus: [greet]
      verdict: "関数だけを取り出すと、矢印の向きは呼び出すまで決まらない"
    - short: "call"
      nodes: { bound: active }
      edges: { ebound: active }
      notes: { greet: "this = bound", bound: "name: bound" }
      focus: [greet, bound]
      verdict: "f.call(...)で矢印を明示すると、その相手のnameが返る"
    - short: "アロー"
      nodes: { arrow: active }
      edges: { earrow: active }
      notes: { greet: "this = t", arrow: "Timerのthis" }
      focus: [greet, arrow]
      verdict: "アロー関数は自分のthisを持たず、作られた場所(Timerコンストラクタ内)のthis=tを引き継ぐ"
    - short: "結果"
      notes: { greet: "向きで決まる" }
      focus: [obj, bound, arrow]
      verdict: "○ 通常関数のthisは呼び出し方、アロー関数のthisは定義した場所で決まる"
  summary: "thisは呼び出し方で決まるのが原則で、アロー関数だけが外側のthisを固定して引き継ぐ。"
tips:
  - メソッドをコールバックへ渡すときは、アロー関数で包むかbindでthisを固定する。
  - オブジェクトのメソッドをアロー関数で書くと、thisがオブジェクトを指さなくなる。
  - thisがundefinedになるエラーを見たら、まず呼び出し方が切り離されていないか確かめる。
---

## 概要

通常関数の `this` は、関数を定義した場所ではなく、どう呼ばれたかで決まる。`obj.greet()` なら `obj`、切り離して呼べば別のものになる。アロー関数だけは例外で、定義された場所の外側の `this` を引き継ぐ。

## 基礎文法

```javascript
const obj = {
  name: "obj",
  greet() { return this.name; },
};
console.log(obj.greet());                  // obj
const f = obj.greet;
console.log(f.call({ name: "bound" }));    // bound
```

- `call` と `apply` は、その場で `this` を指定して呼ぶ
- `bind` は `this` を固定した新しい関数を返す
- アロー関数は `this` を持たず、外側の値をそのまま使う

## つまずきやすい点

- メソッドを変数へ取り出したりコールバックへ渡したりすると、`this` が外れて `undefined` へのアクセスで例外になることがある
- オブジェクトリテラルのメソッドをアロー関数で書くと、`this` はそのオブジェクトを指さない
- クラスの中でイベントハンドラを渡すときは、アロー関数のフィールドにするか `bind` する

## 実装例(コード)

```javascript
class Timer {
  constructor() {
    this.count = 0;
    this.tick = () => { this.count += 1; return this.count; };
  }
}
const t = new Timer();
const tick = t.tick;
console.log(tick()); // 1(切り離してもthisはtのまま)
console.log(tick()); // 2
```
