---
name: クロージャの基礎
category: プログラミング言語
subcategory: JavaScript
summary: 関数が定義されたときのスコープの変数を、実行後も「覚えている」JavaScriptの言語機能。
operationSteps:
  - label: "外側の関数が変数を持つ"
    note: "外側の関数の中で、変数を宣言する"
  - label: "内側の関数がその変数を使う"
    note: "内側の関数が、外側の変数を参照する"
  - label: "内側の関数を外へ返す"
    note: "関数を返す、または渡す"
  - label: "外側の関数が終わっても変数が残る"
    note: "内側の関数が、外側の変数を、覚えている(クロージャ)"
  - label: "状態を隠して保持できる"
    note: "カウンターなど、外から直接触れない状態を持てる"
visual:
  code: |-
    function createCounter() {
      let count = 0;
      return { increment() { count += 1; return count; } };
    }
    const counter = createCounter();
    console.log(counter.increment());
    console.log(counter.increment());
    const other = createCounter();
    console.log(other.increment());
  kind: trace
  language: javascript
  panes:
    - vars
    - stack
    - output
  question: createCounter が終わった後も、count はなぜ増え続けられる?
  steps:
    - line: 2
      set:
        count1: '0'
      short: 変数を持つ
      stack:
        - fn: createCounter
        - fn: <module>
      verdict: 外側の createCounter の中で count = 0 を宣言する
    - line: 3
      short: 内側が使う
      verdict: 内側の increment が、外側の count を参照して増やす
    - line: 5
      set:
        counter: '{ increment }'
      short: 外へ返す
      stack:
        - fn: <module>
      verdict: increment を持つオブジェクトが counter として外へ返る
    - line: 7
      output: |-
        1
        2
      set:
        count1: '2'
      short: 変数が残る
      stack:
        - fn: increment
          note: countを覚えている
        - fn: <module>
      verdict: createCounter は終わっても count は残り、呼ぶたび 1、2 と増える
    - line: 9
      output: '1'
      set:
        count2: '1'
        other: '{ increment }'
      short: 状態を隠す
      stack:
        - fn: <module>
      verdict: ○ other の count は別に 1 から始まり、外からは直接触れない
  summary: 内側の関数が外側の変数を覚えているため、外側の実行後も状態を隠して保持できる。
  vars:
    - id: count1
      label: count(counter側)
    - id: counter
      label: counter
    - id: count2
      label: count(other側)
    - id: other
      label: other
tips:
  - ループでクロージャを作るときはvarでなくletを使い、値が分かれるか確かめるとよい
  - 不要になったクロージャへの参照は外し、捕捉した変数が解放されるようにする
  - イベントリスナーは登録と解除を対にし、大きな要素を捕捉し続けないようにする
---

## 概要

クロージャは、関数が自分の定義された環境(スコープ)の変数を、その外側の関数の実行が終わった後でも参照し続けられる仕組み。JavaScriptでは全ての関数がクロージャであり、カウンタの状態管理やモジュールパターンなど幅広い場面で使われる。

## 基礎文法

```javascript
function createCounter() {
  let count = 0; // この変数はcreateCounterの実行が終わっても生き続ける
  return {
    increment() {
      count += 1;
      return count;
    },
    reset() {
      count = 0;
    },
  };
}

const counter = createCounter();
counter.increment(); // 1
counter.increment(); // 2
// countはcreateCounterの外から直接アクセスできない(プライベート変数のように振る舞う)
```

## つまずきやすい点

- forループの中で`var`を使ってクロージャを作ると、全てのクロージャが同じ変数を共有してしまい、ループ終了後の最終値を全員が参照する意図しない挙動になる。`let`はループの各回で新しいスコープを作るため、この問題を避けられる
- クロージャは参照している変数をメモリ上に保持し続けるため、不要になったクロージャを参照し続けると、本来ガベージコレクションされるはずの変数が解放されずメモリリークにつながることがある
- クロージャが大きなオブジェクト(DOM要素等)を捕捉していると、そのクロージャが生きている限りそのオブジェクトも解放されない。特にイベントリスナーの登録・解除のバランスが崩れるとこの問題が起きやすい

## 実装例(コード)

```javascript
// forループでのvarとletの違い
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log("var:", i), 0); // var: 3, 3, 3
}
for (let i = 0; i < 3; i++) {
  setTimeout(() => console.log("let:", i), 0); // let: 0, 1, 2
}
```
