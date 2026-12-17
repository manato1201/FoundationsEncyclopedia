---
name: ジェネリクスと変位
category: プログラミング言語
subcategory: Kotlin
summary: Box<T>のように型引数で中身の型を指定する。outとinで、読み専用・書き専用の安全な受け渡しを表す変位が特徴。
operationSteps:
  - label: "型パラメータを宣言する"
    note: "class Box<T> の形。上限は T : Number"
  - label: "型引数で具体化する"
    note: "Box<String>は文字列専用になる"
  - label: "型付きで取り出す"
    note: "キャストなしでStringとして使える"
  - label: "outで読み専用にする"
    note: "Box<out Any>として安全に読める"
  - label: "誤りはコンパイル時に弾く"
    note: "inは書き専用の変位として対になる"
visual:
  kind: trace
  language: kotlin
  question: "Box<String>の中身は、型を保ったままどう取り出せる?"
  panes: [vars, output]
  code: |-
    class Box<T>(val value: T)
    val textBox = Box("Aoi")
    val name: String = textBox.value
    val boxes: List<Box<out Any>> = listOf(textBox)
    println(name)
    println(boxes[0].value)
  vars:
    - { id: textBox, label: "textBox" }
    - { id: name, label: "name" }
    - { id: boxes, label: "boxes" }
  steps:
    - { line: 1, set: { textBox: "Box<T>を定義" }, short: "宣言", verdict: "Tは後から決まる型の置き場所。中身の型を後付けできる" }
    - { line: 2, set: { textBox: "Box<String>(\"Aoi\")" }, short: "具体化", verdict: "初期値からT=Stringと推論され、文字列専用の箱になる" }
    - { line: 3, set: { name: "\"Aoi\"" }, short: "取り出し", verdict: "○ valueはStringとして取り出せ、キャストが不要" }
    - { line: 4, set: { boxes: "List<Box<out Any>>" }, short: "outで読む", verdict: "outを付けると、Box<String>をBox<out Any>として読める" }
    - { line: 6, output: "Aoi\nAoi", short: "表示", verdict: "○ 型が合わない代入はコンパイル時に弾かれ、正しい取り出しだけが実行される" }
  summary: "型引数で中身の型を約束し、out(読む)・in(書く)の変位で安全な受け渡しの向きを表す。"
tips:
  - "読み専用ならout、書き専用ならin。両方するなら変位を付けない"
  - "List<out E>のように、Kotlinの読み取り専用コレクションは共変になっている"
  - "実行時に型を判定したい場合はinline関数のreified型パラメータを検討する"
---

## 概要

ジェネリクスは、クラスや関数に型パラメータ`T`を持たせ、使う側が`Box<String>`のように具体的な型を指定する仕組み。型ごとに同じクラスを複製せずに済み、中身の型の誤りをコンパイル時に検出できる。

Kotlinの特徴は変位(variance)を`out`と`in`で明示できること。`out`は「取り出すだけ(生産側)」、`in`は「入れるだけ(消費側)」を表し、安全な範囲で型の受け渡しを広げる。

## 基礎文法

```kotlin
class Box<T>(val value: T)

val textBox = Box("Aoi")        // Box<String>と推論される
val name: String = textBox.value // キャスト不要
// val numBox: Box<Int> = textBox // 型が違うのでコンパイルエラー

fun <T : Number> twice(x: T): Double = x.toDouble() * 2 // 上限を指定
```

```kotlin
interface Producer<out T> { fun next(): T }   // 読むだけ: 共変
interface Consumer<in T> { fun put(x: T) }    // 書くだけ: 反変
```

## よくある誤解

- `Box<String>`は`Box<Any>`の部分型ではない。変位を指定しない型パラメータは不変で、そのままでは代入できない
- `out`を付けた型パラメータは、戻り値の位置には使えるが引数の位置には使えない。読む専用という約束のためである

## つまずきやすい点

- JVM上では型引数の情報は実行時に消える(型消去)。`x is Box<String>`のような判定は書けず、`Box<*>`(スター投影)で「何かの箱」と表す
- 実行時にも型が必要な場面では、`inline`関数の`reified`型パラメータを使う方法がある(型引数が呼び出し側へ展開されるため判定に使える)
- 変位は宣言場所(`class Box<out T>`)でも使用場所(`Box<out Any>`)でも指定できる

## 実装例(コード)

```kotlin
class Box<T>(val value: T)

fun main() {
    val textBox = Box("Aoi")
    val boxes: List<Box<out Any>> = listOf(textBox, Box(42))
    for (box in boxes) {
        println(box.value) // Aoi と 42
    }
}
```

## まとめ

型引数で中身の型を約束し、`out`(読む)・`in`(書く)の変位で安全な受け渡しの向きを表すのがKotlinのジェネリクス。
