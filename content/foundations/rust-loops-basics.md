---
name: for/while/loopの基礎
category: プログラミング言語
subcategory: Rust
masteryBadge: review
summary: Rustはfor/whileに加え、無限ループ専用のloopキーワードを持ち、breakで値を返せるという独自の機能がある。
operationSteps:
  - label: "forでイテレータを回す"
    note: "for x in 1..5 のように、範囲やコレクションを回す"
  - label: "whileは条件で繰り返す"
    note: "条件が真のあいだ、繰り返す"
  - label: "loopは無限ループ"
    note: "break で抜ける"
  - label: "breakで値を返せる"
    note: "loop は、break 値; の形で、値を返せる"
  - label: "ラベルで外側を抜ける"
    note: "'outer: で、入れ子のループから、一度に抜ける"
visual:
  kind: trace
  language: rust
  question: loop の break counter * 2 は、result に何を入れる?
  code: |-
    let scores = vec![90, 80, 70];
    for score in &scores {
        println!("{}", score);
    }
    let mut hp = 100;
    while hp > 0 {
        hp -= 30;
    }
    let mut counter = 0;
    let result = loop {
        counter += 1;
        if counter == 10 {
            break counter * 2;
        }
    };
    'outer: for i in 0..5 {
        for j in 0..5 {
            if i * j > 6 { break 'outer; }
        }
    }
  vars:
    - id: score
      label: score
    - id: hp
      label: hp
    - id: counter
      label: counter
    - id: result
      label: result
  panes:
    - vars
    - output
  steps:
    - short: forで回す
      line: 2
      set:
        score: 90 → 80 → 70
      output: |-
        90
        80
        70
      verdict: '&scores と借りて回すので、scoresはループの後も使える。0..5 は0以上5未満'
    - short: whileで繰り返す
      line: 7
      set:
        score: null
        hp: 100 → 70 → 40 → 10 → -20
      verdict: 条件 hp > 0 のあいだ繰り返し、-20で条件が偽になって抜ける
    - short: loopは無限
      line: 11
      set:
        hp: null
        counter: 1 → 2 → … → 10
      verdict: loopに条件はない。breakに当たるまで回り続ける
    - short: breakで値を返す
      line: 13
      set:
        result: '20'
      verdict: ○ counterが10のとき break 20。loop全体が式として20になり result に入る
    - short: ラベルで抜ける
      line: 19
      set:
        counter: null
      verdict: i=2、j=4 で i*j=8 > 6。break 'outer で入れ子の両方から一度に抜ける
  summary: forはイテレータ、whileは条件、loopは無限ループでbreakの値を返せる。ラベルで外側のループも抜けられる。
tips:
  - コレクションを後でも使うなら、for score in &scores と & を付けて借りるとよい。
  - 0..5 と 0..=5 は終端を含むかどうかが違うので、境界の値で確かめるとよい。
  - 探索結果をループから持ち出したいときは、loopとbreak値の形にするとよい。
---

## 概要

Rustは[C#](/foundations/csharp-loops-basics)と同様に`for`・`while`を持つが、さらに「無限ループ専用」の`loop`というキーワードを持つ点が特徴的。しかも`loop`は`break`に値を渡すことで、ループ全体を「式」として評価できる、他の多くの言語にはない性質を持つ。

## 基礎文法

```rust
// for: イテレータを順に処理する(Pythonのforに近い発想)
let scores = vec![90, 80, 70];
for score in &scores {
    println!("{}", score);
}

for i in 0..5 { // 範囲(Range)を使った回数指定の繰り返し
    println!("{}", i);
}

// while: 条件が満たされる間繰り返す
let mut hp = 100;
while hp > 0 {
    hp -= 10;
}

// loop: 無限ループ専用。breakに値を渡すとループ全体の戻り値になる
let mut counter = 0;
let result = loop {
    counter += 1;
    if counter == 10 {
        break counter * 2; // ここでloop式全体の値が確定する
    }
};
```

## つまずきやすい点

- `loop`が「式」として値を返せるという性質は、[C#](/foundations/csharp-loops-basics)や[C++](/foundations/cpp-loops-basics)の`while (true) { ... }`にはない発想。「ループの結果を直接変数に代入する」という書き方に慣れていないと、なぜわざわざ`loop`というキーワードが独立して存在するのか理解しにくい
- `for score in &scores`のように、コレクションを借用(`&`、[借用とライフタイム](/foundations/rust-borrowing-basics)参照)して走査するのが基本。`&`を付けずに`for score in scores`と書くと、[所有権の基礎](/foundations/rust-ownership-basics)で触れた「ムーブ」が発生し、そのコレクションはループの後で使えなくなる
- Rustの範囲(`0..5`)は「0以上5未満」を表す。C系言語の`for (i = 0; i < 5; i++)`と実質同じ範囲だが、`0..=5`(0以上5以下)という「終端を含む」別の記法も存在し、混同しやすい

## 実装例(コード)

```rust
// ラベル付きloopで多重ループから一気に抜ける例(Javaのラベル付きbreakに近い)
'outer: for i in 0..5 {
    for j in 0..5 {
        if i * j > 6 {
            break 'outer;
        }
    }
}
```
