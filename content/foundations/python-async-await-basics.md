---
name: async/awaitとasyncioの基礎
category: プログラミング言語
subcategory: Python
summary: "待ち時間の間に別の処理を進める非同期処理を、async defとawaitとasyncioで書く仕組み。"
operationSteps:
  - label: "async defで関数を定義する"
    note: "呼ぶとコルーチンが返り、本体はまだ動かない"
  - label: "asyncio.runで実行を始める"
    note: "イベントループがコルーチンを進める"
  - label: "gatherで複数を並行に開始する"
    note: "待ちのある処理をまとめて走らせる"
  - label: "awaitで待つ間、他が進む"
    note: "sleepの待ちで制御をイベントループへ返す"
  - label: "結果は渡した順に返る"
    note: "先に終わった順ではなく、引数の順に並ぶ"
visual:
  kind: trace
  question: "Bの方が先に終わるのに、結果が['A', 'B']になるのはなぜ?"
  language: python
  code: |
    import asyncio

    async def fetch(name, delay):
        await asyncio.sleep(delay)
        return name

    async def main():
        results = await asyncio.gather(
            fetch("A", 0.03), fetch("B", 0.01))
        print(results)

    asyncio.run(main())
  vars:
    - { id: a, label: "fetch A" }
    - { id: b, label: "fetch B" }
    - { id: results, label: "results" }
  panes: [vars, stack, output]
  steps:
    - short: "定義"
      line: 3
      stack: [{ fn: "<module>" }]
      verdict: "async defの関数は、呼ぶとコルーチンを返すだけで本体はまだ動かない"
    - short: "run"
      line: 12
      set: { results: "まだ無い" }
      verdict: "asyncio.runがイベントループを作り、main()を進め始める"
    - short: "gather"
      line: 8
      set: { a: "sleep 0.03で待機", b: "sleep 0.01で待機" }
      stack: [{ fn: "main", note: "gatherをawait中" }, { fn: "<module>" }]
      verdict: "AとBの両方が開始され、どちらもsleepの待ちに入る"
    - short: "譲る"
      line: 4
      set: { b: "先に完了して'B'を返す" }
      verdict: "awaitで待つ間は制御が戻るので、Bが先に終わってよい"
    - short: "結果順"
      line: 10
      set: { a: "完了して'A'を返す", results: "['A', 'B']" }
      stack: [{ fn: "main", note: "結果を表示" }, { fn: "<module>" }]
      output: "['A', 'B']"
      verdict: "○ gatherの結果は完了順ではなく、渡した引数の順に並ぶ"
  summary: "awaitは待ちの間に他を進める合図で、gatherは結果を引数の順にそろえて返す。"
tips:
  - "コルーチンを作っただけでawaitし忘れると警告が出るので、呼び出し箇所で必ず待つかタスク化する。"
  - "重い計算はawaitで速くならないため、CPU処理は別プロセスなど別の手段を検討する。"
  - "gatherで例外が出たら他のタスクが止まるとは限らないので、後始末の要否を先に決める。"
---

## 概要

`async def`で定義した関数は、呼ぶとコルーチン(あとで進められる処理)を返し、本体はまだ実行されない。`await`は「ここで待つので、その間は他の処理を進めてよい」という合図で、待ちを管理するイベントループが切り替えを行う。ネットワークなどの待ち時間が長い処理を、スレッドを増やさずに並行させるのに向く(通常のファイル読み書きはブロッキングなので、そのままでは待ちを譲らない)。

## 基礎文法

```python
import asyncio

async def fetch(name, delay):
    await asyncio.sleep(delay)  # 待つ間、他のコルーチンが進める
    return name

async def main():
    # Bの方が先に終わっても、結果は引数の順
    results = await asyncio.gather(fetch("A", 0.03), fetch("B", 0.01))
    print(results)  # ['A', 'B']

asyncio.run(main())
```

- `await`は`async def`の中でのみ書ける。待てるのはコルーチンやタスクなど、await可能なもの
- `asyncio.run()`はイベントループを作ってコルーチンを最後まで進める入口で、通常はプログラムの最上位で1回呼ぶ
- `asyncio.create_task()`はコルーチンをタスクとして登録し、待たずに先へ進める

## 実装例(コード)

```python
import asyncio

async def fetch(name, delay):
    await asyncio.sleep(delay)
    return name

async def main():
    task = asyncio.create_task(fetch("C", 0.01))
    print("started")       # taskの完了を待たずに先に表示される
    print(await task)      # ここで結果を受け取る

asyncio.run(main())
```

## よくある誤解

- 「asyncにすれば計算が速くなる」は誤り。イベントループは基本1スレッドで、重いCPU計算や、待ちの間も制御を返さない通常のブロッキング呼び出しがあると、他の処理も一緒に止まる
- `fetch("A", 0.03)`と書いただけでは処理は始まらない。`await`するかタスク化しないと、コルーチンが未実行のまま捨てられ警告になる
- `gather`の結果順は完了順ではない。また、どれかが例外を出すとその例外が`await`側へ伝わるが、他のタスクが自動で止まるとは限らない

## まとめ

待ちの間に他を進めるのがasync/awaitの役割で、切り替え点は`await`の位置に明示される。並行に走らせたいものは`gather`やタスクでまとめ、結果の順序と例外時の後始末を意識して書く。
