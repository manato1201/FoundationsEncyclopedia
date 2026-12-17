---
name: プロパティ(格納・計算・監視)
category: プログラミング言語
subcategory: Swift
summary: 値を保持する格納プロパティ、計算で返す計算プロパティ、変更を監視するwillSet・didSetの3種類が基本。
operationSteps:
  - label: "格納プロパティで値を保持する"
    note: "var width のように宣言する"
  - label: "計算プロパティで導出する"
    note: "getで他の値から計算して返す"
  - label: "setで逆向きに書き込む"
    note: "計算プロパティへの代入を分配する"
  - label: "setとdidSetが連動する"
    note: "書き込みの分配と変更の監視"
  - label: "結果を確認する"
    note: "lazyで初期化を遅らせる書き方もある"
visual:
  kind: trace
  language: swift
  question: "areaを書き換えると、sideと監視はどう動く?"
  panes: [vars, output]
  code: |-
    struct Square {
        var side: Double = 2 {
            didSet {
                print(
                  "side: \(oldValue)"
                  + " -> \(side)")
            }
        }
        var area: Double {
            get { side * side }
            set {
                side =
                  newValue.squareRoot()
            }
        }
    }
    var sq = Square()
    print(sq.area)
    sq.area = 9
    print(sq.side)
  vars:
    - { id: side, label: "sq.side" }
    - { id: area, label: "sq.area" }
  steps:
    - { line: 2, set: { side: "2.0" }, short: "格納", verdict: "sideは値を保持する格納プロパティ。初期値は2" }
    - { line: 10, set: { area: "計算で返す" }, short: "計算", verdict: "areaは保持せず、getでsideから計算して返す" }
    - { line: 18, set: { area: "4.0" }, output: "4.0", short: "読み取り", verdict: "○ sq.areaは2×2=4.0と計算される" }
    - { line: 19, set: { side: "3.0", area: "9.0" }, output: "side: 2.0 -> 3.0", short: "書き込みと監視", verdict: "○ setがsideへ分配し、didSetが変更前後の値を知らせる" }
    - { line: 20, output: "3.0", short: "確認", verdict: "○ area=9の代入でsideが3.0になっている" }
  summary: "保持は格納、導出は計算、変更への反応はdidSet。役割で3種類を使い分ける。"
tips:
  - "didSetとwillSetは初期化の途中では呼ばれない。初期値の代入では発火しない"
  - "読み取り専用の計算プロパティはgetだけ書けばよい。setは省略できる"
  - "lazyはvarにだけ付けられる。letでは遅延初期化できない"
---

## 概要

Swiftのプロパティには役割の違う3種類がある。値を保持する格納プロパティ、他の値から計算して返す計算プロパティ、そして格納プロパティの変更前後に処理を挟むプロパティ監視(`willSet` / `didSet`)である。呼び出し側からはどれも`obj.name`と同じ書き方で使える。

## 基礎文法

```swift
struct Square {
    var side: Double = 2 {          // 格納プロパティ+監視
        didSet { print("side: \(oldValue) -> \(side)") }
    }
    var area: Double {              // 計算プロパティ
        get { side * side }
        set { side = newValue.squareRoot() }
    }
}

var sq = Square()
print(sq.area) // 4.0
sq.area = 9    // setが呼ばれ、sideが3.0になり、didSetが表示する
print(sq.side) // 3.0
```

- 計算プロパティは値を保持しない。読み取りのたびに`get`が計算する
- `set`を省略すれば読み取り専用になる
- `lazy var`は、最初にアクセスされるまで初期化を遅らせる格納プロパティ

## よくある誤解

- 計算プロパティは「キャッシュされた値」ではない。読むたびに計算されるため、重い計算を置くと繰り返し実行される
- `didSet`は初期化時の代入では呼ばれない。初期値の設定で発火することを期待しない

## つまずきやすい点

- 構造体(struct)の格納プロパティを変更するメソッドには`mutating`が必要になる
- `willSet`では新しい値が`newValue`、`didSet`では古い値が`oldValue`として使える
- `lazy`は`var`にだけ付けられる。初期化が遅れる分、定数(`let`)にはできない

## 実装例(コード)

```swift
struct Temperature {
    var celsius: Double
    var fahrenheit: Double {
        get { celsius * 9 / 5 + 32 }
        set { celsius = (newValue - 32) * 5 / 9 }
    }
}

var t = Temperature(celsius: 100)
print(t.fahrenheit) // 212.0
t.fahrenheit = 32
print(t.celsius)    // 0.0
```

## まとめ

保持は格納、導出は計算、変更への反応は`didSet`、初期化の先送りは`lazy`。呼び出し側の書き方は同じでも役割が違う。
