---
name: スコープ関数(let/run/apply/also)の基礎
category: プログラミング言語
subcategory: Kotlin
summary: オブジェクトを一時的なスコープの中で操作する代表的な4つの関数。受け手の参照の仕方と戻り値の2点で使い分ける。
operationSteps:
- label: 代表的な4つを知る
  note: let・run・apply・alsoが代表的なスコープ関数
- label: 受け手の参照を見る
  note: letとalsoはit、runとapplyはthisで受ける
- label: 戻り値を見る
  note: letとrunはラムダの結果、applyとalsoは受け手自身
- label: 用途で選ぶ
  note: 初期化はapply、変換はlet、副作用はalsoが目安
visual:
  kind: grid
  question: "let・run・apply・alsoは、何が違う?"
  legend:
    - { key: it, label: "itで受ける", tone: blue, mark: "it" }
    - { key: self, label: "thisで受ける", tone: cyan, mark: "th" }
    - { key: result, label: "ラムダの結果を返す", tone: green, mark: "結" }
    - { key: own, label: "受け手自身を返す", tone: amber, mark: "自" }
    - { key: use, label: "用途の目安", tone: violet, mark: "用" }
  rows: ["let", "run", "apply", "also"]
  cols: ["受け手", "戻り値", "用途"]
  rowLabel: "関数"
  initial:
    - ["it", "結果", "変換"]
    - ["this", "結果", "計算"]
    - ["this", "自身", "初期化"]
    - ["it", "自身", "副作用"]
  steps:
    - short: "代表的な4つ"
      cells: { "0,2": use, "1,2": use, "2,2": use, "3,2": use }
      focus: ["0,2", "1,2", "2,2", "3,2"]
      verdict: "違いは受け手の参照と戻り値の2点だけ。まず用途の目安を見る"
    - short: "it か this"
      cells: { "0,0": it, "1,0": self, "2,0": self, "3,0": it }
      focus: ["0,0", "1,0", "2,0", "3,0"]
      verdict: "左の列: letとalsoはit、runとapplyはthisで受け手を指す"
    - short: "戻り値"
      cells: { "0,1": result, "1,1": result, "2,1": own, "3,1": own }
      focus: ["0,1", "1,1", "2,1", "3,1"]
      verdict: "真ん中の列: letとrunは結果、applyとalsoは受け手自身を返す"
    - short: "用途で選ぶ"
      focus: ["0,2", "2,2", "3,2"]
      verdict: "○ 初期化はapply、変換はlet、副作用はalsoが目安になる"
  summary: "受け手がitかthisか、戻り値が結果か自身か。この2点で4つを使い分ける。"
tips:
- applyの中で外側のthisと混ざる場合は、letやalsoでitとして受ける方が読みやすい
- ?.letはnullでないときだけ変換する形。入れ子が深くなったら通常の分岐に戻す
- alsoは値を変えずにログを挟む用途。alsoの中で受け手を書き換えると意図がぼやける
---

## 概要

スコープ関数は、オブジェクトを一時的なスコープの中で操作するための関数群。代表は`let`・`run`・`apply`・`also`で(拡張関数でない`with`もある)、違いは「受け手を`it`で指すか`this`で指すか」と「戻り値がラムダの結果か受け手自身か」の2点だけである。

## 基礎文法

```kotlin
val name: String? = "Aki"
val length = name?.let { it.length }        // itで受け、結果を返す

val user = User().apply {                    // thisで受け、自身を返す
    this.name = "Aki"
    age = 20
}

val list = mutableListOf(1, 2).also {        // itで受け、自身を返す
    println("要素数: ${it.size}")
}
```

`run`は`this`で受けてラムダの結果を返すため、オブジェクトの複数のプロパティから値を計算する場面に向く。

## つまずきやすい点

- `apply`や`run`の中では`this`が受け手を指すため、外側のクラスのメンバと名前が衝突すると、どちらを指すか分かりにくくなる。その場合は`let`や`also`で`it`として受ける
- 戻り値を取り違えると、初期化したつもりのオブジェクトではなく最後の式の値を受け取る。`apply`と`also`が自身を返すことを押さえる
- スコープ関数を入れ子にしすぎると、`it`が何を指すか追えなくなる。2段までを目安に、超えたら変数に名前を付ける

## 実装例(コード)

```kotlin
data class Config(var host: String = "", var port: Int = 0)

val config = Config().apply {
    host = "localhost"
    port = 8080
}.also { println("接続先: ${it.host}:${it.port}") }
```
