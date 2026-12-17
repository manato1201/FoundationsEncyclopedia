---
name: 変数と型の基礎
category: プログラミング言語
subcategory: Kotlin
summary: valは再代入できない参照、varは再代入できる参照。型は初期値から推論され、代入時の数値変換は明示的に行う。
operationSteps:
  - label: "valで宣言する"
    note: "再代入できない参照になる"
  - label: "型が推論される"
    note: "初期値からIntやStringが決まる"
  - label: "varは再代入できる"
    note: "値が変わるものだけvarにする"
  - label: "型を明示する"
    note: "名前: 型の順で書く"
  - label: "数値変換は明示する"
    note: "toLong()などで変換する"
visual:
  kind: trace
  language: kotlin
  question: "valとvar、推論された型はどう決まる?"
  panes: [vars, output]
  code: |-
    val name = "Aoi"
    var score = 10
    score = score + 5
    val ratio: Double = 0.5
    val big: Long = score.toLong()
    println("$name $score $ratio $big")
  vars:
    - { id: name, label: "name" }
    - { id: score, label: "score" }
    - { id: ratio, label: "ratio" }
    - { id: big, label: "big" }
  steps:
    - { line: 1, set: { name: "\"Aoi\" (String)" }, short: "val", verdict: "valは再代入できない。型は初期値からStringと推論される" }
    - { line: 2, set: { score: "10 (Int)" }, short: "推論", verdict: "整数リテラルからはIntと推論される" }
    - { line: 3, set: { score: "15 (Int)" }, short: "再代入", verdict: "○ varのscoreは再代入できる。valのnameへ代入するとエラー" }
    - { line: 4, set: { ratio: "0.5 (Double)" }, short: "型を明示", verdict: "名前: 型の順で明示できる。小数リテラルはDouble" }
    - { line: 6, set: { big: "15 (Long)" }, output: "Aoi 15 0.5 15", short: "明示変換", verdict: "○ IntからLongへの暗黙変換はなく、toLong()で明示する" }
  summary: "まずval、必要なときだけvar。型は推論に任せ、代入の数値変換は明示するのがKotlinの基本形。"
tips:
  - "valは参照の再代入禁止で、中身の変更までは止めない。リストの中身は変わりうる"
  - "IntとLongの==比較や代入では型をそろえる変換が要るが、+などの演算は混在できる"
  - "コンパイル時定数はconst val。トップレベルかobject(companion object含む)の中でのみ使える"
---

## 概要

Kotlinの変数宣言は`val`(再代入できない参照)と`var`(再代入できる参照)の2種類。型は初期値から推論されることが多く、書く場合は「名前: 型」の順になる。まず`val`で宣言し、値が変わるものだけ`var`にするのが基本の姿勢である。

## 基礎文法

```kotlin
val name = "Aoi"        // Stringと推論。再代入できない
var score = 10          // Intと推論
score = 15              // varなので再代入できる
val ratio: Double = 0.5 // 型を明示
val active: Boolean = true
```

主な基本型は`Int`・`Long`・`Double`・`Float`・`Boolean`・`Char`・`String`。Javaと違い、これらもクラスとして扱われ、メソッドを呼べる(例: `score.toString()`)。

## よくある誤解

- `val`は「中身が絶対に変わらない」わけではない。再代入が禁止されるのは参照であり、`val list = mutableListOf(1)`のリストへ要素を追加することはできる
- 数値型の間で暗黙の変換はない。`val x: Long = 10`はリテラルなら通るが、`Int`型の変数をそのまま`Long`へ代入することはできない

## つまずきやすい点

- 初期値なしで宣言する場合は型の明示が必須で、使う前に代入されていることをコンパイラが検査する
- 文字列の中に変数を埋め込む文字列テンプレート`"$name さん"`、`"${score + 1}点"`が頻出する
- `const val`はコンパイル時定数で、トップレベルか`object`(`companion object`含む)の中でのみ宣言できる

## 実装例(コード)

```kotlin
fun main() {
    val name = "Aoi"
    var score = 10
    score += 5
    val big: Long = score.toLong() // 明示的に変換
    println("$name: $score 点 ($big)") // Aoi: 15 点 (15)
}
```

## まとめ

`val`優先・型は推論・数値変換は明示、がKotlinの変数の基本。`val`が止めるのは再代入であって、中身の変更ではない点に注意する。
