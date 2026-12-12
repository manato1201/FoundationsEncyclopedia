---
name: 変数宣言と型の基礎
category: プログラミング言語
subcategory: Python
masteryBadge: done
summary: Pythonは動的型付け言語。変数に型宣言は不要で、代入された値によって型が決まり、後から変わることもできる。
operationSteps:
  - label: "代入で変数を作る"
    note: "x = 10 と書くだけでよい(型宣言は不要)"
  - label: "値が型を持つ"
    note: "変数ではなく、値が型を持つ(動的型付け)"
  - label: "再代入で型が変わる"
    note: "x = \"a\" のように、別の型の値を入れられる"
  - label: "type()で型を確認する"
    note: "実行中に、型を調べられる"
  - label: "型ヒントで意図を示す"
    note: "x: int = 10 のように書ける(強制はされない)"
visual:
  code: |-
    score = 100
    print(type(score))
    score = "100点"
    print(type(score))
    a = [1, 2, 3]
    b = a
    b.append(4)
    print(a)
    count: int = 10
    count = "十"
    print(count)
  kind: trace
  language: python
  panes:
    - vars
    - output
  question: score に別の型を代入したら、型はどうなる?
  steps:
    - line: 1
      set:
        score: '100'
      short: 代入
      verdict: score = 100 と書くだけで変数ができる。型宣言は不要
    - line: 2
      output: <class 'int'>
      short: 値が型を持つ
      verdict: 型を持つのは変数ではなく値100の方で、type(score) は int
    - line: 4
      output: <class 'str'>
      set:
        score: '''100点'''
      short: 再代入
      verdict: 同じ score に文字列を入れ直すと、指す値が変わって str になる
    - line: 8
      output: '[1, 2, 3, 4]'
      set:
        a: '[1, 2, 3, 4]'
        b: '[1, 2, 3, 4]'
      short: 同じリストを指す
      verdict: b = a は同じリストへの名札。b.append(4) で a も [1, 2, 3, 4] になる
    - line: 11
      output: 十
      set:
        count: '''十'''
      short: 型ヒント
      verdict: '○ count: int と書いても実行時は強制されず、"十" の代入がそのまま通る'
  summary: 変数は値への名札で、型は値が持つ。再代入で指す値も型も変わり、型ヒントは意図の表明であって強制ではない。
  vars:
    - id: score
      label: score
    - id: a
      label: a
    - id: b
      label: b
    - id: count
      label: count
tips:
  - 型が分からなくなったらtype()で実行中に確かめ、変数ではなく値の型として読む。
  - リストを別の変数に代入すると同じ実体を指すので、独立させたいときはコピーを作る。
  - 型ヒントの誤りは実行時に止まらないため、mypy等の静的解析をCIに入れて確かめる。
---

## 概要

Pythonは「動的型付け」言語で、[C#の変数宣言と型の基礎](/foundations/csharp-variables-and-types-basics)のように型を明示する必要がない。変数は単なる「値への名札」のようなもので、同じ変数名に後から異なる型の値を再代入することもできる。

## 基礎文法

```python
score = 100          # int型として扱われる
name = "Player"      # str型
is_active = True     # bool型

score = "100点"       # 同じ変数に別の型を再代入できる(動的型付け)

# 型ヒント(Python 3.5以降): 型を明示できるが、実行時には強制されない
count: int = 10
```

- 型ヒント(`count: int`)はエディタやmypyのような静的解析ツールが読むためのものであり、実行時にPython自体がこの型を強制するわけではない

## つまずきやすい点

- 「型がない」わけではなく、「変数に型の縛りがない」だけで、値そのものは常に型を持つ(`type(score)`で確認できる)。「動的型付け=型がない」という誤解をしやすいが、正確には「変数と型の結びつきが緩い」というのが実態
- 型ヒントを書いても、実行時に間違った型を代入するコードはエラーにならずそのまま実行されてしまう。型の誤りを実行前に検出したい場合は、mypyのような別の静的解析ツールをCI等に組み込む必要がある
- 複数の変数が同じ値を指す場合(`a = b = [1, 2, 3]`)、一方を変更すると他方にも影響することがある(ミュータブルなオブジェクトの場合)。C#の参照型・値型の区別と同様の注意が必要になる

## 実装例(コード)

```python
# ミュータブル(リスト)とイミュータブル(整数)の挙動の違い
a = [1, 2, 3]
b = a
b.append(4)
print(a)  # [1, 2, 3, 4] (aも変更されている、同じリストを指しているため)

x = 10
y = x
y += 1
print(x)  # 10 (xは変わらない、整数はイミュータブル)
```
