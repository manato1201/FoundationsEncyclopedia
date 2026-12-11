---
name: ARC(自動参照カウント)の基礎
category: プログラミング言語
subcategory: Swift
summary: クラスインスタンスの参照数を自動的に数え、0になった時点で解放するSwiftのメモリ管理方式。
operationSteps:
  - label: "インスタンスを作る"
    note: "クラスのインスタンスが、メモリに作られる"
  - label: "参照されるたびに参照カウントが増える"
    note: "強い参照が増えると、カウントが増える"
  - label: "参照が外れるとカウントが減る"
    note: "変数が破棄されると、カウントが減る"
  - label: "0になったら解放される"
    note: "どこからも参照されなくなると、メモリが解放される"
  - label: "循環参照はweakで防ぐ"
    note: "互いに強く参照すると、解放されない。weak や unowned で避ける"
visual:
  kind: trace
  question: p1とp2をnilにすると、Playerはいつ解放される?
  language: swift
  code: |-
    var p1: Player? = Player(name: "Alice")
    var p2 = p1
    p1 = nil
    p2 = nil
    // 循環参照は片方を weak にする
  vars:
    - id: p1
      label: p1
    - id: p2
      label: p2
    - id: count
      label: 参照カウント
  panes:
    - vars
    - output
  steps:
    - short: 作る
      line: 1
      set:
        p1: Player(Alice)
        count: '1'
      verdict: ○ p1が指すので参照カウントは1、まだ解放されない
    - short: 参照増
      line: 2
      set:
        p2: 同じPlayer
        count: '2'
      verdict: 強い参照がp1・p2の2つになり、カウントは2
    - short: 参照減
      line: 3
      set:
        p1: nil
        count: '1'
      verdict: △ p1を外してもp2が残るのでカウント1、まだ解放されない
    - short: 解放
      line: 4
      set:
        p2: nil
        count: '0'
      output: Aliceが解放されました
      verdict: ○ カウント0の瞬間に解放され、deinitが呼ばれる
    - short: weak
      line: 5
      verdict: × 互いに強参照すると0にならない。片方をweakにして断ち切る
  summary: 解放の条件は参照カウント0。循環参照だけは自動で解けないのでweak/unownedで防ぐ。
tips:
  - 解放されない疑いがあるときはdeinitにprintを置き、想定したタイミングで呼ばれるか確かめる
  - delegateやクロージャのselfは循環参照の典型なので、保持される側では[weak self]をまず検討するとよい
  - weak参照は解放後に自動でnilになるため、オプショナル型で宣言し、使う側でnil確認をするとよい
---

## 概要

ARC(Automatic Reference Counting)は、Swiftのクラスインスタンス(参照型)のメモリ管理方式。各インスタンスは「いくつの場所から参照されているか」を内部でカウントしており、参照カウントが0になった瞬間に自動的にメモリが解放される。Javaのようなガベージコレクタとは異なり、GCの一時停止(Stop-The-World)が発生しない代わりに、循環参照を自動では解決できない。

## 基礎文法

```swift
class Player {
    let name: String
    init(name: String) { self.name = name }
    deinit { print("\(name)が解放されました") }
}

var p1: Player? = Player(name: "Alice") // 参照カウント1
var p2 = p1                              // 参照カウント2
p1 = nil                                 // 参照カウント1(まだ解放されない)
p2 = nil                                 // 参照カウント0、ここで解放されdeinitが呼ばれる
```

## つまずきやすい点

- 2つのインスタンスが互いを強参照(`strong`、デフォルトの参照)し合うと、参照カウントが決して0にならず、メモリリーク(循環参照)が発生する。片方を`weak`(弱参照、自動的にnilになる)または`unowned`(所有していないが常に存在すると仮定する参照)にすることで断ち切る必要がある
- クロージャは、その中で使われている変数やインスタンスを暗黙的に強参照でキャプチャする。特にクラスの中でクロージャをプロパティとして保持する場合、`self`をキャプチャして循環参照を作りやすい典型パターンになる
- `weak`参照は必ずオプショナル型(`weak var delegate: SomeDelegate?`)である必要がある。参照先が解放されると自動的にnilになるため

## 実装例(コード)

```swift
class ViewController {
    var onComplete: (() -> Void)?

    func setup() {
        // [weak self]でselfへの強参照を避け、循環参照を防ぐ
        onComplete = { [weak self] in
            self?.handleComplete()
        }
    }
}
```
