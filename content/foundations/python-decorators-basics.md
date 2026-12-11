---
name: デコレータの基礎
category: プログラミング言語
subcategory: Python
masteryBadge: review
summary: 既存の関数を変更せずに、その前後に処理を追加できるPythonの構文糖衣。
operationSteps:
  - label: デコレータ関数を定義する
    note: 関数を受け取り、新しい関数を返す「関数を変換する関数」を用意する
  - label: 対象の関数に@をつけて適用する
    menuPath: "@measure_time"
    note: "load_all_entries = measure_time(load_all_entries) と同じ意味になる"
  - label: 元の関数を呼び出す
    note: 実際には内側のwrapper関数が呼ばれ、前後に処理が差し込まれる
  - label: 前後の処理を含めた結果が返る
    note: ログ出力や実行時間計測など、本来のロジックとは別の関心事が挟み込まれる
visual:
  code: |-
    from functools import wraps

    def log(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            print("開始")
            result = func(*args, **kwargs)
            print("終了")
            return result
        return wrapper

    @log
    def load():
        return "data"

    print(load())
  kind: trace
  language: python
  panes:
    - vars
    - stack
    - output
  question: '@log を付けた load() を呼ぶと、実行順はどうなる?'
  steps:
    - line: 3
      short: 定義
      stack:
        - fn: <module>
      verdict: log は関数を受け取り、前後に処理を足した wrapper を返す関数
    - line: 12
      set:
        load: wrapper(元のloadを包む)
      short: 適用
      verdict: '@log は load = log(load) と同じ。名前 load は wrapper を指すようになる'
    - line: 6
      output: 開始
      short: 呼び出し
      stack:
        - fn: wrapper
          note: 前処理
        - fn: <module>
          note: 16行目
      verdict: load() を呼ぶと実際は wrapper が動き、まず「開始」が出力される
    - line: 9
      output: |-
        終了
        data
      set:
        result: '''data'''
      short: 結果
      verdict: ○ 元の load が "data" を返し、「終了」の後にそのまま呼び出し元へ返る
  summary: デコレータは関数を包む新しい関数に置き換える。元のロジックを変えずに、ログや計測のような前後処理を差し込める。
  vars:
    - id: load
      label: load の中身
    - id: result
      label: result
tips:
  - wrapperには@wraps(func)を付け、元の関数名やdocstringが残るようにする。
  - デコレータを重ねるときは、適用が下から上であることを意識して順序を確かめる。
  - 引数を取るデコレータは一段深くなるので、まず引数なしの形で書けないか検討する。
---

## 概要

デコレータは、関数(や場合によりクラス)を受け取り、新しい関数を返す「関数を変換する関数」。`@デコレータ名`という構文で既存の関数に適用でき、ログ出力・実行時間計測・キャッシュのような「本来のロジックとは別の関心事」を、元の関数の中身を変えずに差し込める。

## 基礎文法

```python
import time
from functools import wraps

def measure_time(func):
    @wraps(func)  # 元の関数の名前・docstringを保持する
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = func(*args, **kwargs)
        print(f"{func.__name__}: {time.perf_counter() - start:.4f}s")
        return result
    return wrapper

@measure_time
def load_all_entries():
    ...
```

- `@measure_time`は`load_all_entries = measure_time(load_all_entries)`のシンタックスシュガー

## つまずきやすい点

- `@wraps(func)`を付け忘れると、デコレートされた関数の`__name__`や`__doc__`がラッパー関数のものに置き換わってしまい、デバッグ時に元の関数が何なのか分かりにくくなる
- デコレータを複数重ねる場合、適用される順序は「下から上」(コードに近い方から先に適用)になる。読む順序と適用順序が逆になる点を意識していないと混乱しやすい
- 引数を取るデコレータ(`@retry(times=3)`のような形)を書く場合、関数を返す関数をさらにもう1段階ラップする必要があり、ネストが深くなりがち

## 実装例(コード)

```python
def retry(times: int):
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(times):
                try:
                    return func(*args, **kwargs)
                except Exception:
                    if attempt == times - 1:
                        raise
        return wrapper
    return decorator
```
