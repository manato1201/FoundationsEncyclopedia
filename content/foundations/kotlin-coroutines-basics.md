---
name: コルーチンの基礎
category: プログラミング言語
subcategory: Kotlin
masteryBadge: review
summary: スレッドをブロックせずに非同期処理を「同期処理のように」書けるKotlinの軽量な並行処理機構。
operationSteps:
  - label: コルーチンを起動する
    menuPath: "launch { ... } または async { ... }"
    note: 新しいコルーチンが起動され、呼び出し元はブロックされない
  - label: suspend関数を呼び出す
    note: 実行を中断できる関数(delay等)が呼ばれると、そこで一旦中断する
  - label: スレッドが他の作業に使われる
    note: 中断している間、スレッド自体は他のコルーチンの実行に使い回される
  - label: 再開して結果を返す
    note: 中断していた処理が完了すると、続きから再開して結果が返る
visual:
  actors:
    - id: main
      label: 呼び出し元
      note: CoroutineScope
    - id: co
      label: コルーチン
      note: fetchUser
    - id: thread
      label: スレッド
      note: 1本を共有
  kind: sequence
  legend:
    - key: run
      label: 実行中
      mark: ▶
      tone: green
    - key: wait
      label: 中断して待つ
      mark: 待
      tone: amber
    - key: reuse
      label: 別の仕事に使われる
      mark: 他
      tone: blue
  messages:
    - from: main
      id: launch
      key: run
      label: launch / asyncで起動
      note: launchは即戻る。結果はasyncをawait
      to: co
    - from: co
      id: delay
      key: wait
      label: delay(1000)で中断
      note: suspend関数で一旦止まる
      to: co
    - from: thread
      id: other
      key: reuse
      label: 他のコルーチンを実行
      note: 待つ間もスレッドは働く
      to: thread
    - from: co
      id: resume
      key: run
      label: 続きから再開する
      note: asyncならawaitでuser.nameが使える
      to: main
  question: fetchUserが1秒待つ間、スレッドはどうなる?
  steps:
    - send:
        - launch
      short: 起動
      state:
        co: run
      verdict: launchは即戻る。runBlockingのスレッド自体は完了までブロックされる
    - send:
        - delay
      short: suspend
      state:
        co: wait
      verdict: delay(1000)の場所でfetchUserだけが中断する
    - send:
        - other
      short: スレッド再利用
      state:
        thread: reuse
      verdict: ○ 待っている間、同じスレッドで他のコルーチンが動く
    - send:
        - resume
      short: 再開
      state:
        co: run
      verdict: ○ 1秒後に再開する。結果が要る場合はasyncをawaitして受け取る
  summary: suspendはスレッドを止めずに処理だけを中断する。だから1本のスレッドで多数のコルーチンを切り替えられる。
tips:
  - async{...}.await()と交互に書くと逐次実行になる。先に全部起動してからawaitすれば並行に進む
  - 画面に紐づく処理はviewModelScopeのようなライフサイクル付きスコープで起動するとよい
  - suspendと書いても自動で別スレッドにはならない。実行先はDispatcherで確かめる
---

## 概要

Kotlinのコルーチンは、非同期処理を`async`/`await`(C#やJavaScriptと似た発想の`suspend`関数)を使って、あたかも同期処理のように直線的に書ける仕組み。スレッドそのものよりずっと軽量で、1つのスレッド上で多数のコルーチンを切り替えながら実行できる。

## 基礎文法

```kotlin
suspend fun fetchUser(id: String): User {
    delay(1000) // スレッドをブロックせずに1秒待つ(suspend関数)
    return userApi.get(id)
}

fun main() = runBlocking {
    val user = fetchUser("123") // 同期処理のように書けるが、内部は非同期
    println(user.name)
}
```

- `suspend`修飾子が付いた関数は、他の`suspend`関数またはコルーチンビルダー(`launch`/`async`等)の中からしか呼び出せない
- `launch`: 戻り値を必要としない非同期処理を起動する
- `async`: 戻り値(`Deferred<T>`)を持つ非同期処理を起動し、`.await()`で結果を待つ

## つまずきやすい点

- `suspend`関数は「非同期に実行される」という意味ではなく、「実行を中断・再開できる関数」という意味。呼び出し方(どのDispatcherで実行するか等)次第で、実際にはメインスレッド上で順番に実行されることもある
- コルーチンスコープ(`CoroutineScope`)の管理を誤ると、画面が破棄された後もバックグラウンド処理が動き続ける「リーク」につながる。Androidの`viewModelScope`のように、ライフサイクルに紐づいたスコープを使うのが定石
- 複数の`async`を直列に`await`すると、並行に実行されず結果的に逐次実行になってしまう。本当に並行実行したい場合は、全ての`async`を起動してから、まとめて`await`する必要がある

## 実装例(コード)

```kotlin
suspend fun fetchBoth() = coroutineScope {
    val userDeferred = async { fetchUser("123") }
    val postsDeferred = async { fetchPosts("123") }
    Pair(userDeferred.await(), postsDeferred.await()) // 2つが並行に実行される
}
```
