---
name: for/whileループの基礎
category: プログラミング言語
subcategory: Python
masteryBadge: done
summary: Pythonのfor文はC系言語と発想が異なり「イテラブルを順に取り出す」ことに特化している。
operationSteps:
  - label: "for文はイテラブルから取り出す"
    note: "for x in 列 で、要素を順に取り出す"
  - label: "rangeで回数を指定する"
    note: "for i in range(5) で、0から4まで回る"
  - label: "while文は条件で繰り返す"
    note: "条件が真のあいだ、繰り返す"
  - label: "breakとcontinueで制御する"
    note: "抜ける、次の回へ進む"
  - label: "elseで正常終了を判定する"
    note: "ループが break されずに終わったときに、else が実行される"
visual:
  code: |-
    for score in [90, 80, 70]:
        print(score)
    for i in range(5):
        print(i)
    hp = 30
    while hp > 0:
        hp -= 10
    print("hp:", hp)
    for item in ["Sort", "Tree"]:
        if item == "Tree":
            break
    else:
        print("見つかりませんでした")
  kind: trace
  language: python
  panes:
    - vars
    - output
  question: for・range・while・for-else は、それぞれ何回回る?
  steps:
    - line: 2
      output: |-
        90
        80
        70
      set:
        score: '70'
      short: forで取り出す
      verdict: for score in [90, 80, 70] は要素を順に取り出し、3回回る
    - line: 4
      output: |-
        0
        1
        2
        3
        4
      set:
        i: '4'
      short: range
      verdict: range(5) は 0 から 4 までの5個。5自体は含まれない
    - line: 7
      output: 'hp: 0'
      set:
        hp: '0'
      short: while
      verdict: hp は 30→20→10→0 と減り、条件 hp > 0 が偽になって止まる
    - line: 11
      short: break
      verdict: item が "Tree" の回で break し、ループを抜ける
    - line: 12
      short: else
      verdict: ○ break で抜けたので else は実行されず、「見つかりませんでした」は出ない
  summary: for はイテラブルから取り出し、回数は range、条件は while。for-else の else は break されずに終わったときだけ実行される。
  vars:
    - id: score
      label: score
    - id: i
      label: i
    - id: hp
      label: hp
tips:
  - インデックスと値の両方が要るときはrange(len(...))ではなくenumerateで回す。
  - for-elseは「見つからなかったとき」の処理と読み替えると、意図を取り違えにくい。
  - ループ変数は1回でも回れば終わった後も残るので、同名の変数を外で使うときは上書きに注意する（空の列では束縛されない）。
---

## 概要

Pythonの`for`文は、C#/C++のような「初期化・条件・更新」を書く形式([forループの実行フロー](/foundations/for-loop-flow)参照)ではなく、「イテラブル(リストや`range`等)から要素を順に取り出す」ことに特化した構文。回数を指定した繰り返しをしたい場合は`range()`と組み合わせる。

## 基礎文法

```python
# for: イテラブルから要素を順に取り出す
for score in [90, 80, 70]:
    print(score)

# 回数を指定した繰り返しはrange()と組み合わせる
for i in range(5):  # 0, 1, 2, 3, 4
    print(i)

# while: 条件が満たされる間繰り返す
hp = 100
while hp > 0:
    hp -= 10

# for-elseという珍しい構文: breakされずにループが終わった場合だけelseが実行される
for item in items:
    if item == target:
        break
else:
    print("見つかりませんでした")
```

## つまずきやすい点

- Pythonには、C系言語のような`for (int i = 0; i < n; i++)`という書き方がない。「インデックスが必要な場合はrange()やenumerate()を使う」という発想の転換が、C系言語出身者には最初のハードルになりやすい
- `for-else`構文の`else`は「ループがbreakされずに正常終了した場合」に実行される、という直感に反する意味を持つ。「elseはif文専用」という思い込みがあると、この構文の意図を誤解しやすい
- ループ変数(`for i in range(5)`の`i`)は、ループを抜けた後もスコープに残り続ける。C#やJavaのようにブロックスコープで閉じられないため、ループの外で同名の変数を意図せず上書きしてしまうことがある

## 実装例(コード)

```python
# enumerate()でインデックスと値を同時に取得する典型パターン
items = ["Sort", "Search", "Tree"]
for i, item in enumerate(items):
    print(f"{i}: {item}")
```
