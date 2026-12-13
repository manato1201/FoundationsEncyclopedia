---
name: async/awaitの基礎
category: プログラミング言語
subcategory: Swift
summary: 時間のかかる処理を、待つ場所をawaitで明示しながら上から下へ読める形で書く仕組み。待つ間スレッドは塞がない。
operationSteps:
- label: async関数を定義する
  note: 戻り値の型の前にasyncを付け、失敗しうるならthrowsも付ける
- label: awaitで呼び出して待つ
  note: 結果が要る場所にawaitを書き、処理の再開位置を示す
- label: 待つ間は他の処理が進む
  note: awaitで中断している間、スレッドは別の仕事に使える
- label: 結果を受け取って使う
  note: 再開後は通常の値として扱える
- label: 並行に走らせるならasync let
  note: 独立した処理はasync letで同時に始め、後でawaitする
visual:
  kind: timeline
  question: "awaitで待つ間、呼び出し側のスレッドはどうなる?"
  approx: "時間の長さは例"
  duration: 6
  unit: "時間"
  tick: 1
  tracks:
    - { id: caller, label: "呼び出し側", tone: blue }
    - { id: fetch, label: "fetchUser()", tone: violet }
    - { id: thread, label: "スレッド", tone: green }
    - { id: parallel, label: "async letの例", tone: amber }
  spans:
    - { id: callspan, track: caller, from: 0, to: 1, label: "呼ぶ", tone: blue, hidden: true }
    - { id: waitspan, track: caller, from: 1, to: 4, label: "awaitで中断", tone: amber, hidden: true }
    - { id: resumespan, track: caller, from: 4, to: 6, label: "再開して使う", tone: green, hidden: true }
    - { id: fetchspan, track: fetch, from: 1, to: 4, label: "応答待ち", tone: violet, hidden: true }
    - { id: threadspan, track: thread, from: 1, to: 4, label: "別の仕事", tone: green, hidden: true }
    - { id: parspan, track: parallel, from: 0, to: 4, label: "2件を同時に開始", tone: amber, hidden: true }
  events:
    - { id: awaitev, t: 1, label: "await", track: caller, hidden: true }
    - { id: replyev, t: 4, label: "応答", track: fetch, hidden: true }
  steps:
    - short: "async関数"
      playhead: 0
      reveal: [callspan]
      focus: [callspan]
      verdict: "fetchUserはasync関数として定義され、awaitなしでは呼べない"
    - short: "awaitで待つ"
      playhead: 1
      reveal: [waitspan, fetchspan, awaitev]
      focus: [waitspan, fetchspan]
      verdict: "awaitの場所で呼び出し側は中断し、応答を待つ"
    - short: "スレッドは空く"
      playhead: 3
      reveal: [threadspan]
      focus: [threadspan, waitspan]
      verdict: "○ 中断の間スレッドは塞がれず、別の仕事に使える"
    - short: "結果を使う"
      playhead: 5
      reveal: [resumespan, replyev]
      focus: [resumespan]
      verdict: "応答が返るとawaitの直後から再開し、Userを通常の値として使う"
    - short: "async let"
      playhead: 4
      reveal: [parspan]
      focus: [parspan]
      verdict: "独立した2件はasync letで同時に始め、使う場所でawaitすると待ちが重なる"
  summary: "awaitは「ここで中断しうる」印。待つ間スレッドを塞がず、結果が返れば直後から再開する。"
tips:
- awaitを付け忘れるとコンパイルエラーになるので、待つ場所は型で守られる
- 順にawaitすると待ち時間が足し算になる。独立ならasync letで重ねる
- async関数はTaskや別のasync関数の中など、非同期文脈からしか呼べない
---

## 概要

ネットワーク通信のように結果まで時間がかかる処理を、コールバックの入れ子ではなく通常の順次コードとして書けるようにする仕組み。`async`は「中断しうる関数」、`await`は「ここで結果を待つため中断しうる場所」を示す。中断中はスレッドを占有しないため、画面描画などの他処理が止まらない。

## 基礎文法

```swift
// urlとUserは定義済みとする断片
func fetchUser() async throws -> User {
    let (data, _) = try await URLSession.shared.data(from: url)
    return try JSONDecoder().decode(User.self, from: data)
}

let user = try await fetchUser()  // awaitの場所で中断しうる
print(user.name)                  // 再開後は通常の値
```

失敗しうる場合は`async throws`とし、呼び出し側は`try await`と書く。独立した処理を並行に始めるには`async let`を使う。

```swift
async let user = fetchUser()
async let posts = fetchPosts()
let (u, p) = try await (user, posts)  // 2件の待ちが重なる
```

## つまずきやすい点

- `await`を順に並べると、前の完了を待ってから次が始まるため待ち時間が合計になる。互いに依存しない処理は`async let`やタスクグループで並行化する
- `await`の前後で状態が変わっている可能性がある。中断中に別の処理が同じデータを書き換える前提でコードを読む
- 非同期関数は通常の同期関数からは直接呼べない。入口では`Task { ... }`で非同期文脈を作る

## 実装例(コード)

```swift
func loadProfile() async {
    do {
        async let user = fetchUser()
        async let posts = fetchPosts()
        let (u, p) = try await (user, posts)
        print(u.name, p.count)
    } catch {
        print("読み込み失敗: \(error)")
    }
}
```
