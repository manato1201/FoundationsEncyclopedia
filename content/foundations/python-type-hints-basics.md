---
name: 型ヒントの基礎(Python)
category: プログラミング言語
subcategory: Python
summary: 引数や戻り値に型を注釈して意図を伝え、静的検査ツールに誤りを指摘させる仕組み。実行時には強制されない。
operationSteps:
  - label: "引数と戻り値に注釈する"
    note: "def add(a: int, b: int) -> int の形"
  - label: "想定どおりに呼ぶ"
    note: "数値を渡せば、数値が返る"
  - label: "注釈と違う型を渡す"
    note: "実行時には止められず、そのまま動く"
  - label: "注釈は情報として残る"
    note: "通常は__annotations__に記録される(遅延評価の設定では文字列等になる)"
  - label: "検査はツールに任せる"
    note: "mypyなどが実行前に食い違いを指摘する"
visual:
  kind: zones
  question: "intと注釈した引数へ文字列を渡すと、実行時に止まる?"
  legend:
    - { key: declared, label: "注釈の宣言", tone: blue, mark: "注" }
    - { key: passed, label: "そのまま通る", tone: green, mark: "通" }
    - { key: flagged, label: "検査で指摘", tone: pink, mark: "指" }
  zones:
    - { id: code, label: "コードの注釈", note: "a: int, b: int" }
    - { id: runtime, label: "実行時", note: "止めない" }
    - { id: checker, label: "静的検査 mypy", note: "実行前に見る" }
  items:
    - { id: ann, label: "__annotations__" }
    - { id: ok, label: "add(2, 3) → 5" }
    - { id: bad, label: "add(\"a\", \"b\") → \"ab\"" }
  steps:
    - short: "注釈"
      place: { ann: code }
      state: { ann: declared }
      zoneFocus: [code]
      verdict: "aとbはint、戻り値もintという意図を宣言する"
    - short: "正常"
      place: { ok: runtime }
      state: { ok: passed }
      highlight: [ok]
      verdict: "想定どおり数値を渡せば、2 + 3で5が返る"
    - short: "違反"
      place: { bad: runtime }
      state: { bad: passed }
      highlight: [bad]
      verdict: "× 止まらない。文字列同士の+がそのまま実行され、abが返る"
    - short: "記録"
      highlight: [ann]
      verdict: "注釈は__annotations__に情報として残るだけである"
    - short: "検査"
      place: { bad: checker }
      state: { bad: flagged }
      zoneFocus: [checker]
      verdict: "○ 食い違いの検出はmypyなどの静的検査に任せ、実行時の保証とは分ける"
  summary: "型ヒントは意図の宣言と静的検査のためのもので、実行時の型チェックではない。"
tips:
  - Noneも返る関数はint | Noneと書き、呼び出し側にNoneの場合の処理を意識させる。
  - リストの中身まで示すときはlist[int]と書き、要素の型まで検査できるようにする。
  - 実行時に型を確かめたい場面では、isinstanceで自分で検査する処理を別に書く。
---

## 概要

型ヒント(型注釈)は、変数・引数・戻り値に想定する型を書く仕組み。読み手への説明になり、mypyなどの静的型検査ツールが実行前に食い違いを指摘できる。ただしPython本体は実行時に注釈を強制しない。

## 基礎文法

```python
def greet(name: str, times: int = 1) -> str:
    return (name + " ") * times

scores: list[int] = [80, 90]
maybe: int | None = None

print(greet("Aoi", 2))  # Aoi Aoi
print(scores, maybe)    # [80, 90] None
```

- `list[int]` のように、入れ物の中身の型まで書ける(Python 3.9以降)
- `int | None` は「intかNone」の意味(Python 3.10以降の書き方)
- 戻り値がない関数は `-> None` と書く

## つまずきやすい点

- 注釈と違う型を渡しても例外にはならない。文字列同士の `+` のように、演算が成立すればそのまま動く
- 注釈を書いただけでは検査は走らない。mypyなどのツールを別途実行して初めて指摘が得られる
- `x: int` と書いただけでは変数は作られない。値の代入が別に必要になる

## 実装例(コード)

```python
def average(values: list[float]) -> float:
    if not values:
        raise ValueError("空のリスト")
    return sum(values) / len(values)

print(average([10.0, 20.0, 30.0]))  # 20.0
```
