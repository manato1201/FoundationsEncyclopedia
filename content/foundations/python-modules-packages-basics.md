---
name: モジュールとパッケージの基礎(Python)
category: プログラミング言語
subcategory: Python
summary: ファイル単位のモジュールと、フォルダ単位のパッケージに分けて、importで再利用する仕組み。
operationSteps:
  - label: "処理を別ファイルに分ける"
    note: "greet.pyのようなモジュールを作る"
  - label: "フォルダでまとめる"
    note: "__init__.pyのあるフォルダがパッケージになる"
  - label: "importで取り込む"
    note: "from mypkg.greet import hello の形"
  - label: "取り込んだ関数を使う"
    note: "from importした名前をそのまま呼ぶ"
  - label: "直接実行と区別する"
    note: "__name__が__main__のときだけ動かす"
visual:
  kind: tree
  mode: tree
  question: "main.pyからhelloを呼ぶとき、どのファイルがどうつながる?"
  legend:
    - { key: entry, label: "入口", tone: blue }
    - { key: used, label: "使われる", tone: green }
  valueLabel: "役割"
  items:
    - { id: root, label: "project/", tag: "フォルダ" }
    - { id: main, label: "main.py", parent: root, tag: "モジュール" }
    - { id: pkg, label: "mypkg/", parent: root, tag: "パッケージ" }
    - { id: init, label: "__init__.py", parent: pkg, tag: "目印" }
    - { id: greet, label: "greet.py", parent: pkg, tag: "モジュール" }
  steps:
    - short: "分ける"
      values: { greet: "hello()を定義" }
      focus: [greet]
      verdict: "処理をgreet.pyというモジュールに切り出す"
    - short: "まとめる"
      values: { pkg: "mypkgパッケージ", init: "パッケージの目印" }
      focus: [pkg, init]
      verdict: "__init__.pyのあるmypkg/が、ひとまとまりのパッケージになる"
    - short: "import"
      state: { main: entry, greet: used }
      values: { main: "from mypkg.greet import hello" }
      focus: [main, greet]
      verdict: "ドットでたどる名前で、必要な関数だけを取り込む"
    - short: "使う"
      values: { main: "hello() → 'hello'" }
      focus: [main]
      verdict: "取り込んだhello()を、そのまま関数として呼べる"
    - short: "直接実行"
      values: { main: "__name__ == '__main__'" }
      focus: [main]
      verdict: "○ 直接実行したファイルだけ__name__が__main__になり、入口の処理を分けられる"
  summary: "モジュールはファイル、パッケージはフォルダ。importのドットは、その階層をたどる道筋である。"
tips:
  - ファイル名をmath.pyなど標準ライブラリと同じ名前にすると、本物を隠してしまう。
  - importしただけで処理が走るコードは避け、入口は__main__の判定の中に置く。
  - 循環importで落ちたら、共通部分を第三のモジュールへ切り出すとほどける。
---

## 概要

モジュールは `.py` ファイル1つ、パッケージはモジュールをまとめたフォルダ。`import` で他のファイルの関数やクラスを取り込んで再利用でき、名前の衝突もモジュール名で分けられる。

## 基礎文法

```python
# mypkg/greet.py
def hello():
    return "hello"

# main.py
from mypkg.greet import hello

print(hello())    # hello
print(__name__)   # __main__
```

- `import mypkg.greet` と書くと、使うときに `mypkg.greet.hello()` と名前をたどる
- `__init__.py` のあるフォルダは通常パッケージで、取り込み時に実行される(空でもよい)。無いフォルダも名前空間パッケージとして扱われる場合がある
- 直接実行されたファイルの `__name__` は `"__main__"`、importされた側はモジュール名になる

## つまずきやすい点

- 自作ファイルに `math.py` のような標準ライブラリと同じ名前を付けると、`import math` が自作側を指してしまう
- モジュールのトップレベルに書いた処理は、importされた瞬間に実行される。入口の処理は `if __name__ == "__main__":` の中へ置く
- 互いにimportし合う循環importは、片方が未定義のまま参照されてエラーになりやすい

## 実装例(コード)

```python
# calc.py
def add(a, b):
    return a + b

if __name__ == "__main__":
    print(add(2, 3))  # 直接実行したときだけ 5 を表示する
```
