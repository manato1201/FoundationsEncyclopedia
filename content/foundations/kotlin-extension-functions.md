---
name: 拡張関数
category: プログラミング言語
subcategory: Kotlin
summary: C#の拡張メソッドと同様、既存の型に後からメソッドを追加したかのように見せるKotlinの機能。
operationSteps:
  - label: "追加したい機能を決める"
    note: "既存の型に、あとから足したい処理を決める"
  - label: "型.関数名の形で宣言する"
    note: "fun String.shout() = uppercase() + \"!\" のように書く"
  - label: "thisで対象を参照する"
    note: "関数の中では、this が、対象のオブジェクト"
  - label: "メンバーのように呼び出す"
    note: "\"hi\".shout() と書ける"
  - label: "元の型は変更されない"
    note: "実際は、静的に解決される関数"
visual:
  code: |-
    fun String.shout() = uppercase() + "!"

    val s = "hi"
    val r = s.shout()
    println(r)
    println(s)
  kind: trace
  language: kotlin
  panes:
    - vars
    - output
  question: '"hi".shout()と書いたとき、String自体はどうなる?'
  steps:
    - line: 3
      set:
        s: '"hi"'
      short: 機能を決める
      verdict: Stringに大文字化と「!」を足す処理を後付けしたい
    - line: 1
      short: 型.関数名
      verdict: fun String.shout()と、型の後に関数名を書いて宣言する
    - line: 1
      set:
        this: '"hi"'
      short: thisで参照
      verdict: 関数の中のthisは呼び出し対象の"hi"を指す
    - line: 4
      output: HI!
      set:
        r: '"HI!"'
      short: 呼び出す
      verdict: ○ s.shout()はメンバーのように書けて"HI!"が返る
    - line: 6
      output: hi
      short: 元は不変
      verdict: ○ sは"hi"のままで、Stringの定義自体は変わっていない
  summary: 拡張関数は静的に解決される外部の関数で、元の型の定義は変えない。対象の値を変えるかは中身次第で、この例ではsは変わらない。
  vars:
    - id: s
      label: s
    - id: this
      label: this(対象)
    - id: r
      label: r
tips:
  - 継承先で振る舞いを変えたい処理は拡張関数にしない。宣言時の型で選ばれてしまう
  - 同名の拡張関数を増やす前に、import先で別の定義が選ばれていないか確かめる
  - privateメンバーが要る処理は拡張関数で無理に書かず、型の内側のメソッドにする
---

## 概要

Kotlinの拡張関数は、既存のクラス(自作クラスだけでなく標準ライブラリの型も含む)に対して、そのソースコードを変更せずに新しいメソッドを追加できる機能。[C#の拡張メソッド](/foundations/csharp-extension-methods)と発想は同じで、Android開発やKotlin標準ライブラリ自体(`String`の`isNotEmpty()`等)でも多用されている。

## 基礎文法

```kotlin
fun String.isValidEmail(): Boolean {
    return this.contains("@") && this.contains(".")
}

val email = "user@example.com"
if (email.isValidEmail()) { // あたかもStringのメンバー関数のように呼べる
    println("有効なメールアドレスです")
}
```

- 関数名の前に「拡張対象の型.」を付けることで拡張関数になる
- 関数内では`this`で拡張対象のインスタンスを参照できる

## つまずきやすい点

- 拡張関数は静的に解決される(コンパイル時にどの拡張関数が呼ばれるか決まる)。継承関係にあるクラスに対して、実際の実行時の型ではなく、変数の宣言時の型に基づいて拡張関数が選ばれるため、多態性(オーバーライド)を期待すると意図と異なる挙動になることがある
- 拡張関数はその型の`private`メンバーにはアクセスできない。あくまで外部から見えるAPIを使ってロジックを組み立てるものであり、カプセル化を破壊するものではない
- プロジェクト全体で同名の拡張関数が複数の場所に定義されていると、`import`の状況によって呼ばれる関数が変わり、意図しない挙動を招くことがある

## 実装例(コード)

```kotlin
fun List<Int>.average2(): Double {
    if (isEmpty()) return 0.0
    return sum().toDouble() / size
}

listOf(1, 2, 3).average2() // 2.0
```
