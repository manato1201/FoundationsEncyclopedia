---
name: withステートメントとコンテキストマネージャ
category: プログラミング言語
subcategory: Python
masteryBadge: next
summary: リソースの確保と解放を確実にペアで実行させるPythonの構文。C++のRAIIに近い発想。
operationSteps:
  - label: withブロックに入る
    note: "__enter__ メソッドが呼ばれ、リソースの確保などの準備処理が実行される"
  - label: ブロックの中身を実行する
    note: ここで例外が発生してもしなくても、次のステップは必ず実行される
  - label: withブロックを抜ける
    note: "__exit__ メソッドが呼ばれ、後始末処理(クローズ・解放)が実行される"
  - label: 正常終了または例外の伝播
    note: "__exit__がTrueを返さない限り、ブロック内で発生した例外は呼び出し元に伝播する"
visual:
  code: |-
    class Guard:
        def __enter__(self):
            print("enter: 確保")
            return self

        def __exit__(
            self, exc_type,
            exc_value, traceback):
            print("exit: 解放")
            return False

    try:
        with Guard():
            print("body")
            raise ValueError("失敗")
    except ValueError as e:
        print("伝播:", e)
  kind: trace
  language: python
  panes:
    - vars
    - stack
    - output
  question: with の中で例外が起きたら、__exit__ と例外はどうなる?
  steps:
    - line: 3
      output: 'enter: 確保'
      set:
        state: 確保済み
      short: 入る
      stack:
        - fn: Guard.__enter__
        - fn: <module>
          note: 13行目
      verdict: with に入ると __enter__ が呼ばれ、リソースが確保される
    - line: 15
      output: body
      short: 本体
      stack:
        - fn: <module>
          note: with の中
      verdict: 本体で ValueError が発生する。ここで終わりにはならない
    - line: 9
      output: 'exit: 解放'
      set:
        state: 解放済み
      short: 抜ける
      stack:
        - fn: Guard.__exit__
          note: exc_type = ValueError
        - fn: <module>
      verdict: ○ 例外が起きても __exit__ が呼ばれ、解放が必ず実行される
    - line: 17
      output: '伝播: 失敗'
      short: 伝播
      stack:
        - fn: <module>
          note: except 節
      verdict: __exit__ が False を返したので、例外は握りつぶされず呼び出し元へ伝播する
  summary: with は __enter__ で確保、__exit__ で解放を対にする。例外が起きても解放は実行され、__exit__ が True を返さない限り例外は伝播する。
  vars:
    - id: state
      label: リソースの状態
tips:
  - ファイルや接続を開くときはwithで囲み、閉じ忘れを構造で防ぐとよい。
  - __exit__でTrueを返すと例外が消えるので、握りつぶす意図がある場合だけに限る。
  - 単純な前後処理なら、クラスを書かずcontextlib.contextmanagerで関数1つにまとめると読みやすい。
---

## 概要

`with`ステートメントは、ブロックに入るときに何らかの準備処理を、ブロックを抜けるとき(正常終了でも例外発生でも)に後始末処理を確実に実行する構文。ファイルのクローズ・ロックの解放・DB接続のクローズなど、「必ず対で実行したい処理」を書くのに使う。

## 基礎文法

```python
with open("data.txt") as f:
    content = f.read()
# ここでファイルは自動的にクローズされる(例外が発生していても)

# 自作のコンテキストマネージャ
class Timer:
    def __enter__(self):
        self.start = time.perf_counter()
        return self

    def __exit__(self, exc_type, exc_value, traceback):
        print(f"経過時間: {time.perf_counter() - self.start:.4f}s")

with Timer():
    heavy_computation()
```

- `__enter__`: `with`ブロックに入るときに呼ばれる
- `__exit__`: ブロックを抜けるときに呼ばれる(例外情報も引数で受け取れる)

## つまずきやすい点

- `try`/`finally`で同じことを書けるが、`with`の方が「このリソースは必ず解放される」という意図がコードの見た目からも明確になる。似たパターンを何度も書くコードベースでは`with`化した方が保守しやすい
- `__exit__`が`True`を返すと、ブロック内で発生した例外が握りつぶされる。意図せず例外を握りつぶしてしまうバグの原因になりやすいため、明示的にその意図がある場合以外は`True`を返さないようにする
- `contextlib.contextmanager`デコレータを使うと、クラスを定義せず関数1つでコンテキストマネージャを作れる。単純なケースではこちらの方が簡潔

## 実装例(コード)

```python
from contextlib import contextmanager

@contextmanager
def timer():
    start = time.perf_counter()
    yield
    print(f"経過時間: {time.perf_counter() - start:.4f}s")
```
