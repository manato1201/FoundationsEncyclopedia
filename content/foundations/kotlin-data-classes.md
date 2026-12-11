---
name: データクラス
category: プログラミング言語
subcategory: Kotlin
summary: equals/hashCode/toString/copyを自動生成してくれる、値の入れ物としてのクラス定義を簡潔にする機能。
operationSteps:
  - label: "dataを付けてクラスを宣言する"
    note: "data class User(val name: String, val age: Int)"
  - label: "プロパティを主コンストラクタに書く"
    note: "書いたプロパティを元に、各機能が作られる"
  - label: "equals・hashCode・toStringが自動生成される"
    note: "中身で等しいかの比較や、文字列表示が、自動で使える"
  - label: "copyで一部だけ変えた複製を作る"
    note: "u.copy(age = 20) のように、変更箇所だけ指定する"
  - label: "分解して取り出す"
    note: "val (name, age) = user のように、まとめて取り出せる"
visual:
  code: |-
    data class Point(val x: Int, val y: Int)

    val p1 = Point(1, 2)
    val p2 = Point(1, 2)
    println(p1 == p2)
    println(p1)
    val p3 = p1.copy(y = 99)
    val (x, y) = p1
  kind: trace
  language: kotlin
  panes:
    - vars
    - output
  question: Point(1, 2)同士を比べたりcopyしたりすると、どうなる?
  steps:
    - line: 1
      short: data宣言
      verdict: dataを付けると値の入れ物として宣言できる
    - line: 3
      set:
        p1: Point(x=1, y=2)
      short: プロパティ
      verdict: 主コンストラクタのxとyが生成の元になる
    - line: 5
      output: |-
        true
        Point(x=1, y=2)
      set:
        p2: Point(x=1, y=2)
      short: 自動生成
      verdict: ○ p1 == p2はtrueで、表示もPoint(x=1, y=2)になる
    - line: 7
      set:
        p3: Point(x=1, y=99)
      short: copy
      verdict: ○ copy(y = 99)はyだけ変えた複製で、p1はそのまま
    - line: 8
      set:
        xy: 1, 2
      short: 分解
      verdict: val (x, y) = p1でx=1、y=2をまとめて取り出せる
  summary: data classは主コンストラクタのプロパティからequals・hashCode・toString・copyを自動生成する。
  vars:
    - id: p1
      label: p1
    - id: p2
      label: p2
    - id: p3
      label: p3
    - id: xy
      label: x, y
tips:
  - 比較に含めたい値は主コンストラクタに置く。外に足したvarはequalsの対象にならない
  - copy()は浅いコピーなので、可変リストを持つ場合は複製側でも中身を分けるか確かめる
  - 継承で広げる設計には使わず、値の入れ物に限定すると生成メソッドの前提が崩れない
---

## 概要

`data class`は、値を保持するだけのクラスを簡潔に定義できるKotlinの機能。`equals()`/`hashCode()`/`toString()`/`copy()`といった、通常であれば手書きが面倒なメソッド群をコンパイラが自動生成してくれる。

## 基礎文法

```kotlin
data class Point(val x: Int, val y: Int)

val p1 = Point(1, 2)
val p2 = Point(1, 2)

println(p1 == p2)          // true (自動生成されたequalsで値が比較される)
println(p1)                // Point(x=1, y=2) (自動生成されたtoString)

val p3 = p1.copy(y = 99)   // yだけ書き換えたコピーを作る(copy)
```

## つまずきやすい点

- `data class`が自動生成する`equals`/`hashCode`は、コンストラクタで宣言されたプロパティのみを対象にする。コンストラクタ外で追加した`var`プロパティは比較対象に含まれないため、「等しいはずなのに`==`がfalseになる」逆のケースに気づきにくいことがある
- `copy()`は浅いコピー(shallow copy)であるため、プロパティがミュータブルなオブジェクト(可変リスト等)を参照している場合、`copy()`後もその参照先は元のインスタンスと共有されたままになる
- 継承を前提とした設計(`open class`を継承する等)には`data class`はあまり向かない。値の入れ物としてのシンプルな用途に限定して使うのが基本

## 実装例(コード)

```kotlin
data class FoundationsEntry(
    val id: String,
    val name: String,
    val masteryBadge: String? = null,
)

val updated = entry.copy(masteryBadge = "done") // idとnameは元のまま、masteryBadgeだけ変更
```
