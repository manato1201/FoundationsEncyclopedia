---
name: 特殊メソッド(dunderメソッド)
category: プログラミング言語
subcategory: Python
summary: __init__や__str__のような前後にアンダースコア2つを持つメソッド。演算子や組み込み関数の挙動をカスタマイズする。
operationSteps:
  - label: "特殊メソッドを定義する"
    note: "__init__ や __str__ のように、前後にアンダースコア2つを付ける"
  - label: "__init__で初期化する"
    note: "オブジェクトを作るときに、呼ばれる"
  - label: "__str__で文字列表現を決める"
    note: "print したときの、表示を決める"
  - label: "演算子メソッドで演算を定義する"
    note: "__add__ で、+ の動きを決める"
  - label: "Pythonが自動で呼び出す"
    note: "組み込みの機能が、これらのメソッドを呼ぶ"
visual:
  code: |-
    class Vector2:
        def __init__(self, x, y):
            self.x, self.y = x, y

        def __add__(self, other):
            return Vector2(
                self.x + other.x,
                self.y + other.y)

        def __repr__(self):
            return f"Vector2({self.x}, {self.y})"

        def __len__(self):
            return 2

    v = Vector2(1, 2)
    print(v)
    w = v + Vector2(3, 4)
    print(w, len(w))
  kind: trace
  language: python
  panes:
    - vars
    - stack
    - output
  question: v + Vector2(3, 4) や print(v) の裏で、どのメソッドが呼ばれる?
  steps:
    - line: 1
      short: 定義
      stack:
        - fn: <module>
      verdict: __init__・__add__・__repr__・__len__ と、前後にアンダースコア2つを付けて定義する
    - line: 3
      set:
        v: Vector2(x=1, y=2)
      short: 初期化
      stack:
        - fn: Vector2.__init__
        - fn: <module>
          note: 16行目
      verdict: Vector2(1, 2) で __init__ が呼ばれ、x=1、y=2 が入る
    - line: 11
      output: Vector2(1, 2)
      short: 表示
      verdict: print(v) は __str__ を探し、未定義なので代わりに __repr__ が使われ、Vector2(1, 2) と表示される
    - line: 6
      set:
        w: Vector2(x=4, y=6)
      short: 演算
      stack:
        - fn: Vector2.__add__
          note: self=v, other=Vector2(3, 4)
        - fn: <module>
          note: 18行目
      verdict: v + Vector2(3, 4) は __add__ が呼ばれ、成分同士を足した Vector2(4, 6) になる
    - line: 19
      output: Vector2(4, 6) 2
      short: 自動呼び出し
      verdict: ○ len(w) も __len__ を自動で呼び 2 を返す。演算子や組み込み関数の裏側が特殊メソッド
  summary: 特殊メソッドは、演算子や組み込み関数が裏で呼ぶ受け口。定義すれば自作クラスにも + や len() の意味を持たせられる。
  vars:
    - id: v
      label: v
    - id: w
      label: w
tips:
  - __eq__を定義したら、辞書のキーや集合で使う前に__hash__も必要か確かめる。
  - デバッグで中身を見たいクラスには、まず__repr__を書いて表示を読みやすくする。
  - 演算子の意味が直感とずれるクラスでは特殊メソッドを増やさず、名前のあるメソッドにする。
---

## 概要

特殊メソッド(dunderメソッド、"double underscore"の略)は、`__init__`・`__str__`・`__eq__`のように前後を2つのアンダースコアで囲まれたメソッド名の総称。Pythonの演算子(`+`、`==`等)や組み込み関数(`len()`、`str()`等)は、対応する特殊メソッドを裏で呼び出すことで動作している。

## 基礎文法

```python
class Vector2:
    def __init__(self, x: float, y: float):
        self.x, self.y = x, y

    def __add__(self, other: "Vector2") -> "Vector2":
        return Vector2(self.x + other.x, self.y + other.y)  # + 演算子をサポート

    def __repr__(self) -> str:
        return f"Vector2({self.x}, {self.y})"  # print()やreplでの表示形式

v = Vector2(1, 2) + Vector2(3, 4)  # __add__が呼ばれる
print(v)  # __repr__が呼ばれ Vector2(4, 6) と表示
```

## つまずきやすい点

- `__eq__`(`==`の挙動)を定義すると、Pythonはデフォルトのハッシュ可能性を無効化する。辞書のキーや集合の要素として使いたい場合は`__hash__`も併せて定義する必要がある
- `__str__`と`__repr__`は役割が異なる。`__str__`は人間向けの読みやすい表示、`__repr__`はデバッグ用途で「可能ならそのコードを評価すれば同じオブジェクトが作れる」形式が推奨される。`__str__`が未定義だと`__repr__`が代わりに使われる
- 特殊メソッドを使いすぎると、通常の演算子の挙動から予想しにくい「独自ルール」を持つクラスになりがちで、コードを読む側の負担が増える。数学的なベクトル・行列のように直感的な対応がある場合に限定するのが安全

## 実装例(コード)

```python
class Deck:
    def __init__(self, cards: list[str]):
        self.cards = cards

    def __len__(self) -> int:
        return len(self.cards)  # len(deck) で呼ばれる

    def __getitem__(self, index: int) -> str:
        return self.cards[index]  # deck[0] で呼ばれる
```
