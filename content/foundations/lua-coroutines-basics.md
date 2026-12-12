---
name: コルーチンの基礎
category: プログラミング言語
subcategory: Lua
masteryBadge: review
summary: 明示的に中断・再開できる協調的な並行処理単位。ゲームのシーケンス制御によく使われる。
operationSteps:
  - label: "コルーチンを作る"
    note: "coroutine.create で、関数をコルーチンにする"
  - label: "resumeで開始・再開する"
    note: "coroutine.resume で、実行を始める"
  - label: "yieldで中断する"
    note: "coroutine.yield で、その場で止めて、呼び出し元へ戻る"
  - label: "続きから再開できる"
    note: "もう一度 resume すると、中断した場所から続く"
  - label: "終わったら終了状態になる"
    note: "関数が終わると、dead 状態になる"
visual:
  actors:
    - id: main
      label: 呼び出し元
      note: resumeする側
    - id: co
      label: コルーチンco
      note: sequence
  kind: sequence
  legend:
    - key: run
      label: 実行中
      mark: ▶
      tone: green
    - key: stop
      label: 停止中(suspended)
      mark: 止
      tone: amber
    - key: dead
      label: 終了(dead)
      mark: 終
      tone: gray
  messages:
    - from: main
      id: create
      key: stop
      label: coroutine.create(sequence)
      note: まだ実行されない
      to: co
    - from: main
      id: r1
      key: run
      label: resume 1回目
      note: ステップ1を出力
      to: co
    - from: co
      id: y1
      key: stop
      label: yieldで戻る
      note: その場で停止
      to: main
    - from: main
      id: r2
      key: run
      label: resume 2回目
      note: 続きからステップ2
      to: co
    - from: co
      id: y2
      key: stop
      label: yieldで戻る
      note: また停止
      to: main
    - from: main
      id: r3
      key: dead
      label: resume 3回目
      note: ステップ3で終了
      to: co
  question: resumeを繰り返すと、sequenceの出力はどう進む?
  steps:
    - send:
        - create
      short: 作る
      state:
        co: stop
      verdict: createしただけではsequenceはまだ動かない
    - send:
        - r1
      short: resume開始
      state:
        co: run
      verdict: 1回目のresumeで「ステップ1」が出力される
    - send:
        - y1
      short: yield中断
      state:
        co: stop
      verdict: yieldの場所で止まり、制御が呼び出し元へ戻る
    - send:
        - r2
        - y2
      short: 続きから再開
      verdict: ○ 2回目のresumeは最初からでなく「ステップ2」から続く
    - send:
        - r3
      short: 終了
      state:
        co: dead
      verdict: ○ 「ステップ3」の後に終わり、statusはdeadになる
  summary: Luaのコルーチンはyieldで自発的に止まり、resumeで続きから再開する協調的な仕組み。
tips:
  - resumeの戻り値の真偽を確かめる。中のエラーは例外でなく戻り値として返ってくる
  - 毎フレームresumeする前にcoroutine.statusがdeadでないか見ると、終了後の再開を防げる
  - 並列に速くする目的では使わない。止まるのはyieldしたときだけで、同時実行にはならない
---

## 概要

Luaのコルーチンは、`coroutine.yield`で明示的に実行を中断し、`coroutine.resume`で再開できる協調的な(cooperative)並行処理の仕組み。OSスレッドのようにいつでも横取りされる(プリエンプティブ)ものではなく、コルーチン自身が`yield`を呼ぶまでは制御を手放さない。

## 基礎文法

```lua
local function sequence()
    print("ステップ1")
    coroutine.yield() -- ここで一時停止し、呼び出し元に制御を返す
    print("ステップ2")
    coroutine.yield()
    print("ステップ3")
end

local co = coroutine.create(sequence)
coroutine.resume(co) -- "ステップ1" が出力され、yieldで停止
coroutine.resume(co) -- "ステップ2" が出力され、yieldで停止
coroutine.resume(co) -- "ステップ3" が出力され、コルーチンは終了
```

## つまずきやすい点

- コルーチンは真の並列実行ではない。あくまで「1つの処理が実行中に自発的に中断・再開する」仕組みであり、複数のCPUコアを同時に使うわけではない。マルチスレッドと混同すると設計を誤る
- `coroutine.resume`は成功したかどうかを示す真偽値とエラーメッセージを返す。エラーが発生した場合、`error()`のように即座にプログラム全体を止めるのではなく、`resume`の戻り値としてエラーが返ってくる点が通常の関数呼び出しと異なる
- ゲームエンジンでは、コルーチンを「毎フレームの更新の中で少しずつ処理を進める」演出制御(会話イベントの逐次進行、カットシーンの制御等)に使うことが多い。フレーム更新のループと`resume`の呼び出しタイミングの関係を正しく設計しないと、意図した速度でシーケンスが進まない

## 実装例(コード)

```lua
-- フレームごとに少しずつ進行させる典型パターン
local co = coroutine.create(sequence)
function update() -- 毎フレーム呼ばれる想定
    if coroutine.status(co) ~= "dead" then
        coroutine.resume(co)
    end
end
```
