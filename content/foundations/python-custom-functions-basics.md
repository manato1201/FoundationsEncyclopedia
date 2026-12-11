---
name: 自作関数の基礎
category: プログラミング言語
subcategory: Python
masteryBadge: done
summary: Pythonの関数はdefで定義し、型宣言は任意。デフォルト引数・可変長引数など柔軟な引数の受け取り方を持つ。
operationSteps:
  - label: "defで関数を定義する"
    note: "名前と引数を書く。型は任意"
  - label: "本体を書いてreturnで返す"
    note: "returnがなければ、None を返す"
  - label: "引数を渡して呼び出す"
    note: "位置引数・キーワード引数で渡せる"
  - label: "デフォルト値を使う"
    note: "引数に既定値を持たせられる"
  - label: "可変長引数を受け取る"
    note: "*args と **kwargs で、任意の数の引数を受ける"
visual:
  code: |-
    def add(a, b):
        return a + b

    def greet(name, greeting="こんにちは"):
        return f"{greeting}、{name}さん"

    def total(*args):
        return sum(args)

    print(add(2, 3))
    print(greet(name="A", greeting="やあ"))
    print(greet("B"))
    print(total(1, 2, 3))
  kind: trace
  language: python
  panes:
    - vars
    - stack
    - output
  question: 引数の渡し方を変えると、関数の中では何を受け取る?
  steps:
    - line: 1
      short: 定義
      stack:
        - fn: <module>
      verdict: def add(a, b) で関数を定義する。型宣言は不要
    - line: 2
      output: '5'
      set:
        result: '5'
      short: return
      stack:
        - fn: add
          note: a=2, b=3
        - fn: <module>
          note: 10行目
      verdict: add(2, 3) は return a + b で 5 を返す。return がなければ None になる
    - line: 11
      output: やあ、Aさん
      set:
        result: '''やあ、Aさん'''
      short: キーワード引数
      verdict: greet(name="A", greeting="やあ") のように名前で渡せる
    - line: 4
      output: こんにちは、Bさん
      set:
        result: '''こんにちは、Bさん'''
      short: デフォルト値
      verdict: greet("B") は greeting を省略でき、既定値「こんにちは」が使われる
    - line: 7
      output: '6'
      set:
        result: '6'
      short: 可変長
      stack:
        - fn: total
          note: args = (1, 2, 3)
        - fn: <module>
          note: 13行目
      verdict: ○ total(1, 2, 3) の *args はタプル (1, 2, 3) になり、合計6を返す
  summary: 関数は def で定義し return で返す。位置引数・キーワード引数・デフォルト値・*args/**kwargs で柔軟に受け取れる。
  vars:
    - id: result
      label: 戻り値
tips:
  - デフォルト引数に[]や{}を置かず、Noneにして関数の中で新しいリストや辞書を作るとよい。
  - 引数が多い関数は呼び出し側でキーワード引数にし、どの値が何かを名前で示す。
  - 型ヒントは実行時に強制されないので、型の誤りを防ぎたいなら静的解析ツールで確かめる。
---

## 概要

Pythonの関数は`def`キーワードで定義する。[C#の自作関数の基礎](/foundations/csharp-custom-functions-basics)のように戻り値・引数の型を明示する必要はなく(型ヒントで任意に注釈は可能)、デフォルト引数・可変長引数(`*args`/`**kwargs`)といった柔軟な引数の受け取り方を標準でサポートする。

## 基礎文法

```python
def add(a: int, b: int) -> int:  # 型ヒントは任意(実行時には強制されない)
    return a + b

def greet(name: str, greeting: str = "こんにちは") -> str:  # デフォルト引数
    return f"{greeting}、{name}さん"

def total(*args: int) -> int:  # 可変長引数: 任意の数の位置引数をタプルとして受け取る
    return sum(args)

def describe(**kwargs) -> None:  # 可変長キーワード引数: 任意のキーワード引数を辞書として受け取る
    for key, value in kwargs.items():
        print(f"{key}: {value}")
```

## つまずきやすい点

- デフォルト引数にミュータブルなオブジェクト(リストや辞書)を指定すると、そのデフォルト値が関数呼び出しの間で共有されてしまう有名な罠がある。デフォルト値は関数定義時に1度だけ評価されるため、`def f(items=[])`のような書き方は避け、`None`をデフォルトにして関数内で新しいリストを作るのが定石
- Pythonの関数は全て「第一級オブジェクト」であり、変数に代入したり、他の関数の引数として渡したりできる。[デコレータの基礎](/foundations/python-decorators-basics)はこの性質を土台にしている
- 引数はデフォルトで位置引数としてもキーワード引数としても渡せる。関数のシグネチャが複雑になると、呼び出し側でどちらの渡し方をすべきか分かりにくくなることがあり、`*`を使ってキーワード専用引数を強制する記法も用意されている

## 実装例(コード)

```python
# ミュータブルなデフォルト引数の罠と、その回避策
def add_item(item, items=None):
    if items is None:
        items = []  # 呼び出しのたびに新しいリストを作る
    items.append(item)
    return items
```
