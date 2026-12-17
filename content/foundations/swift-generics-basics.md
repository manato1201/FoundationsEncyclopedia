---
name: ジェネリクス
category: プログラミング言語
subcategory: Swift
summary: 型パラメータTで、型ごとに同じ関数や型を複製せずに済む。制約で使える型の範囲を指定する。
operationSteps:
  - label: "型パラメータを宣言する"
    note: "func swapValues<T> の形。制約は T: Equatable"
  - label: "Intの値を用意する"
    note: "呼び出しでTが推論される"
  - label: "Intで入れ替える"
    note: "T=Intとして同じ関数が働く"
  - label: "Stringでも同じ関数を使う"
    note: "型ごとに複製しなくて済む"
  - label: "型安全を確認する"
    note: "違う型の混入はコンパイルエラー"
visual:
  kind: trace
  language: swift
  question: "swapValuesはIntとStringの両方で、どう型を保つ?"
  panes: [vars, output]
  code: |-
    func swapValues<T>(_ a: inout T, _ b: inout T) {
        let tmp = a; a = b; b = tmp
    }
    var x = 1, y = 2
    swapValues(&x, &y)
    var s = "A", t = "B"
    swapValues(&s, &t)
    print(x, y, s, t)
  vars:
    - { id: x, label: "x" }
    - { id: y, label: "y" }
    - { id: s, label: "s" }
    - { id: t, label: "t" }
  steps:
    - { line: 1, set: { x: "Tは未確定" }, short: "宣言", verdict: "Tは後から決まる型の置き場所。aとbは同じ型であることが約束される" }
    - { line: 4, set: { x: "1", y: "2" }, short: "Intで呼ぶ準備", verdict: "Intの変数を2つ用意する" }
    - { line: 5, set: { x: "2", y: "1" }, short: "入れ替え", verdict: "○ 引数からT=Intと決まり、xとyが入れ替わる" }
    - { line: 7, set: { s: "\"B\"", t: "\"A\"" }, short: "Stringでも", verdict: "○ 同じ関数がT=Stringでも働く。複製は不要" }
    - { line: 8, output: "2 1 B A", short: "確認", verdict: "○ IntとStringを混ぜて渡すとコンパイルエラーになる" }
  summary: "型パラメータで処理を共通化しつつ、型の約束はコンパイル時に守られる。制約で使える型を絞れる。"
tips:
  - "制約は必要な分だけ付ける。Equatableが要る場面でだけT: Equatableと書く"
  - "ArrayやDictionary自体がジェネリクスで、要素型が型引数になっている"
  - "プロトコルのassociatedtypeは、型側で決まる型パラメータに相当する"
---

## 概要

ジェネリクスは、関数や型に型パラメータ`T`を持たせ、使う側の型に合わせて具体化する仕組み。`Int`用と`String`用に同じ関数を複製せずに済み、それでいて型の誤りはコンパイル時に検出される。`Array<Int>`や`Dictionary<String, Int>`自体もジェネリクスでできている。

## 基礎文法

```swift
func swapValues<T>(_ a: inout T, _ b: inout T) {
    let tmp = a
    a = b
    b = tmp
}

var x = 1, y = 2
swapValues(&x, &y) // TはIntと推論される

struct Stack<Element> {
    private var items: [Element] = []
    mutating func push(_ item: Element) { items.append(item) }
    mutating func pop() -> Element? { items.popLast() }
}
```

制約を付けると、その制約を満たす型だけを受け付け、制約が保証する操作を使えるようになる。

```swift
func contains<T: Equatable>(_ array: [T], _ target: T) -> Bool {
    array.contains(target) // ==で比べられることが保証されている
}
```

## よくある誤解

- `T`は「何でも入る型」ではない。呼び出しごとに1つの具体的な型に決まり、`a`と`b`が同じ型であることが保証される
- 制約のない`T`に対しては、等号比較や四則演算のような操作は使えない。必要な操作は制約で宣言する

## つまずきやすい点

- 制約を付けすぎると使える型が狭くなる。必要な能力だけを制約にする
- プロトコルでは型パラメータの代わりに`associatedtype`を使い、準拠する型側で具体的な型を決める
- 型推論できない場面では、変数の型注釈などで型を明示する必要がある

## 実装例(コード)

```swift
struct Stack<Element> {
    private var items: [Element] = []
    mutating func push(_ item: Element) { items.append(item) }
    mutating func pop() -> Element? { items.popLast() }
}

var stack = Stack<String>()
stack.push("Aoi")
stack.push("Ren")
print(stack.pop() ?? "空") // Ren
// stack.push(42) はString専用なのでコンパイルエラー
```

## まとめ

型パラメータで処理を共通化し、制約で使える型の範囲を指定する。型安全を保ったまま複製を減らせるのがジェネリクス。
