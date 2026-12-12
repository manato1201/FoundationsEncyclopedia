---
name: ジェネレータとyield
category: プログラミング言語
subcategory: Python
summary: 値を1つずつ遅延生成することで、大きなデータ列でもメモリを使い切らずに処理できる仕組み。
operationSteps:
  - label: "yieldを使う関数を書く"
    note: "yield で値を1つずつ返す（return は終了の合図になる）"
  - label: "ジェネレータが作られる"
    note: "呼び出しても、すぐには実行されない"
  - label: "nextで1つずつ取り出す"
    note: "要求されたときだけ、次の値まで実行される"
  - label: "yieldの位置で一時停止する"
    note: "状態を保ったまま、止まる"
  - label: "メモリを節約できる"
    note: "大きなデータを、すべて作らず、順に処理できる"
visual:
  kind: trace
  question: "next を呼ぶたびに、関数のどこまで進んで止まる?"
  language: python
  code: |
    def count_up(n):
        i = 0
        while i < n:
            yield i
            i += 1

    gen = count_up(3)
    print(next(gen))
    print(next(gen))
  vars:
    - { id: gen, label: "gen" }
    - { id: n, label: "n(gen の中)" }
    - { id: i, label: "i(gen の中)" }
  panes: [vars, stack, output]
  steps:
    - short: "yield"
      line: 4
      stack: [{ fn: "<module>" }]
      verdict: "yield がある関数はジェネレータ関数になる（return は終了の合図）"
    - short: "作る"
      line: 7
      set: { gen: "<generator>" }
      verdict: "呼んでも、本体(2 行目)はまだ 1 行も動かない"
    - short: "next 1"
      line: 4
      set: { n: "3", i: "0" }
      stack: [{ fn: "count_up", note: "yield で停止中" }, { fn: "<module>", note: "8 行目の next" }]
      output: "0"
      verdict: "next で本体が動き、yield i で 0 を渡して止まる"
    - short: "next 2"
      line: 4
      set: { i: "1" }
      output: "1"
      verdict: "続きは 5 行目から。i を覚えたまま再開し、次の yield で 1 を渡す"
    - short: "省メモリ"
      stack: [{ fn: "<module>" }]
      verdict: "○ 値は要求されたときに 1 つずつ作る。全部をリストにしないので、メモリを節約できる"
  summary: "ジェネレータは yield の位置で状態を保ったまま止まり、next のたびに次の値まで進む。"
tips:
  - ジェネレータは一度しか回せないので、2回使うならリスト化するか作り直すか決めておく。
  - 巨大な列はリストにせずジェネレータ式のまま渡し、必要な分だけ取り出して確かめる。
  - 作った直後に処理が走らない点に注意し、値が出ないときはnextやforで要求したか確かめる。
---

## 概要

ジェネレータは、`yield`を使って値を1つずつ返す特殊な関数。呼び出した瞬間には何も実行されず、`next()`(または`for`文での反復)のたびに次の`yield`まで実行が進む。リスト全体を一度にメモリ上に構築する必要がないため、巨大なデータや無限に続く列を扱うのに向く。

## 基礎文法

```python
def read_large_file(path: str):
    with open(path) as f:
        for line in f:
            yield line.strip()  # 1行ずつ返し、呼び出し元が次を要求するまで一時停止する

for line in read_large_file("huge_log.txt"):
    process(line)  # ファイル全体を一度にメモリへ読み込まない
```

- ジェネレータ式(`(x * x for x in range(10))`)は、リスト内包表記の`[]`を`()`に変えるだけで作れる、より簡潔な書き方

## つまずきやすい点

- ジェネレータは一度しか反復できない。使い切った後にもう一度`for`文で回そうとしても、何も返ってこない(空の反復になる)
- `return`文をジェネレータ関数の中で使うと、値を返すのではなく`StopIteration`を発生させてジェネレータを終了させる、という通常の関数とは異なる意味になる
- ジェネレータの中身は呼び出し側が実際に値を要求するまで実行されない(遅延評価)。デバッグ時に「ジェネレータを作った時点で処理が走っているはず」という思い込みでハマることがある

## 実装例(コード)

```python
def fibonacci():
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b

fib = fibonacci()
first_10 = [next(fib) for _ in range(10)]
```
