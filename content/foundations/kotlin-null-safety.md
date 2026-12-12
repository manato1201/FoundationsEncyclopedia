---
name: Null安全性
category: プログラミング言語
subcategory: Kotlin
masteryBadge: done
summary: 型が「nullになりうるか」を明示させることで、NullPointerExceptionをコンパイル時に大幅に減らす仕組み。
operationSteps:
  - label: "nullを許さない型が既定"
    note: "String には、null を入れられない"
  - label: "?を付けてnull許容にする"
    note: "String? は、null も入る型"
  - label: "?.で安全に呼び出す"
    note: "null のときは、呼び出さず、null を返す"
  - label: "?:で代わりの値を使う"
    note: "null のときの、既定の値を指定する"
  - label: "コンパイル時に検出される"
    note: "null の可能性があるまま使うと、エラーになる"
visual:
  code: |-
    var name: String = "Player"
    var nickname: String? = null
    val length = nickname?.length
    val displayName = nickname ?: "名無し"
    println(displayName)
  kind: trace
  language: kotlin
  panes:
    - vars
    - output
  question: nicknameがnullのとき、?.と?:を通すと表示名はどうなる?
  steps:
    - line: 1
      set:
        name: '"Player"'
      short: 非nullが既定
      verdict: String型のnameにはnullを入れられない
    - line: 2
      set:
        nickname: 'null'
      short: '?で許容'
      verdict: String?と書いたnicknameだけがnullを持てる
    - line: 3
      set:
        length: 'null'
      short: '?.で安全に'
      verdict: ○ nicknameがnullなのでlengthもnullで、例外にならない
    - line: 4
      set:
        display: '"名無し"'
      short: '?:で代わり'
      verdict: ○ nullの代わりに「名無し」がdisplayNameに入る
    - line: 5
      output: 名無し
      short: コンパイル検出
      verdict: ○ 非nullが要る場所へString?をそのまま渡すとコンパイル時に検出される
  summary: 型にnullの可否を書き、非nullが要る場所ではそのまま使えないようコンパイル時に検出できる。
  vars:
    - id: name
      label: 'name: String'
    - id: nickname
      label: 'nickname: String?'
    - id: length
      label: length
    - id: display
      label: displayName
tips:
  - '!!で黙らせる前に、?.や?:でnullの場合の値を決められないか先に考える'
  - null許容注釈の無いJavaのAPIの戻り値はプラットフォーム型になるので境界で確かめる
  - '?.letの入れ子が深くなったら、早めに既定値を決めて通常の分岐に書き換えるとよい'
---

## 概要

Kotlinは型システムのレベルでnull許容型(`String?`)と非null型(`String`)を区別する。JavaのNullPointerException(通称NPE)が「10億ドルの失敗」と呼ばれるほど頻発した反省から設計されており、非null型の変数にはコンパイラがnullの代入を許さない。

## 基礎文法

```kotlin
var name: String = "Player"   // 非null型: nullを代入するとコンパイルエラー
var nickname: String? = null  // null許容型: nullを許容する

// 安全呼び出し演算子: nullなら式全体がnullになる(例外にならない)
val length = nickname?.length

// エルビス演算子: nullの場合のデフォルト値を指定
val displayName = nickname ?: "名無し"
```

## つまずきやすい点

- `!!`(non-null assertion演算子)は、null許容型を強制的に非null型として扱う。実際にnullだった場合はNPEが発生するため、Kotlinのnull安全性の恩恵を自ら手放す使い方になる。可能な限り`?.`や`?:`で安全に扱う方が望ましい
- KotlinからJavaのコード(null許容注釈のない古いAPI等)を呼び出す場合、その戻り値は「プラットフォーム型」という特殊な扱いになり、コンパイラのnullチェックが効かなくなる。Java境界でのnull安全性はプログラマの注意に委ねられる
- `let`と組み合わせた`nickname?.let { ... }`のようなイディオムは、「nullでなければブロックを実行する」という意味で頻出するが、ネストが深くなると可読性が落ちるため多用は避けたい

## 実装例(コード)

```kotlin
fun greet(name: String?) {
    val greeting = name?.let { "こんにちは、$it さん" } ?: "こんにちは、ゲストさん"
    println(greeting)
}
```
