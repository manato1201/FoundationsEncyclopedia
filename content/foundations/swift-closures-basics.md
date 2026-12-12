---
name: クロージャの基礎
category: プログラミング言語
subcategory: Swift
masteryBadge: review
summary: 周囲の変数を捕捉できる、名前を持たない自己完結型の関数ブロック。
operationSteps:
  - label: "クロージャを書く"
    note: "{ (引数) in 処理 } の形で、関数のような塊を作る"
  - label: "変数に入れる・渡す"
    note: "関数の引数や、変数として、扱える"
  - label: "周囲の変数を捕捉する"
    note: "外側の変数を、保持して、使える"
  - label: "呼び出して実行する"
    note: "必要なときに、実行する"
  - label: "循環参照に注意する"
    note: "self を捕捉すると、循環参照になる場合がある。[weak self] で防ぐ"
visual:
  kind: trace
  question: multiplierを捕捉したtriple(5)は、どうなる?
  language: swift
  code: |-
    var multiplier = 3
    let triple: (Int) -> Int = { value in
        value * multiplier
    }
    multiplier = 10
    print(triple(5))
    // 保持するクロージャでは [weak self]
  vars:
    - id: m
      label: multiplier
    - id: t
      label: triple
    - id: r
      label: 結果
  panes:
    - vars
    - output
  steps:
    - short: 書く
      line: 2
      set:
        m: '3'
        t: '{ value in value * multiplier }'
      verdict: 名前のない関数ブロックを書き、multiplierを使う形にした
    - short: 入れる
      line: 2
      set:
        t: (Int) -> Int 型の値
      verdict: ○ クロージャは変数に入れたり引数として渡したりできる
    - short: 捕捉
      line: 5
      set:
        m: '10'
      verdict: △ varは参照として捕捉されるので、後から変えた10が見える
    - short: 実行
      line: 6
      set:
        r: '50'
      output: '50'
      verdict: ○ 定義時の3ではなく実行時の10で計算し、5×10=50になる
    - short: 循環注意
      line: 7
      verdict: × selfが保持するクロージャでselfを強く捕捉すると循環参照になる。[weak self]で防ぐ
  summary: クロージャは周囲の変数を捕捉し、varなら通常は実行時点の最新値を使う(キャプチャリストで固定もできる)。
tips:
  - 捕捉したvarの値が想定と違うときは、定義時ではなく実行時の値で計算されていないか確かめる
  - 非同期コールバックでコンパイルエラーになったら、関数の終了後も残るため@escapingが要るか確かめる
  - プロパティとして保持するクロージャでは、selfの捕捉が循環参照にならないか[weak self]で見直すとよい
---

## 概要

クロージャは、名前を持たない関数リテラルで、定義された場所の周囲の変数や定数を「捕捉(キャプチャ)」できる。SwiftUIのボタンのアクションやアニメーションの完了ハンドラなど、コールバックとして頻繁に使われる。

## 基礎文法

```swift
let multiplier = 3
let triple: (Int) -> Int = { value in
    value * multiplier // 周囲のmultiplierを捕捉して使っている
}
print(triple(5)) // 15

// 末尾クロージャ構文: 最後の引数がクロージャの場合、括弧の外に書ける
UIView.animate(withDuration: 0.3) {
    self.view.alpha = 0
}
```

## つまずきやすい点

- クロージャは変数を「値」ではなく「参照」として捕捉することが多い(特に`var`)。クロージャが実行されるタイミングでの最新の値が使われるため、「定義した時点の値がそのまま使われる」という思い込みでバグを作りやすい
- クラスのインスタンスメソッドの中でクロージャに`self`を渡すと、[ARC](/foundations/swift-arc-basics)の項で触れた循環参照の原因になりうる。長期間保持されるクロージャ(プロパティとして保持されるハンドラ等)では`[weak self]`の使用を検討する必要がある
- `@escaping`修飾子が必要な場面(クロージャが関数の実行終了後も生き続ける、非同期処理のコールバック等)を忘れると、コンパイルエラーになる。逆にこの修飾子の意味を理解していないと、なぜ必要なのか分かりにくい

## 実装例(コード)

```swift
func fetchData(completion: @escaping (Result<Data, Error>) -> Void) {
    URLSession.shared.dataTask(with: url) { data, _, error in
        // このクロージャはfetchDataの実行終了後に非同期に呼ばれるため@escapingが必要
        if let data = data {
            completion(.success(data))
        }
    }.resume()
}
```
