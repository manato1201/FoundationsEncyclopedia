---
name: イテレータとジェネレータの基礎
category: プログラミング言語
subcategory: JavaScript
summary: "値を1つずつ順に取り出す約束事(イテレータ)と、それをyieldで簡単に書くジェネレータ。"
operationSteps:
  - label: "function*でジェネレータを書く"
    note: "yieldで値を1つずつ返す関数になる"
  - label: "呼ぶとジェネレータが返る"
    note: "本体はまだ実行されない"
  - label: "nextで1つ取り出す"
    note: "valueとdoneを持つオブジェクトが返る"
  - label: "スプレッドで残りを展開する"
    note: "反復可能なものは[...]やfor...ofで回せる"
  - label: "使い切ったら作り直す"
    note: "ジェネレータは一度しか回せない"
visual:
  kind: trace
  question: "nextを呼ぶたびに、どこまで進んで何が返る?"
  language: javascript
  code: |
    function* countUp(n) {
      for (let i = 0; i < n; i++) yield i;
    }
    const gen = countUp(3);
    console.log(gen.next());
    console.log([...gen]);
    console.log([...countUp(3)]);
  vars:
    - { id: gen, label: "gen" }
    - { id: next, label: "next()の戻り値" }
    - { id: rest, label: "展開した残り" }
  panes: [vars, output]
  steps:
    - short: "定義"
      line: 1
      set: { gen: "まだ無い" }
      verdict: "function*とyieldで、値を1つずつ返す関数を定義する"
    - short: "作る"
      line: 4
      set: { gen: "generator(本体は未実行)" }
      verdict: "呼んでも本体は動かず、ジェネレータオブジェクトが返る"
    - short: "next"
      line: 5
      set: { next: "{ value: 0, done: false }" }
      output: "{ value: 0, done: false }"
      verdict: "nextで最初のyieldまで進み、valueとdoneが返る"
    - short: "残りを展開"
      line: 6
      set: { rest: "[1, 2]" }
      output: "[ 1, 2 ]"
      verdict: "スプレッドは残りの1、2を取り切り、genは使い終わる"
    - short: "作り直す"
      line: 7
      set: { rest: "[0, 1, 2]" }
      output: "[ 0, 1, 2 ]"
      verdict: "○ 新しく作れば最初から回せる。使い切ったものは戻らない"
  summary: "ジェネレータはnextのたびに次のyieldまで進み、反復可能としてfor...ofやスプレッドで使える。"
tips:
  - "ジェネレータは一度しか回せないので、複数回使うなら配列化するか作り直すか決めておく。"
  - "自前のオブジェクトを回せるようにするにはSymbol.iteratorを実装し、nextの形をそろえる。"
  - "無限に続くジェネレータをスプレッドで展開しない。必要な分だけnextやforで取り出す。"
---

## 概要

イテレータは「`next()`を呼ぶと`{ value, done }`が返る」という約束事で、配列・文字列・`Map`などは、このイテレータを返す`Symbol.iterator`を持つ反復可能(iterable)な値である。ジェネレータ(`function*`と`yield`)は、その約束を満たすオブジェクトを普通の関数の書き方で作るための構文で、値を要求されたときに1つずつ生成する。

## 基礎文法

```javascript
function* countUp(n) {
  for (let i = 0; i < n; i++) yield i;
}
const gen = countUp(3);
console.log(gen.next());     // { value: 0, done: false }
console.log([...gen]);       // [1, 2](残り)
console.log([...countUp(3)]); // [0, 1, 2]
```

- 反復可能なもの(iterable)は`for...of`、スプレッド`[...x]`、分割代入で使える
- `yield`の位置で実行が止まり、次の`next()`で続きから再開する。状態は保持される
- ジェネレータの`return`の値は`done: true`のときの`value`になるが、スプレッドや`for...of`の展開には含まれない

## 実装例(コード)

```javascript
// 自前のオブジェクトを反復可能にする
const range = {
  from: 2,
  to: 4,
  [Symbol.iterator]() {
    let cur = this.from;
    const last = this.to;
    return {
      next: () =>
        cur <= last
          ? { value: cur++, done: false }
          : { value: undefined, done: true },
    };
  },
};
console.log([...range]); // [2, 3, 4]
```

## よくある誤解

- ジェネレータ関数は呼んだ時点では本体が実行されない。値が出ないときは、`next()`や反復で要求したかを確認する
- ジェネレータは一度しか回せない。使い切った後に展開しても空になるだけで、最初には戻らない
- `for...in`はキーを列挙するもので、イテレータの仕組みとは別。値を順に取り出すのは`for...of`

## まとめ

イテレータは`next()`の約束事、ジェネレータはそれを`yield`で書く構文。遅延生成と組み合わせると、大きな列や無限列でも必要な分だけを取り出して処理できる。
