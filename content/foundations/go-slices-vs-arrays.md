---
name: スライスと配列の違い
category: プログラミング言語
subcategory: Go
masteryBadge: review
summary: 固定長の配列と、それを参照する可変長のビューであるスライス。Goで日常的に使うのはほぼスライス。
operationSteps:
  - label: "配列は固定長"
    note: "[3]int のように、長さが型の一部"
  - label: "スライスは配列の一部を指す"
    note: "配列の、ある範囲を参照する"
  - label: "スライスは長さと容量を持つ"
    note: "len と cap で、表示と余裕を確認する"
  - label: "appendで追加する"
    note: "容量が足りなければ、新しい配列へ作り直される"
  - label: "共有に注意する"
    note: "同じ配列を指すスライスは、変更が互いに見える"
visual:
  kind: grid
  question: sub[0] を 100 に変えると、元のスライスはどうなる?
  legend:
    - key: arr
      label: 内部配列
      tone: blue
      mark: 配
    - key: view
      label: スライスの範囲
      tone: green
      mark: 範
    - key: changed
      label: 変更が伝わった
      tone: amber
      mark: 変
  rows:
    - 旧内部配列
    - 新内部配列
  cols:
    - '0'
    - '1'
    - '2'
    - '3'
  rowLabel: ''
  colLabel: 添字
  initial:
    - - '1'
      - '2'
      - '3'
      - ''
    - - ''
      - ''
      - ''
      - ''
  steps:
    - short: 配列は固定長
      cells:
        0,0: arr
        0,1: arr
        0,2: arr
      focus:
        - 0,2
      callout:
        value: '[3]int'
        label: 長さが型の一部
      verdict: 配列 [3]int は長さ3で固定。要素を足すことはできない
    - short: 一部を指す
      cells:
        0,1: view
        0,2: view
      focus:
        - 0,1
        - 0,2
      verdict: スライスは内部配列の一部を指すビュー。ここでは添字1〜2の範囲を見る
    - short: lenとcap
      callout:
        value: 'slice: len 3 / cap 3'
        label: 長さと容量(subはlen 2 / cap 2)
      verdict: len は見えている長さ、cap は内部配列の余裕。元のsliceはいま両方3で、余裕はない
    - short: append
      cells:
        1,0: arr
        1,1: arr
        1,2: arr
        1,3: arr
      values:
        1,0: '1'
        1,1: '2'
        1,2: '3'
        1,3: '4'
      focus:
        - 1,3
      verdict: append で 4 を足すとcapを超えるため、新しい内部配列へコピーされてから入る。旧配列はそのまま残る
    - short: 共有に注意
      cells:
        1,1: changed
      values:
        1,1: '100'
      focus:
        - 1,1
      verdict: △ append後のsliceから作る sub := slice[1:3] の sub[0]=100 は、同じ新配列を指す slice[1] も 100 に変える
  summary: 配列は固定長でコピーされる。スライスは内部配列へのポインタ・len・cap を持つビューで、部分スライスは元と共有する。
tips:
  - append の戻り値を受け取り直しているか確かめる。受けないと追加が反映されないことがある
  - 部分スライスを長く保持するときは、元の大きな配列まで生き続けないか確かめるとよい
  - 関数へ渡したスライスの要素変更は呼び出し元にも見えるので、共有してよいか先に決めるとよい
---

## 概要

Go言語には「配列(array)」と「スライス(slice)」という似て非なる2つのデータ構造がある。配列は長さが型の一部であり固定長、スライスは配列の一部(または全体)を指す可変長の「ビュー」。実務コードのほとんどはスライスを使う。

## 基礎文法

```go
var arr [3]int = [3]int{1, 2, 3} // 配列: 長さ3が型の一部([3]int)

slice := []int{1, 2, 3}          // スライス: リテラルで直接作成
slice = append(slice, 4)         // 要素を追加(必要なら内部でarrayが再確保される)

sub := slice[1:3]                // 元のスライスの一部を指す新しいスライス(内部配列は共有)
```

## つまずきやすい点

- スライスは内部的に「配列へのポインタ・長さ・容量」の3つを持つ構造体。スライスから作った別のスライス(`slice[1:3]`のような部分スライス)は元の配列を共有しているため、片方を変更するともう片方にも影響することがある
- `append`は容量が足りている場合は元の配列をそのまま使うが、容量を超えると新しい配列を確保してコピーする。この挙動の違いにより、「`append`した結果を別の変数で受けなかったため変更が反映されない」というバグが起きやすい(戻り値を必ず使う必要がある)
- 配列を関数に渡すと値渡しでコピーされる(サイズが大きいと高コスト)のに対し、スライスを渡すと内部のポインタがコピーされるだけで、実質的に参照渡しに近い挙動になる

## 実装例(コード)

```go
func modifySlice(s []int) {
    s[0] = 100 // 呼び出し元のスライスも変更される(同じ配列を指しているため)
}

func modifyArray(a [3]int) {
    a[0] = 100 // 呼び出し元には影響しない(コピーが渡されているため)
}
```
