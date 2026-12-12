---
name: for文の基礎(whileが存在しない言語)
category: プログラミング言語
subcategory: Go
masteryBadge: done
summary: GoにはC#やC++にあるwhile文が存在せず、forという1つのキーワードだけで全てのループを表現する。
operationSteps:
  - label: "Goのループはforだけ"
    note: "while はなく、for が全てを担う"
  - label: "3つの部分を持つfor"
    note: "for i := 0; i < n; i++ の形"
  - label: "条件だけのfor(whileの代わり)"
    note: "for 条件 { } で、while と同じ動きになる"
  - label: "無限ループ"
    note: "for { } と書き、break で抜ける"
  - label: "rangeで反復する"
    note: "スライスやマップを、range で1つずつ取り出す(マップの順序は保証されない)"
visual:
  kind: trace
  question: while のない Go で、hp を 100 から 0 まで減らすにはどう書く?
  language: go
  code: |-
    for i := 0; i < 3; i++ {
        fmt.Println(i)
    }

    hp := 100
    for hp > 0 {
        hp -= 50
    }

    for {
        if hp <= 0 { break }
    }

    scores := []int{90, 80, 70}
    for i, score := range scores {
        fmt.Println(i, score)
    }
  vars:
    - id: i
      label: i
    - id: hp
      label: hp
    - id: score
      label: score
  panes:
    - vars
    - output
  steps:
    - short: forだけ
      line: 1
      set:
        i: '0'
      verdict: Go の繰り返しは for 1つだけ。while や do-while は存在しない
    - short: 3部構成
      line: 2
      set:
        i: '2'
      output: |-
        0
        1
        2
      verdict: for i := 0; i < 3; i++ で 0、1、2 の3回回る
    - short: 条件だけ
      line: 7
      set:
        hp: '0'
      verdict: ○ for hp > 0 は while 相当。hp は 100→50→0 と減って止まる
    - short: 無限ループ
      line: 11
      verdict: for { } は条件なしの無限ループ。break の条件を中に入れて抜ける
    - short: range
      line: 16
      set:
        i: '2'
        score: '70'
      output: |-
        0 90
        1 80
        2 70
      verdict: range は添字と値を順に渡す。最後は i=2、score=70
  summary: Go は for だけで全ての繰り返しを表す。3部構成、条件だけ(while 相当)、条件なし(無限)、range の4形を使い分ける。
tips:
  - while を探して止まったら、条件だけの for に置き換えられないか思い出すとよい
  - range の値はコピーなので、要素を書き換えたいときは scores[i] でアクセスするとよい
  - for { } を書いたら、break に到達する条件が本当にあるか確かめる
---

## 概要

Goの最大の特徴の1つは、[C#](/foundations/csharp-loops-basics)や[C++](/foundations/cpp-loops-basics)にある`while`・`do-while`という別々のキーワードが存在せず、`for`という1つのキーワードだけで全ての繰り返しパターンを表現することにある。「言語をできるだけ単純に保つ」というGoの設計思想が、この統一に表れている。

## 基礎文法

```go
// 伝統的なfor(初期化、条件、更新の3部構成)
for i := 0; i < 5; i++ {
    fmt.Println(i)
}

// while相当(条件部分だけを書く)
hp := 100
for hp > 0 {
    hp -= 10
}

// 無限ループ(条件部分すら省略する)
for {
    if shouldStop() {
        break
    }
}

// range: コレクションを走査する(C#のforeachに相当)
scores := []int{90, 80, 70}
for i, score := range scores {
    fmt.Println(i, score)
}
```

## つまずきやすい点

- `while`というキーワードを探してもGoには存在しない。C#やPython出身の開発者が最初につまずくポイントで、「条件だけを書いた`for`」がwhileの役割を果たすことを知らないと、意図した繰り返し処理の書き方が分からず戸惑う
- `range`でスライス([スライスと配列の違い](/foundations/go-slices-vs-arrays)参照)を走査する際、2つ目の戻り値(要素の値)は「コピー」であることが多い(Go 1.22より前のバージョンでは特に、ループ変数自体が使い回されることに起因する罠があった)。要素そのものを変更したい場合は、インデックスを使って`scores[i]`のようにアクセスする必要がある
- Goの`for`ループの条件式には、C系言語のような`&&`/`||`と`i++`を1つの式にまとめて書く自由度が低い(複合代入や複数条件をシンプルに書きにくい)。複雑な繰り返し条件は、ループの外や中で明示的な変数・関数として整理するスタイルが好まれる

## 実装例(コード)

```go
// range でインデックスだけ、または値だけを受け取る書き方
for i := range scores {       // インデックスだけ
    fmt.Println(i)
}
for _, score := range scores { // 値だけ(インデックスは _ で無視)
    fmt.Println(score)
}
```
