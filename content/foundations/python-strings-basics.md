---
name: 文字列の基礎(char型を持たない設計)
category: プログラミング言語
subcategory: Python
masteryBadge: done
summary: PythonにはC#やC++にあるchar(1文字専用の型)が存在せず、1文字も「長さ1の文字列」として扱われる。
operationSteps:
  - label: "char型はない"
    note: "1文字も、長さ1の文字列として扱う"
  - label: "インデックスで1文字を取得する"
    note: "s[0] で、先頭の文字列を取得する"
  - label: "スライスで一部を取り出す"
    note: "s[1:3] のように、範囲を指定する"
  - label: "文字列は不変"
    note: "書き換えると、新しい文字列ができる"
  - label: "f文字列で値を埋め込む"
    note: "f\"{name}さん\" のように、変数を差し込む"
visual:
  colLabel: インデックス
  cols:
    - '0'
    - '1'
    - '2'
    - '3'
    - '4'
    - '5'
  kind: grid
  legend:
    - key: ch
      label: 1文字(str型)
      mark: 字
      tone: blue
    - key: pick
      label: 取り出した範囲
      mark: 取
      tone: amber
    - key: new
      label: 新しい文字列
      mark: 新
      tone: green
  question: name = "Player" の name[0] は何型で、書き換えはできる?
  rowLabel: 文字列
  rows:
    - name
    - 結果
  steps:
    - cells:
        0,0: ch
        0,1: ch
        0,2: ch
        0,3: ch
        0,4: ch
        0,5: ch
      short: charはない
      values:
        0,0: P
        0,1: l
        0,2: a
        0,3: 'y'
        0,4: e
        0,5: r
      verdict: '"Player" は6文字の str。1文字専用の char 型はない'
    - cells:
        0,0: pick
      focus:
        - 0,0
      short: 1文字取得
      verdict: name[0] は "P" で、これも長さ1の str 型になる
    - cells:
        0,0: ch
        0,1: pick
        0,2: pick
      focus:
        - 0,1
        - 0,2
      short: スライス
      verdict: name[1:3] はインデックス1から3の手前までで "la" になる
    - cells:
        1,0: new
        1,1: new
        1,2: new
        1,3: new
        1,4: new
        1,5: new
      short: 不変
      values:
        1,0: X
        1,1: l
        1,2: a
        1,3: 'y'
        1,4: e
        1,5: r
      verdict: name[0] = "X" はエラー。list化して直し join すると新しい "Xlayer" ができる
    - cells:
        1,0: pick
        1,1: pick
        1,2: pick
        1,3: pick
        1,4: pick
        1,5: pick
      short: f文字列
      values:
        1,0: P
        1,1: l
        1,2: a
        1,3: 'y'
        1,4: e
        1,5: rさん
      verdict: ○ f"{name}さん" で変数を差し込み "Playerさん" になる
  summary: Pythonに char 型はなく、1文字も長さ1の str。文字列は不変で、書き換えは新しい文字列を作ることで行う。
tips:
  - 文字を書き換えたいときはlist(name)で分解し、直してから"".joinで戻す。
  - 大量の文字列連結は+=を繰り返さず、部品をリストに集めてjoinで一度に繋ぐ。
  - 日本語も基本は1文字が1要素（コードポイント）として数えられるので、lenやスライスはおおむね文字数として読める。結合文字などでは見た目の文字数とずれる。
---

## 概要

Pythonには、[C#](/foundations/csharp-strings-basics)や[C++](/foundations/cpp-strings-basics)にあるような「1文字を表す専用の型(char)」が存在しない。文字列(`str`)は最初からイミュータブルな文字のシーケンスであり、1文字を取り出しても、それは「長さ1の文字列」として扱われる。

## 基礎文法

```python
name = "Player"
first_char = name[0]    # "P" (これも str型。charという専用型ではない)
print(type(first_char))  # <class 'str'>

# str自体がイミュータブル(char配列のように直接書き換えられない)
# name[0] = "X"  # エラー: 'str' object does not support item assignment

chars = list(name)       # 1文字ずつのリストに変換すれば要素の書き換えが可能
chars[0] = "X"
modified = "".join(chars)  # "Xlayer"
```

## つまずきやすい点

- 「char型がない」ため、C#の`char[]`のような「文字の配列」を扱いたい場合は、文字列を`list()`で分解するか、`bytearray`のような別の型を使う必要がある。C系言語の「文字列は結局char配列」という前提知識がそのまま通用しない
- `str`はイミュータブルなため、C#の[文字列とchar配列の基礎](/foundations/csharp-strings-basics)と同様、ループ内での文字列連結(`+=`)は新しい文字列オブジェクトを毎回生成する。大量の連結には`"".join(list)`を使う方が効率的
- 日本語のような複数バイトを要する文字も、Pythonの`str`では「1文字=1要素」として扱われる(Python 3の文字列はUnicodeコードポイント単位)。C#の`char`がUTF-16コードユニット単位で、絵文字等でズレることがあるのとは異なる設計になっている

## 実装例(コード)

```python
# join()を使った効率的な文字列構築
items = ["Sort", "Search", "Tree"]
result = ", ".join(items)  # "Sort, Search, Tree"
```
