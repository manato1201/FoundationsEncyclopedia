---
name: コレクションの基礎(Vec・HashMap)
category: プログラミング言語
subcategory: Rust
summary: 可変長配列Vecとキー・値の対応表HashMapを中心に、標準ライブラリの入れ物の使い分けと操作を押さえる。
operationSteps:
  - label: "Vecを作る"
    note: "vec![1, 2]で、可変長の列を作る"
  - label: "pushとpopで末尾を操作する"
    note: "pushで追加し、popはOptionで末尾を取り出す"
  - label: "HashMapにinsertする"
    note: "キー\"Blue\"に値10を対応付ける"
  - label: "entryで「無ければ入れる」"
    note: "entryとor_insertで、既存ならその値を更新できる"
  - label: "取り出し方は安全側を選ぶ"
    note: "添字はpanicしうる。getならOptionで受け取れる"
visual:
  kind: trace
  language: rust
  question: "Vecの末尾操作と、HashMapのentry更新で、値はどう変わる?"
  code: |
    use std::collections::HashMap;
    fn main() {
        let mut v = vec![1, 2];
        v.push(3);
        let last = v.pop();
        let mut s = HashMap::new();
        s.insert("Blue", 10);
        *s.entry("Blue")
            .or_insert(0) += 5;
        println!("{v:?} {last:?}");
        println!("{}", s["Blue"]);
    }
  vars:
    - { id: v, label: "v" }
    - { id: last, label: "last" }
    - { id: blue, label: "Blueの値" }
  panes: [vars, output]
  steps:
    - short: "Vecを作る"
      line: 3
      set: { v: "[1, 2]" }
      verdict: "vec![1, 2]で要素2つの可変長配列ができる"
    - short: "push/pop"
      line: 5
      set: { v: "[1, 2]", last: "Some(3)" }
      verdict: "push(3)で[1, 2, 3]になり、popが末尾の3をSomeで取り出す"
    - short: "insert"
      line: 7
      set: { blue: "10" }
      verdict: "キー\"Blue\"に10が入る。同じキーへinsertすると上書きされる"
    - short: "entry"
      line: 8
      set: { blue: "15" }
      verdict: "entryは既にある値を指すので、or_insert(0)は使われず10+5=15になる"
    - short: "取り出す"
      line: 10
      output: "[1, 2] Some(3)
15"
      verdict: "○ 出力は [1, 2] Some(3) と 15。無いキーの添字アクセスはpanicするのでgetが安全"
  summary: "順序のある列はVec、キーで引く表はHashMap。取り出しはOptionを返す方法を優先する。"
tips:
  - "HashMapの反復順序は保証されないため、順序が要るならBTreeMapやVecへの収集を検討するとよい。"
  - "単語数の集計などはentryとor_insertの組み合わせで、存在確認と更新を1回で書くとよい。"
  - "要素数が読めるVecはVec::with_capacityで先に容量を確保し、再確保を減らすとよい。"
---

## 概要

Rustの標準コレクションの中心は、可変長配列の`Vec<T>`と、キーと値の対応表である`HashMap<K, V>`。どちらも要素をヒープに持ち、所有権のルールに従って使われる。ほかに重複のない集合`HashSet`、キーの順序を保つ`BTreeMap`などがあり、「順序が要るか」「キーで引くか」で選ぶ。

## 基礎文法

```rust
use std::collections::HashMap;

let mut v = vec![1, 2];
v.push(3);                       // [1, 2, 3]
let last = v.pop();              // Some(3)、vは[1, 2]

let mut scores = HashMap::new();
scores.insert("Blue", 10);
*scores.entry("Blue").or_insert(0) += 5;  // 既にあるので10+5=15
```

- `pop`は空なら`None`を返す`Option`型。要素が無い場合を型で扱える
- `entry`は「キーがあればその値、無ければ挿入してその値」への参照を返す。集計のような「無ければ0から数える」処理の定番
- 取り出しは`scores.get("Blue")`なら`Option<&V>`、`scores["Blue"]`なら値そのものだが、キーが無いとpanicする

## つまずきやすい点

- `HashMap`の反復順序は保証されない。表示や出力で順序が要る場合は、キーでソートするか`BTreeMap`(キーの昇順を保つ)を使う
- `Vec`への`push`で容量が足りなくなると、より大きな領域へ要素が移される。そのため要素への参照を持ったまま`push`することは借用チェッカーに止められる
- 添字アクセス`v[i]`や`map[key]`は範囲外・キー無しでpanicする。失敗がありうる場所では`get`で`Option`を受け取る

## 実装例(コード)

```rust
use std::collections::HashMap;
fn main() {
    let mut v = vec![1, 2];
    v.push(3);
    let last = v.pop();
    let mut scores = HashMap::new();
    scores.insert("Blue", 10);
    *scores.entry("Blue").or_insert(0) += 5;
    println!("{:?} {:?} {}", v, last, scores["Blue"]); // [1, 2] Some(3) 15
}
```

## まとめ

順序のある列は`Vec`、キーで引く表は`HashMap`、順序付きの表は`BTreeMap`。`pop`や`get`の`Option`、`entry`による存在確認と更新の統合が、panicを避ける書き方の要。
