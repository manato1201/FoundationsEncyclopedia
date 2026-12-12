---
name: 再帰の基礎
category: IT知識
subcategory: データ構造・計算量
masteryBadge: next
summary: 関数が自分自身を呼び出すことで、問題をより小さな同じ形の問題に分解して解く手法。
operationSteps:
  - label: factorial(4)を呼ぶ
    note: 4 * factorial(3) の形に分解し、答え待ちになる
  - label: 小さい問題を呼ぶ
    note: factorial(3)、factorial(2)と、同じ形で小さくしていく
  - label: 基底ケースに届く
    note: factorial(1)は再帰せず1を返す
  - label: 戻りながら掛ける
    note: 2*1=2、3*2=6と、呼び出し元へ答えが戻る
  - label: 最終結果を得る
    note: 4*6=24が返り、スタックが空になる
visual:
  code: |-
    def factorial(n):
        if n <= 1:
            return 1
        return n * factorial(n - 1)

    factorial(4)
  kind: trace
  language: python
  panes:
    - vars
    - stack
    - output
  question: factorial(4)は、どう分解されて24になる?
  steps:
    - line: 6
      short: factorial(4)
      stack:
        - fn: factorial(4)
          note: 4 * factorial(3) 待ち
      verdict: 4 * factorial(3) に分解して答えを待つ
    - line: 4
      short: 小さく呼ぶ
      stack:
        - fn: factorial(4)
          note: 4 * ? 待ち
        - fn: factorial(3)
          note: 3 * ? 待ち
        - fn: factorial(2)
          note: 2 * ? 待ち
      verdict: 呼び出しが3段積まれる。次にfactorial(1)を呼ぶと4段になる。まだ答えは出ていない
    - line: 3
      set:
        ans: '1'
      short: 基底ケース
      stack:
        - fn: factorial(4)
          note: 4 * ? 待ち
        - fn: factorial(3)
          note: 3 * ? 待ち
        - fn: factorial(2)
          note: 2 * 1
        - fn: factorial(1)
          note: 1を返す
      verdict: factorial(1)は再帰せず1を返す（最大で4段）
    - line: 4
      set:
        ans: '6'
      short: 戻りながら掛ける
      stack:
        - fn: factorial(4)
          note: 4 * 6
      verdict: 2*1=2、3*2=6と戻りながら掛け算が進む
    - line: 6
      output: '24'
      set:
        ans: '24'
      short: 結果
      stack: []
      verdict: ○ 4*6=24。スタックが空になって終わる
  summary: 基底ケースで止まり、戻りながら答えが組み上がる。基底ケースを忘れるとスタックオーバーフローになる。
  vars:
    - id: ans
      label: 戻り値
tips:
  - 基底ケースと、引数が必ず小さくなることを先に書き、最小の入力で確かめるとよい
  - 深さが数万になる再帰はループに書き換え、スタックオーバーフローを避けるとよい
  - 同じ計算を繰り返す再帰では、結果を保存する動的計画法に切り替えると速くなる
---

## 概要

再帰は、関数が自分自身を呼び出すことで、問題をより小さな(しかし同じ構造の)部分問題に分解して解く手法。木構造の走査、階乗の計算、[クイックソート](/foundations/big-o-basics)のような分割統治アルゴリズムなど、幅広い場面で使われる。

## 基礎文法

```python
def factorial(n: int) -> int:
    if n <= 1:  # 基底ケース: これ以上分解できない最小の問題
        return 1
    return n * factorial(n - 1)  # 再帰ケース: より小さな問題に分解する

factorial(5)  # 5 * 4 * 3 * 2 * 1 = 120
```

再帰関数には必ず2つの要素が必要:

- **基底ケース**: これ以上再帰しない、直接答えが分かる最小の問題
- **再帰ケース**: 問題をより小さな同じ形の問題に分解し、自分自身を呼び出す部分

## つまずきやすい点

- 基底ケースを書き忘れる(または条件を誤る)と、無限に自分自身を呼び出し続け、最終的にコールスタックが溢れて「スタックオーバーフロー」を起こす
- 再帰は直感的に書ける反面、呼び出しのたびに新しいスタックフレームが積まれるため、深い再帰(数万階層等)はメモリと速度の両面でコストがかかる。多くの言語はループ(反復)の方が同じ処理を高速に実行できることが多い
- 「末尾再帰」(自分自身の呼び出しが関数の最後の処理である形)は、一部の言語・処理系ではループと同等の効率に最適化される(末尾呼び出し最適化)が、C#やJavaScript、Pythonの標準的な処理系はこの最適化を行わないため、末尾再帰であっても深い再帰ではスタックオーバーフローのリスクが残る

## 実装例(コード)

```python
# 再帰を使ったフィボナッチ数列(素朴な実装、非効率な例としても有名)
def fibonacci(n: int) -> int:
    if n <= 1:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)  # 同じ計算を何度も繰り返してしまう
```
