---
name: ポインタの基礎
category: プログラミング言語
subcategory: Go
masteryBadge: review
summary: Goのポインタはアドレスを扱う点はC++と同じだが、ポインタ演算(加減算)ができない安全な設計になっている。
operationSteps:
  - label: '&でアドレスを取る'
    note: '&player で変数の場所を表す値を得る'
  - label: '*Playerで受け取る'
    note: 関数の引数をポインタ型にする
  - label: ポインタ経由で書き換える
    note: p.HP のように元の構造体を変更する
  - label: 値渡しとの違いを知る
    note: 構造体は既定でコピーが渡る
  - label: nilと演算不可に注意
    note: nil の逆参照はパニック、アドレスの加減算はできない
visual:
  kind: trace
  question: takeDamage(&player, 10) のあと、player.HP はいくつになる?
  language: go
  code: |-
    type Player struct { HP int }

    func takeDamage(p *Player, amount int) {
        p.HP -= amount
    }

    player := Player{HP: 100}
    takeDamage(&player, 10)
    fmt.Println(player.HP)

    var q *Player
    fmt.Println(q == nil)
  vars:
    - id: player
      label: player
    - id: p
      label: p
    - id: q
      label: q
  panes:
    - vars
    - output
  steps:
    - short: アドレスを取る
      line: 7
      set:
        player: 'Player{HP: 100}'
      verdict: player は HP 100 の構造体。&player でそのアドレスが取れる
    - short: ポインタで渡す
      line: 8
      set:
        p: '&player'
      verdict: takeDamage は *Player を受け取り、コピーではなく元の場所を指す
    - short: 書き換える
      line: 4
      set:
        player: 'Player{HP: 90}'
      verdict: ○ p.HP -= 10 は元の構造体を直接変えるので、HP は 90 になる
    - short: 値渡しと違う
      line: 9
      output: '90'
      verdict: 値渡しならコピーが変わるだけ。ポインタ渡しだから呼び出し元にも 90 が見える
    - short: nilと演算
      line: 12
      set:
        q: nil
      output: 'true'
      verdict: △ nil ポインタの逆参照はパニック。p + 1 のようなポインタ演算もできない
  summary: Go のポインタはアドレスを保持するが演算はできず、解放は GC 任せ。変更を呼び出し元へ反映したいときに *Type で渡す。
tips:
  - 関数内で構造体を変えたいときは、引数が値渡しか *Type かを最初に確かめる
  - ポインタを受け取る関数の冒頭では、nil チェックが要るかどうか確かめるとよい
  - アドレスを進めて辿りたくなったら、スライスの添字で書けないか考えるとよい
---

## 概要

Goのポインタは、[C++のポインタの基礎](/foundations/cpp-pointers-basics)と同様に変数のメモリアドレスを保持するが、決定的に異なるのは「ポインタ演算(`p + 1`のようなアドレスへの加減算)ができない」という制約。この制約により、C++のポインタが持つ柔軟性の一部を犠牲にしつつ、ポインタが原因となるメモリ破壊のリスクを大幅に減らしている。

## つまずきやすい点

- Goには[C++のスマートポインタ](/foundations/cpp-smart-pointers)のような手動でのメモリ解放は不要。Goは[ガベージコレクション](/foundations/java-garbage-collection-basics)を持つため、ポインタが指すメモリがいつ解放されるかを開発者が管理する必要はない。「アドレスは直接扱えるが、解放はGCに任せる」という、C++とC#/Javaの中間のような設計になっている
- 関数に構造体を渡す際、値渡し(コピー)かポインタ渡し(共有)かで挙動が変わる。[Javaの「値渡しだが参照は共有される」性質](/foundations/java-custom-functions-basics)とは異なり、Goでは構造体はデフォルトで値渡し(コピー)になるため、関数内で変更を呼び出し元に反映したい場合は、明示的にポインタ(`*Type`)で渡す必要がある
- `nil`ポインタを逆参照すると、パニック(実行時エラー)が発生する。[C++の未初期化ポインタの逆参照](/foundations/cpp-pointers-basics)と異なり、Goでは常に検出可能な形でクラッシュするため、原因不明のメモリ破壊にはなりにくい

## 実装例(コード)

```go
// 構造体をポインタで渡して変更を反映させる例
type Player struct { HP int }

func takeDamage(p *Player, amount int) {
    p.HP -= amount // ポインタ経由で元の構造体を直接変更する
}

player := Player{HP: 100}
takeDamage(&player, 10)
fmt.Println(player.HP) // 90 (呼び出し元にも反映されている)
```
