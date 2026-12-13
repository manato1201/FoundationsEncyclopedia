---
name: クラスの基礎(JavaScript)
category: プログラミング言語
subcategory: JavaScript
summary: class構文でコンストラクタとメソッドをまとめ、#でプライベートフィールドを持つ書き方。
operationSteps:
  - label: "classを定義する"
    note: "#countはクラス外から触れない"
  - label: "メソッドを書く"
    note: "incが#countを増やして返す"
  - label: "newでインスタンスを作る"
    note: "コンストラクタが走り、初期値が入る"
  - label: "メソッドを呼ぶ"
    note: "呼ぶたびに自分の#countが増える"
  - label: "2回目も呼ぶ"
    note: "#countは2になる。c.#countと外から書くのは構文エラー"
visual:
  kind: graph
  directed: true
  question: "inc()を2回呼ぶと何が返り、#countは外から読める?"
  legend:
    - { key: open, label: "外から触れる", tone: green, mark: "開" }
    - { key: hidden, label: "壁の内側", tone: pink, mark: "隠" }
    - { key: ng, label: "構文エラー", tone: amber, mark: "×" }
  nodes:
    - { id: c, label: "c", x: 12, y: 50, hidden: true }
    - { id: inc, label: "inc()", x: 50, y: 82 }
    - { id: cnt, label: "#count", x: 86, y: 22 }
  edges:
    - { from: c, to: inc, label: "呼ぶ" }
    - { from: inc, to: cnt, label: "+1して返す" }
    - { from: c, to: cnt, label: "直接は×", hidden: true }
  steps:
    - { short: "定義", nodes: { inc: open, cnt: hidden }, notes: { inc: "窓口", cnt: "= 0" }, focus: [cnt], verdict: "#countは壁の内側に置かれる。初期値は0" }
    - { short: "メソッド", edges: { "inc>cnt": open }, focus: [inc], verdict: "incだけが窓口で、自分の#countを1増やして返す" }
    - { short: "生成", nodes: { c: open }, edges: { "c>inc": open }, notes: { c: "new Counter()" }, focus: [c], verdict: "newでcができ、#countは0から始まる" }
    - { short: "呼ぶ", notes: { cnt: "= 1" }, focus: [inc, cnt], callout: { value: "返り値 1" }, verdict: "1回目のinc()で壁の内側が1になり、1が返る" }
    - { short: "2回目", notes: { cnt: "= 2" }, edges: { "c>cnt": ng }, focus: [c, cnt], callout: { value: "返り値 2" }, verdict: "○ 2回目は2が返る。c.#countと外から書くのは構文エラー" }
  summary: "classは状態とメソッドをまとめ、#付きフィールドで内部の状態を外から隠す。"
tips:
  - "#で始まるフィールドはクラス内専用で、_countのような慣習だけの名前とは保証が違う。"
  - メソッドを切り離して渡すとthisが外れるので、必要なときはアロー関数で包む。
  - 継承より合成で済む場面では、extendsを増やさず部品として持たせるとよい。
---

## 概要

`class` は、プロトタイプ継承の上に置かれた構文で、コンストラクタ・メソッド・フィールドを1か所にまとめて書ける。`#` で始まるプライベートフィールドは、クラス外からアクセスできないことが言語で保証される。

## 基礎文法

```javascript
class Counter {
  #count = 0;
  inc() {
    this.#count += 1;
    return this.#count;
  }
}
const c = new Counter();
console.log(c.inc()); // 1
console.log(c.inc()); // 2
```

- 初期化処理は `constructor(...)` に書き、`new` のときに実行される
- `extends` で継承し、`super(...)` で親のコンストラクタを呼ぶ
- `static` を付けると、インスタンスでなくクラス自体のメソッドになる

## つまずきやすい点

- `new` を付け忘れて `Counter()` と呼ぶと例外になる
- メソッドだけを取り出して呼ぶと `this` が外れ、`#count` へ触れなくなる
- `_count` のような下線付きの名前は慣習にすぎず、外から普通に読めてしまう。隠したいなら `#` を使う

## 実装例(コード)

```javascript
class Point {
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }
  distance() {
    return Math.hypot(this.x, this.y);
  }
}
console.log(new Point(3, 4).distance()); // 5
```
