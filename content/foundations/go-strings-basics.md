---
name: 文字列とruneの基礎
category: プログラミング言語
subcategory: Go
masteryBadge: review
summary: Goの文字列はUTF-8のバイト列。char型は存在せず、1文字を扱うにはruneという専用の型を使う。
operationSteps:
  - label: "文字列はバイト列"
    note: "Goの文字列は、UTF-8のバイトの並び"
  - label: "lenはバイト数を返す"
    note: "日本語は、1文字が複数のバイトになる"
  - label: "1文字はruneで扱う"
    note: "rune は、Unicodeの1文字を表す型"
  - label: "rangeで文字ごとに回る"
    note: "for range は、runeごとに、取り出す"
  - label: "[]runeに変換して加工する"
    note: "文字単位で加工するときは、[]rune へ変換する"
visual:
  kind: grid
  question: '"こんにちは" の len は、5 と 15 のどちらになる?'
  legend:
    - key: byte
      label: 1バイト
      tone: blue
      mark: B
    - key: rune
      label: 1文字(rune)の先頭
      tone: green
      mark: 字
    - key: hit
      label: 注目
      tone: amber
      mark: →
  rows:
    - バイト
    - 文字
  cols:
    - '0'
    - '1'
    - '2'
    - '3'
    - '4'
    - '5'
    - '6'
    - '7'
    - '8'
    - '9'
    - '10'
    - '11'
    - '12'
    - '13'
    - '14'
  rowLabel: ''
  colLabel: バイト位置
  initial:
    - - E3
      - '81'
      - '93'
      - E3
      - '82'
      - '93'
      - E3
      - '81'
      - AB
      - E3
      - '81'
      - A1
      - E3
      - '81'
      - AF
    - - こ
      - ''
      - ''
      - ん
      - ''
      - ''
      - に
      - ''
      - ''
      - ち
      - ''
      - ''
      - は
      - ''
      - ''
  steps:
    - short: バイト列
      cells:
        0,0: byte
        0,1: byte
        0,2: byte
        0,3: byte
        0,4: byte
        0,5: byte
        0,6: byte
        0,7: byte
        0,8: byte
        0,9: byte
        0,10: byte
        0,11: byte
        0,12: byte
        0,13: byte
        0,14: byte
      focus:
        - 0,0
      verdict: 文字列は UTF-8 のバイト列。こ は E3 81 93 の3バイトで表される
    - short: lenはバイト数
      callout:
        value: len = 15
        label: 5文字 × 3バイト
      verdict: △ len("こんにちは") は文字数5ではなく、バイト数15を返す
    - short: runeで1文字
      cells:
        1,0: rune
        1,3: rune
        1,6: rune
        1,9: rune
        1,12: rune
      focus:
        - 1,0
      verdict: rune は Unicode の1文字を表す型。先頭は位置 0、3、6、9、12 にある
    - short: rangeで回る
      cells:
        1,6: hit
      focus:
        - 1,6
      callout:
        value: i=6, r='に'
        label: range の3回目
      verdict: for range は rune ごとに取り出し、i はバイト位置(0、3、6…)を返す
    - short: '[]rune変換'
      callout:
        value: len([]rune) = 5
        label: 文字数
      verdict: ○ []rune に変換すれば、要素数がそのまま文字数5になる
  summary: Go の文字列は UTF-8 バイト列で、len はバイト数。1文字単位の処理は range か []rune 変換で行う。
tips:
  - 文字数を数えるときは len ではなく []rune 変換後の長さを使っているか確かめる
  - s[0] は1バイトしか返らないので、日本語の1文字目が欲しいときは range で取るとよい
  - 文字列の連結を繰り返す場面では、strings.Builder に寄せられないか確かめる
---

## 概要

Goの文字列(`string`)は、内部的にはUTF-8でエンコードされたバイト列で、[C#のchar型](/foundations/csharp-strings-basics)のような専用の1文字型は存在しない。代わりに、Unicodeのコードポイント1つを表す`rune`(実体は`int32`のエイリアス)という型を使って、1文字単位の処理を行う。

## 基礎文法

```go
s := "こんにちは"
fmt.Println(len(s))  // バイト数を返す(文字数ではない! 日本語は1文字3バイト)

// runeとして文字単位で走査する
for i, r := range s {
    fmt.Printf("%d: %c\n", i, r) // rはrune(文字)、iはバイト単位のインデックス
}

runes := []rune(s)      // rune配列に変換すれば文字数を正しく数えられる
fmt.Println(len(runes))  // 5 (文字数)
```

## つまずきやすい点

- `len(s)`は「バイト数」を返すのであって「文字数」ではない。ASCII文字だけなら両者は一致するが、日本語のようなマルチバイト文字を含む文字列では、この違いに気づかずインデックス操作をすると、文字の途中で切ってしまい文字化けを起こすことがある
- `s[0]`のようにインデックスでアクセスすると、`byte`(1バイト)が返る。日本語文字の途中のバイトを取得してしまうことがあり、1文字を安全に取得したい場合は`for range`によるrune単位の走査か、`[]rune(s)`への変換が必要になる
- Goの文字列はイミュータブル([Pythonの文字列](/foundations/python-strings-basics)や[Javaの文字列](/foundations/java-strings-basics)と同様)。頻繁な連結には`strings.Builder`を使うのが、GoにおけるStringBuilder相当の定石

## 実装例(コード)

```go
// strings.Builderを使った効率的な文字列構築
var sb strings.Builder
for _, item := range items {
    sb.WriteString(item)
    sb.WriteString(", ")
}
result := sb.String()
```
