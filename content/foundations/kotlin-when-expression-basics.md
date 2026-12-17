---
name: when式による分岐
category: プログラミング言語
subcategory: Kotlin
summary: switchの置き換えで、値の一致・範囲・型判定を1つの分岐にまとめ、式として値を返せる。
operationSteps:
  - label: "対象の値を用意する"
    note: "判定したい値を変数に入れる"
  - label: "whenで照合を始める"
    note: "when (x) で上から順に枝を見る"
  - label: "範囲で判定する"
    note: "in 70..89 のような範囲が書ける"
  - label: "一致した枝が値を返す"
    note: "式として結果の値が決まる"
  - label: "結果を代入して使う"
    note: "網羅できない場合はelseで残りを受ける"
visual:
  kind: trace
  language: kotlin
  question: "score=85は、whenのどの枝に入って何を返す?"
  panes: [vars, output]
  code: |-
    val score = 85
    val grade = when (score) {
        in 90..100 -> "S"
        in 70..89 -> "A"
        in 50..69 -> "B"
        else -> "C"
    }
    println(grade)
  vars:
    - { id: score, label: "score" }
    - { id: grade, label: "grade" }
  steps:
    - { line: 1, set: { score: "85" }, short: "対象", verdict: "判定する値score=85を用意する" }
    - { line: 2, set: { grade: "判定中" }, short: "when開始", verdict: "when (score)で、上から順に枝を照合する" }
    - { line: 3, set: { grade: "90..100に無い" }, short: "範囲判定", verdict: "85は90..100の範囲外なので、この枝は選ばれない" }
    - { line: 4, set: { grade: "\"A\"" }, short: "一致", verdict: "○ 85は70..89に入るので、式の値として\"A\"が返る" }
    - { line: 8, output: "A", short: "代入と表示", verdict: "○ when全体が式なので、結果をそのままgradeへ代入できる" }
  summary: "whenは値・範囲・型の分岐をまとめ、式として値を返す。網羅できない場合はelseで残りを受ける。"
tips:
  - "枝は上から順に照合される。広い条件を先に書くと狭い条件に届かない"
  - "sealedクラスやenumの分岐では、網羅できればelseを省略できる"
  - "対象を書かないwhenは、条件式の並びとしてif-elseの代わりに使える"
---

## 概要

`when`は、Javaの`switch`に相当する分岐構文で、値の一致だけでなく、範囲(`in 1..9`)・型判定(`is String`)・条件式までを1つの分岐にまとめられる。文として使うだけでなく、式として値を返すことができるのが大きな特徴である。

## 基礎文法

```kotlin
val score = 85
val grade = when (score) {
    in 90..100 -> "S"
    in 70..89 -> "A"
    in 50..69 -> "B"
    else -> "C"
}
println(grade) // A
```

```kotlin
fun describe(x: Any): String = when (x) {
    0, 1 -> "0か1"                          // 複数の値をカンマで並べられる
    is String -> "文字列: ${x.length}文字" // isで型判定するとスマートキャストされる
    is Int -> "整数: $x"
    else -> "その他"
}
```

## よくある誤解

- `switch`と違い、枝の終わりで自動的に抜ける。フォールスルー(次の枝へ落ちる)がないので`break`は不要である
- 式として使う場合、すべての場合を網羅しなければならない。網羅できないときは`else`が必須になる

## つまずきやすい点

- 枝は上から順に照合される。広い範囲を先に書くと、後ろの狭い条件に到達しない
- `sealed`クラスや`enum`を対象にすると、コンパイラが網羅性を検査でき、枝の漏れをエラーにできる
- 対象を書かない`when { 条件 -> ... }`は、`if`–`else if`の連鎖の置き換えとして使える

## 実装例(コード)

```kotlin
fun main() {
    val score = 85
    val message = when {
        score >= 90 -> "優秀"
        score >= 70 -> "合格"
        else -> "再挑戦"
    }
    println(message) // 合格
}
```

## まとめ

`when`は値・範囲・型の分岐を一本化し、式として値を返す。順序に注意し、網羅できない場合は`else`で残りを受ける。
