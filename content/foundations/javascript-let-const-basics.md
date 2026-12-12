---
name: "let・const・varの違い"
category: プログラミング言語
subcategory: "JavaScript"
summary: "JavaScriptの変数宣言は3種類。再代入の可否とスコープの範囲が違い、基本は const、必要なときだけ let を使う。"
claim: "変数は const で宣言し、再代入が要るときだけ let を使う。var は使わない。"
operationSteps:
  - label: "constで宣言する"
    note: "`const limit = 3;` のように、宣言と同時に値を入れる。あとから別の値を代入し直せない"
  - label: "再代入が要るならletにする"
    note: "`let count = 0;` は、`count += 1` のように値を入れ替えられる"
  - label: "スコープはブロックの中だけ"
    note: "let と const は、宣言した `{ }` の中でだけ使える"
  - label: "宣言より前には使えない"
    note: "宣言の行より前で参照すると、ReferenceError(一時的デッドゾーン)になる"
  - label: "varは関数スコープ"
    note: "関数の中で宣言したvarは `{ }` を無視して関数全体で見える(トップレベルではグローバル/モジュール範囲)"
quiz:
  - question: "const で宣言した配列に、要素を push できるか"
    choices:
      - "できる(中身の変更は禁止されない)"
      - "できない(const は中身も固定する)"
      - "宣言と同じ行でだけできる"
    answer: 0
    explanation: "const が禁止するのは、変数への再代入だけ。配列やオブジェクトの中身は変更できる。"
visual:
  columns:
    - id: const
      label: const
      tag: 基本
      tone: green
      units:
        cols: 3
        count: 3
        label: 見える範囲
    - id: let
      label: let
      tag: 再代入可
      tone: blue
      units:
        cols: 3
        count: 3
        label: 見える範囲
    - id: var
      label: var
      tag: 旧来
      tone: amber
      units:
        cols: 3
        count: 3
        label: 見える範囲
  kind: compare
  question: const・let・var は、再代入と見える範囲がどう違う?
  steps:
    - cells:
        const:
          lit: 1
          mark: good
          text: const limit = 3。再代入できない
        let:
          lit: 1
          mark: fair
          text: 書けるが、後で変わる前提に見える
        var:
          lit: 3
          mark: poor
          text: 古い書き方。基本は使わない
      short: constで宣言
      verdict: 変わらない値は const limit = 3 と宣言し、再代入を禁止する
    - cells:
        const:
          lit: 1
          mark: poor
          text: limit = 4 は TypeError になる
        let:
          lit: 1
          mark: good
          text: let count = 0 は count += 1 できる
        var:
          lit: 3
          mark: fair
          text: 再代入できるが、見える範囲が広い
      short: 再代入ならlet
      verdict: 値を入れ替える count は let、固定する limit は const が合う
    - cells:
        const:
          lit: 1
          mark: good
          text: '{ } の外からは見えない'
        let:
          lit: 1
          mark: good
          text: '{ } の外からは見えない'
        var:
          lit: 3
          mark: poor
          text: '{ } の外からも見えてしまう'
      short: ブロック内だけ
      verdict: const と let は宣言した { } の中だけで使える
    - cells:
        const:
          lit: 1
          mark: fair
          text: 宣言前は ReferenceError
        let:
          lit: 1
          mark: fair
          text: 宣言前は ReferenceError
        var:
          lit: 3
          mark: fair
          text: 宣言前は undefined になる
      short: 宣言前は使えない
      verdict: const と let は宣言の行より前では触れず、ReferenceError になる
    - cells:
        const:
          lit: 1
          mark: good
          text: ブロック内だけに閉じる
        let:
          lit: 1
          mark: good
          text: ブロック内だけに閉じる
        var:
          lit: 3
          mark: poor
          text: 関数内で宣言すると関数全体で見える
      short: varは関数全体
      verdict: ○ 関数内のvarは { } を越えて関数全体で見えるため、意図しない上書きが起きやすい
  summary:
    columns:
      - 再代入
      - スコープ
      - 宣言前の参照
    rows:
      - cells:
          - × できない
          - ○ ブロック
          - ReferenceError
        label: const
      - cells:
          - ○ できる
          - ○ ブロック
          - ReferenceError
        label: let
      - cells:
          - ○ できる
          - △ 関数
          - undefined
        label: var
tips:
  - まずconstで書き、再代入が必要になった変数だけletに替えるとよい
  - constでも配列やオブジェクトの中身は変えられるので、pushの可否で確かめるとよい
  - forのカウンタはvarでなくletを使い、ループ外に残らないことを確かめるとよい
---

## 概要

JavaScriptには変数を宣言する書き方が`const`・`let`・`var`の3つある。古くからあるのは`var`で、`let`と`const`はES2015で加わった。現在のコードでは、**まず`const`で書き、再代入が必要になったものだけ`let`にする**のが一般的。こうすると、「この変数は後で変わらない」ことが読み手にも伝わる。

## 基礎文法

| 宣言 | 再代入 | スコープ | 宣言前の参照 |
| --- | --- | --- | --- |
| const | できない | ブロック | ReferenceError |
| let | できる | ブロック | ReferenceError |
| var | できる | 関数 | undefined(宣言は巻き上げられる) |

- `const`は初期値が必須(`const x;`は構文エラー)
- スコープとは、その変数が見える範囲のこと。`if`・`for`・`{ }`で囲んだ部分がブロック

## つまずきやすい点

- `const`は「再代入の禁止」であって、「中身の固定」ではない。`const user = { name: "A" }`のあとで`user.name = "B"`と書くのは問題ない。中身も変えたくないときは`Object.freeze`などを使う
- `var`は`{ }`の外からも見える。`for (var i = 0; ...)`の`i`はループの外でも残り、コールバックの中でその`i`を使うと、最後の値だけが見える、という古典的な不具合の原因になる(クロージャの動きは[クロージャの基礎](/foundations/javascript-closures-basics)を参照)
- `let`・`const`も宣言は巻き上げられているが、宣言の行に来るまでは触れない。この期間を「一時的デッドゾーン」と呼ぶ

## 実装例(コード)

```javascript
const limit = 3;
let count = 0;
while (count < limit) {
  count += 1;
}
console.log(count); // 3

const user = { name: "A" };
user.name = "B"; // 中身の変更はできる
try {
  user = {}; // 再代入は TypeError
} catch (e) {
  console.log(e.name); // "TypeError"
}

{
  let inner = 1;
  var outer = 2;
}
console.log(typeof inner); // "undefined"(ブロックの外からは見えない)
console.log(outer); // 2(var はブロックを越える)
```
