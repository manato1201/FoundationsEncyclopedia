---
name: パターンマッチ(match文)の基礎(Python)
category: プログラミング言語
subcategory: Python
summary: "Python 3.10以降のmatch文で、値の形を見て分岐しながら中身を取り出す書き方。"
operationSteps:
  - label: "辞書の形に当てる"
    note: "キーと値のパターンで照合する"
  - label: "中身を変数に取り出す"
    note: "xとyがそのまま束縛される"
  - label: "並びの形に当てる"
    note: "[a, b]は要素2つのリストやタプル等の並びに当たる(文字列は除く)"
  - label: "取り出した値で計算する"
    note: "aとbを使って結果を作る"
  - label: "どれにも当たらなければ_へ"
    note: "_は残り全部を受ける"
visual:
  kind: trace
  question: "辞書・リスト・数値を渡すと、どのcaseの形に当たる?"
  language: python
  code: |
    def describe(v):
        match v:
            case {"type": "point", "x": x, "y": y}:
                return f"point {x},{y}"
            case [a, b]:
                return f"pair {a}+{b}={a + b}"
            case _:
                return "other"
    print(describe({"type": "point", "x": 1, "y": 2}))
    print(describe([3, 4]))
    print(describe(9))
  vars: [{ id: v, label: "v" }, { id: x, label: "x" }, { id: y, label: "y" }, { id: a, label: "a" }, { id: b, label: "b" }]
  panes: [vars, output]
  steps:
    - short: "辞書"
      line: 3
      set: { v: "{\"type\": \"point\", \"x\": 1, \"y\": 2}" }
      verdict: "typeがpointでxとyを持つ辞書は、同じ形のcaseに当たる"
    - short: "取り出す"
      line: 4
      set: { x: "1", y: "2" }
      output: "point 1,2"
      verdict: "照合と同時にxとyへ値が束縛され、そのまま文字列に使える"
    - short: "リスト"
      line: 5
      set: { v: "[3, 4]", x: null, y: null }
      verdict: "要素2つの並び[3, 4]は、[a, b]の形に当たる"
    - short: "計算"
      line: 6
      set: { a: "3", b: "4" }
      output: "pair 3+4=7"
      verdict: "取り出したaとbで、3 + 4 = 7まで計算できる"
    - short: "残り"
      line: 8
      set: { v: "9", a: null, b: null }
      output: "other"
      verdict: "○ 数値9は上の形に当たらず、_が受けてotherを返す"
  summary: "match文は値の形の照合と中身の取り出しを1つのcaseで同時に行う。"
tips:
  - case x:と書くと定数との比較でなく変数への束縛になるので、定数はドット付きで書く。
  - 辞書パターンは余分なキーがあっても当たるため、完全一致を期待しないようにする。
  - ガード条件はcase [a, b] if a < b:の形で、形の照合の後に追加できる。
---

## 概要

`match` 文(Python 3.10以降)は、値の形(構造)を見て分岐し、同時に中身を変数へ取り出す仕組み。辞書やリストの形で処理を分ける場面で、`if` と添字アクセスの繰り返しを置き換えられる。

## 基礎文法

```python
def describe(v):
    match v:
        case {"type": "point", "x": x, "y": y}:
            return f"point {x},{y}"
        case [a, b]:
            return f"pair {a}+{b}={a + b}"
        case _:
            return "other"

print(describe({"type": "point", "x": 1, "y": 2}))  # point 1,2
print(describe([3, 4]))                            # pair 3+4=7
print(describe(9))                                 # other
```

- `case _:` は残り全部を受けるワイルドカード
- `case [a, b] if a < b:` のように、ガード条件を後ろに付けられる
- 文字列や数値のリテラルも、そのままパターンとして書ける

## つまずきやすい点

- `case x:` は「xと等しいか」ではなく、どんな値にも当たって `x` へ束縛する。定数と比較したいときは `case Color.RED:` のようにドット付きの名前を使う
- 辞書パターンは、指定したキーが揃っていれば余分なキーがあっても当たる
- Python 3.9以前では使えない。対象環境の版を確認する

## 実装例(コード)

```python
def handle(event):
    match event:
        case {"kind": "click", "x": x, "y": y}:
            return f"click at {x},{y}"
        case {"kind": "key", "code": code}:
            return f"key {code}"
        case _:
            return "unknown"

print(handle({"kind": "click", "x": 10, "y": 20}))  # click at 10,20
print(handle({"kind": "key", "code": "Enter"}))     # key Enter
```
