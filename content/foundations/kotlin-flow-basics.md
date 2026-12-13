---
name: Flowの基礎
category: プログラミング言語
subcategory: Kotlin
summary: 時間とともに複数の値を順に流す非同期ストリーム。emitで送り、collectで受け取り、集める側が動いて初めて流れ始める。
operationSteps:
- label: Flowを定義する
  note: flowブロックの中でemitして値を送る
- label: 変換を挟む
  note: collectの前にmapやfilterで流れる値を加工できる
- label: collectで集め始める
  note: 集める側が現れるまでブロックは実行されない
- label: 値が1つずつ届く
  note: emitのたびにcollect側の処理が走る
- label: 完了まで繰り返す
  note: ブロックが終わればFlowも完了する
visual:
  kind: zones
  question: "Flowの値は、いつ・どう届く?"
  legend:
    - { key: waiting, label: "まだ流れていない", tone: gray, mark: "待" }
    - { key: flowing, label: "流れている値", tone: blue, mark: "値" }
    - { key: done, label: "完了・処理済み", tone: green, mark: "完" }
  zones:
    - { id: flow, label: "Flow(送る側)", note: "emitする" }
    - { id: transform, label: "変換", note: "map / filter" }
    - { id: collector, label: "collect(集める側)", note: "1つずつ処理" }
  items:
    - { id: v1, label: "値 1→10" }
    - { id: v2, label: "値 2→20" }
    - { id: v3, label: "値 3→30" }
    - { id: op, label: "map / filter" }
    - { id: stop, label: "collectなし=停止" }
    - { id: go, label: "collect開始" }
  steps:
    - short: "Flowを定義"
      place: { v1: flow, v2: flow, v3: flow, stop: collector }
      state: { v1: waiting, v2: waiting, v3: waiting, stop: waiting }
      highlight: [stop]
      verdict: "flowブロックを書いただけでは何も流れない。集める側がいないと停止したまま"
    - short: "変換を挟む"
      place: { op: transform }
      state: { op: flowing }
      highlight: [op]
      zoneFocus: [transform]
      verdict: "途中にmapやfilterを挟むと、届く前に値を加工・選別できる。まだ流れてはいない"
    - short: "collect開始"
      place: { stop: null, go: collector, v1: collector, v2: transform }
      state: { go: done, v1: flowing, v2: flowing }
      highlight: [v1, v2]
      verdict: "○ collectされて初めて動き出す。値1がmapで10になって届き、値2が変換を通っている"
    - short: "1つずつ届く"
      place: { v2: collector, v3: transform }
      highlight: [v2, v3]
      verdict: "emitのたびに1値ずつ変換を通って届き、collect側の処理が走る"
    - short: "完了"
      place: { v3: collector, go: null }
      state: { v1: done, v2: done, v3: done }
      highlight: [v1, v2, v3]
      zoneFocus: [collector]
      verdict: "ブロックが終わればFlowは完了。10・20・30の3つの値が順に届いた"
  summary: "Flowは集める側が現れて初めて流れ、値を1つずつ順に届けて完了する。"
tips:
- collectはコルーチンの中で呼ぶ。集める側を止めれば流れも止まる
- 同じFlowを2回collectするとブロックも2回実行される。共有が要るならStateFlow等を検討
- 例外はcollect側へ伝わるので、catch演算子かtry-catchで受け止める場所を決める
---

## 概要

`Flow`は、時間とともに複数の値を順に流すための非同期ストリーム。1つの結果を返す`suspend`関数に対して、Flowは「値の列」を表す。送る側は`emit`、集める側は`collect`を使い、集める側が現れるまで送る側のブロックは実行されない(コールドストリーム)。

## 基礎文法

```kotlin
import kotlinx.coroutines.flow.*

fun numbers(): Flow<Int> = flow {
    for (i in 1..3) {
        emit(i)  // 値を1つ送る
    }
}

// コルーチンの中で集める(suspend関数の中など)
suspend fun show() {
    numbers()
        .map { it * 10 }
        .collect { value -> println(value) }  // 10, 20, 30の順に出力
}
```

`map`や`filter`などの演算子で、届く前の値を加工できる。例外は集める側へ伝わるため、`catch`演算子やtry-catchで受け止める。

## つまずきやすい点

- Flowを定義しただけでは何も起きない。`collect`されて初めてブロックが実行される
- 同じFlowを2回`collect`すると、ブロックも最初から2回実行される。複数の集める側で共有したい場合は`StateFlow`や`SharedFlow`を使う
- `collect`はコルーチンの中で呼ぶ必要があり、集める側のコルーチンがキャンセルされると流れも止まる

## 実装例(コード)

```kotlin
fun sensor(): Flow<Int> = flow {
    emit(18); emit(21); emit(19)
}

// 20以上の値だけを集める(コルーチンの中で呼ぶ)
suspend fun showHot() {
    sensor().filter { it >= 20 }.collect { println("高温: $it") }  // 高温: 21
}
```
