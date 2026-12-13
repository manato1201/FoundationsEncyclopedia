---
name: 例外処理の基礎(Python)
category: プログラミング言語
subcategory: Python
summary: try/exceptで失敗しうる処理を受け止め、elseとfinallyで正常時と後始末を分けて書く仕組み。
operationSteps:
  - label: "失敗しうる処理をtryに置く"
    note: "変換や入出力など、例外が起きうる行だけを囲む"
  - label: "正常に進む"
    note: "例外が起きなければexceptは飛ばされる"
  - label: "finallyが先に動く"
    note: "returnの値が返る前にfinallyが実行される"
  - label: "例外をexceptで受け止める"
    note: "ValueErrorのように、種類を指定して捕まえる"
  - label: "後始末をしてから結果を返す"
    note: "成功でも失敗でもfinallyを通る"
visual:
  kind: graph
  question: "parse('42')とparse('x')で、doneと結果はどの順に出る?"
  directed: true
  legend:
    - { key: go, label: "通る道", tone: green, mark: "→" }
    - { key: skip, label: "飛ばされる", tone: gray, mark: "×" }
    - { key: fin, label: "finally(必ず通る)", tone: violet, mark: "終" }
    - { key: ng, label: "例外の道", tone: pink, mark: "!" }
  nodes:
    - { id: try, label: "try", x: 10, y: 50 }
    - { id: ok, label: "int成功", x: 40, y: 18 }
    - { id: ng, label: "ValueError", x: 40, y: 82 }
    - { id: fin, label: "finally", x: 70, y: 50 }
    - { id: out, label: "結果を返す", x: 93, y: 50 }
  edges:
    - { from: try, to: ok, label: "'42'" }
    - { from: try, to: ng, label: "'x'" }
    - { from: ok, to: fin }
    - { from: ng, to: fin }
    - { from: fin, to: out }
  steps:
    - short: "try"
      nodes: { try: go }
      notes: { try: "int(text)" }
      focus: [try]
      verdict: "int変換は失敗しうるので、tryの中に置く。道は成功と例外に分かれる"
    - short: "成功"
      nodes: { ok: go, ng: skip }
      edges: { "try>ok": go, "try>ng": skip }
      notes: { ok: "42(返る直前)" }
      focus: [ok]
      verdict: "例外は起きず、exceptの道は飛ばされる。ただし、まだ返らない"
    - short: "finally"
      nodes: { fin: fin, out: go }
      edges: { "ok>fin": fin, "fin>out": go }
      notes: { fin: "done", out: "42" }
      focus: [fin, out]
      callout: { value: "done→42", label: "出力の順" }
      verdict: "○ finallyのdoneが先に出て、その後に戻り値42が表示される"
    - short: "except"
      nodes: { ok: skip, ng: ng }
      edges: { "try>ok": skip, "try>ng": ng }
      notes: { ng: "-1(返る直前)" }
      focus: [ng]
      verdict: "int('x')はValueErrorになり、except側のreturn -1へ進む"
    - short: "後始末"
      edges: { "ng>fin": fin }
      notes: { out: "-1" }
      focus: [fin, out]
      callout: { value: "done→-1", label: "失敗時も同じ" }
      verdict: "○ 失敗時もfinallyへ合流する。出力はdone、42、done、-1の順になる"
  summary: "exceptは例外の種類ごとに受け止め、finallyは通常の制御では成功・失敗・returnのいずれでも最後に通る。"
tips:
  - exceptに裸のexcept:を使わず、ValueErrorなど想定した種類だけを指定して捕まえる。
  - tryは失敗しうる行だけに絞り、関係ない行のバグまで受け止めないようにする。
  - finallyの中でreturnすると元の戻り値や例外を上書きするので、後始末だけに使う。
---

## 概要

例外は、処理が続けられない事態を呼び出し元へ知らせる仕組み。`try`の中で例外が起きると残りの行は飛ばされ、一致する`except`へ移る。`else`は例外が起きなかったときだけ、`finally`は成功・失敗・`return`のいずれでも最後に実行される。

## 基礎文法

```python
def parse(text):
    try:
        value = int(text)
    except ValueError:
        return -1
    else:
        return value
    finally:
        print("done")

print(parse("42"))  # done の後に 42
print(parse("x"))   # done の後に -1
```

- `except ValueError as e:` と書くと、例外オブジェクトを `e` で受け取れる
- 自分で例外を起こすときは `raise ValueError("...")` と書く
- 複数の種類は `except (ValueError, TypeError):` とまとめて受け止められる

## つまずきやすい点

- `finally` の中で `return` すると、`try` や `except` の戻り値や、伝播中の例外まで上書きしてしまう
- 広すぎる `except Exception:` は、タイプミスによる `NameError` のようなバグまで隠してしまう
- `else` は「例外が起きなかったときだけ」実行される。`try` 本体を短く保つために使う

## 実装例(コード)

```python
def divide(a, b):
    if b == 0:
        raise ValueError("0では割れない")
    return a / b

try:
    print(divide(10, 2))  # 5.0
    print(divide(10, 0))
except ValueError as e:
    print("エラー:", e)  # エラー: 0では割れない
```
