---
name: structとclassの違い
category: プログラミング言語
subcategory: Swift
summary: Swiftのstructは値型、classは参照型。標準ライブラリの多くの型がstructで実装されている点が特徴的。
operationSteps:
  - label: "値型か参照型かを知る"
    note: "struct は値型、class は参照型"
  - label: "代入するとコピーされる(struct)"
    note: "別の変数へ渡すと、複製される"
  - label: "代入すると参照を共有する(class)"
    note: "同じインスタンスを、複数の変数が指す"
  - label: "継承は classだけ"
    note: "継承が必要なら、class を使う"
  - label: "既定はstructを選ぶ"
    note: "共有が必要なときだけ、class にする"
visual:
  kind: zones
  question: b.xとd.xを99にすると、aとcはどうなる?
  arrows: false
  legend:
    - key: copy
      label: コピー
      tone: blue
      mark: 複
    - key: shared
      label: 共有
      tone: amber
      mark: 共
    - key: changed
      label: 99に変更
      tone: pink
      mark: 変
  zones:
    - id: a
      label: a (struct)
      note: PointStruct
    - id: b
      label: b (struct)
    - id: c
      label: c (class)
      note: PointClass
    - id: d
      label: d (class)
  items:
    - id: pa
      label: (1,1)
    - id: pb
      label: (1,1)
    - id: pc
      label: 実体(1,1)
    - id: pd
      label: 同じ実体を指す
  steps:
    - short: 値か参照か
      place:
        pa: a
        pb: b
        pc: c
        pd: d
      state:
        pa: copy
        pb: copy
        pc: shared
        pd: shared
      verdict: structは値型、classは参照型。cとdは同じ実体を指す
    - short: struct代入
      place:
        pb: b
      state:
        pb: changed
      highlight:
        - pb
      verdict: ○ b.x=99でもコピー元のaは(1,1)のまま変わらない
    - short: class代入
      place:
        pc: c
        pd: d
      state:
        pc: changed
        pd: changed
      highlight:
        - pc
        - pd
      verdict: △ d.x=99にすると、同じ実体を見るcのxも99になる(c・d両方に反映)
    - short: 継承
      zoneFocus:
        - c
        - d
      verdict: 継承が必要なときだけclassを使う。structは継承できない
    - short: 既定はstruct
      zoneFocus:
        - a
        - b
      verdict: ○ 共有が必要なときだけclassにし、既定はstructを選ぶ
  summary: structは代入で複製され、classは参照を共有する。共有が要る場面だけclass。
tips:
  - 代入後に片方を変えてもう片方が変わるか迷ったら、値型か参照型かを型の宣言で確かめる
  - classをletで宣言しても中身のvarは変えられるので、不変にしたい範囲をプロパティ側でも確かめる
  - ArrayやDictionaryは値型でも内部共有の最適化があるため、見た目の共有で値型でないと決めつけないとよい
---

## 概要

Swiftの`struct`は値型、`class`は参照型で、この区別自体は[C#のstructとclassの違い](/foundations/csharp-struct-vs-class)と同じ考え方。ただしSwiftでは`String`・`Array`・`Dictionary`といった標準ライブラリの基本的な型の多くが`struct`として実装されている点が、他の主流言語と比べて特徴的。

## 基礎文法

```swift
struct PointStruct { var x: Int; var y: Int }
class PointClass { var x: Int; var y: Int; init(x: Int, y: Int) { self.x = x; self.y = y } }

var a = PointStruct(x: 1, y: 1)
var b = a       // 値がコピーされる
b.x = 99        // aには影響しない

let c = PointClass(x: 1, y: 1)
let d = c       // 参照がコピーされる
d.x = 99        // cのxも99になる
```

## つまずきやすい点

- Swiftの`Array`や`Dictionary`は値型だが、実装上はCopy-on-Write(実際に変更が発生するまでは内部でメモリを共有し、コピーを遅延する)という最適化が行われている。値型なのに「コピーしたはずなのに一見コピーされていないように見える」挙動に戸惑うことがある
- `class`のインスタンスを`let`で宣言しても、そのインスタンスのプロパティ自体は(そのプロパティが`var`であれば)変更できる。「`let`だから完全にイミュータブル」という誤解をしやすい(参照先を再代入できないだけで、参照先の中身は変更できる)
- SwiftUIのようなフレームワークでは、値型である`struct`をView(画面)の基本単位として使う設計が推奨される。従来のオブジェクト指向UIフレームワーク(参照型のクラスでViewを表現する)に慣れていると、この設計方針の違いに最初は戸惑うことがある

## 実装例(コード)

```swift
// 値型の性質を活かした、変更のたびに新しい値を作るイミュータブルな設計
struct GameState {
    let score: Int
    let level: Int

    func withScore(_ newScore: Int) -> GameState {
        GameState(score: newScore, level: level)
    }
}
```
