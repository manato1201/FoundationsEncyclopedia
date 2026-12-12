---
name: プロトコル指向プログラミング
category: プログラミング言語
subcategory: Swift
masteryBadge: advanced
summary: 継承よりもプロトコル(インターフェース)の組み合わせを優先する、Swiftコミュニティで重視される設計思想。
operationSteps:
  - label: "プロトコルで振る舞いを定義する"
    note: "必要なメソッドやプロパティを、並べる"
  - label: "型にプロトコルを適合させる"
    note: "struct や class、enum に、適合させる"
  - label: "拡張で既定の実装を与える"
    note: "protocol extension で、共通の処理を書く"
  - label: "プロトコル型として扱う"
    note: "適合した型を、同じ呼び出しで扱える"
  - label: "継承より組み合わせを選ぶ"
    note: "小さなプロトコルを、組み合わせて、機能を作る"
visual:
  kind: tree
  mode: tree
  question: Describableに適合した型は、どう呼ばれる?
  legend:
    - key: proto
      label: プロトコル
      tone: violet
      mark: 契
    - key: own
      label: 自前の実装
      tone: blue
      mark: 自
    - key: default
      label: 既定の実装
      tone: green
      mark: 既
  valueLabel: describe()
  items:
    - id: desc
      label: Describable
      note: describe()を要求
      tag: protocol
    - id: enemy
      label: Enemy
      parent: desc
      note: struct
      hidden: true
    - id: item
      label: Item
      parent: desc
      note: struct
      hidden: true
    - id: dmg
      label: Damageable
      note: hpとtakeDamage
      tag: protocol
      hidden: true
  steps:
    - short: 定義
      state:
        desc: proto
      focus:
        - desc
      verdict: Describableはdescribe()という振る舞いだけを定義する
    - short: 適合
      reveal:
        - enemy
        - item
      state:
        enemy: own
        item: default
      values:
        enemy: '敵: スライム'
        item: (未実装)
      verdict: ○ structのEnemyとItemの両方が同じプロトコルに適合できる
    - short: 既定実装
      values:
        item: 説明なし
      focus:
        - item
      verdict: ○ 実装していないItemには拡張の既定実装「説明なし」が使われる
    - short: 同じ呼び出し
      run:
        - enemy
        - item
      verdict: 適合した型はdescribe()という同じ呼び出しで扱える
    - short: 組み合わせ
      reveal:
        - dmg
      state:
        dmg: proto
      verdict: △ 継承ではなく小さなプロトコルの組み合わせで機能を作る
  summary: 振る舞いをプロトコルで定義し、既定実装を共有しながら型ごとに上書きできる。
tips:
  - 複数の型で本当に共有する振る舞いがあるときだけプロトコル化し、準拠先が増えすぎていないか確かめる
  - 拡張だけに定義したメソッドでは、具体型経由かプロトコル型経由かで解決先が変わらないか確かめる
  - 継承で親クラスに寄せる前に、structへプロトコルを組み合わせる形で表せないか検討するとよい
---

## 概要

プロトコル指向プログラミング(POP)は、Appleが提唱したSwiftの設計思想で、クラス継承による機能の共有よりも、プロトコル(他言語のインターフェースに相当)とプロトコル拡張(デフォルト実装)の組み合わせを優先するアプローチ。単一継承の制約を避けつつ、`struct`にも共通の振る舞いを持たせられる。

## 基礎文法

```swift
protocol Describable {
    func describe() -> String
}

// プロトコル拡張: デフォルト実装を提供する(実装していない型は自動的にこれが使われる)
extension Describable {
    func describe() -> String {
        "説明なし"
    }
}

struct Enemy: Describable {
    let name: String
    func describe() -> String { "敵: \(name)" } // デフォルト実装を上書き
}

struct Item: Describable {
    let name: String
    // describe()を定義しなければ、プロトコル拡張のデフォルト実装が使われる
}
```

## つまずきやすい点

- `class`と違い、`struct`は継承できないが、プロトコルへの準拠(conformance)はいくつでも可能。「継承の代わりにプロトコルを組み合わせる」という発想への転換が、オブジェクト指向言語出身者にとって最初のハードルになりやすい
- プロトコルの要求(requirement)として宣言されたメソッドはウィットネステーブル経由で解決され、適合型が実装していればプロトコル型経由でもその実装が優先され、未実装なら既定実装が使われる。一方、要求として宣言されずプロトコル拡張だけに定義されたメソッドは静的ディスパッチ(コンパイル時に呼び出し先が決まる)になるため、具体型経由とプロトコル型経由で解決先が変わりうる(オーバーライドと勘違いしやすい罠)
- 何でもかんでもプロトコルで抽象化しようとすると、小さな型が大量のプロトコルに準拠する複雑な構造になりがち。本当に複数の型で共有する振る舞いがあるときに導入するのが現実的

## 実装例(コード)

```swift
protocol Damageable {
    var hp: Int { get set }
    mutating func takeDamage(_ amount: Int)
}

extension Damageable {
    mutating func takeDamage(_ amount: Int) {
        hp = max(0, hp - amount)
    }
}
```
