---
name: ESモジュールの基礎(JavaScript)
category: プログラミング言語
subcategory: JavaScript
summary: exportとimportでファイルを分け、モジュールは一度だけ評価されて名前が結び付く仕組み。
operationSteps:
  - label: "exportされた名前をimportする"
    note: "counter.mjsが出すcountとincを名前で取り込む"
  - label: "最初のimportで評価される"
    note: "トップレベルの処理は最初の1回だけ"
  - label: "2回目のimportでは再評価しない"
    note: "別名c2で取り込んでも実体は1つ"
  - label: "関数を呼んで値を変える"
    note: "inc()がモジュール側のcountを増やす"
  - label: "どちらの名前でも同じ値が見える"
    note: "countもc2も同じ実体を指す"
visual:
  kind: zones
  question: "2回importしても、counter.mjsは何回評価され、countはどう見える?"
  legend:
    - { key: name, label: "importした名前", tone: blue, mark: "名" }
    - { key: entity, label: "モジュール側の実体", tone: green, mark: "実" }
    - { key: one, label: "実体が1になった", tone: pink, mark: "1" }
  zones:
    - { id: main, label: "main.mjs", note: "名前を持つ側" }
    - { id: counter, label: "counter.mjs", note: "実体はここに1つだけ" }
  arrows: false
  items:
    - { id: nameCount, label: "countという名前" }
    - { id: nameInc, label: "incという名前" }
    - { id: nameC2, label: "c2という名前" }
    - { id: entity, label: "countの実体" }
    - { id: incFn, label: "inc()の実体" }
  steps:
    - short: "取り込む"
      place: { nameCount: main, nameInc: main, entity: counter, incFn: counter }
      state: { nameCount: name, nameInc: name, entity: entity, incFn: entity }
      verdict: "exportされたcountとincの名前を取り込む。実体はcounter.mjs側にある"
    - short: "評価は1回"
      highlight: [entity, incFn]
      callout: { value: "評価1回だけ", label: "最初のimportで" }
      verdict: "最初のimportでcounter.mjsが評価され、ログは1回だけ出る"
    - short: "2回目"
      place: { nameC2: main }
      state: { nameC2: name }
      highlight: [nameCount, nameC2, entity]
      verdict: "2回目のimportでは評価し直さず、名前が増えるだけで実体は1つのまま"
    - short: "呼ぶ"
      state: { entity: one }
      highlight: [incFn, entity]
      callout: { value: "count 0 → 1", label: "inc()で" }
      verdict: "inc()がモジュール側の実体countを0から1へ増やす"
    - short: "同じ値"
      highlight: [nameCount, nameC2, entity]
      zoneFocus: [counter]
      verdict: "○ countもc2も1と表示される。名前はコピーでなく実体へ結び付いている"
  summary: "モジュールは一度だけ評価され、importした名前はコピーでなく実体への結び付きである。"
tips:
  - 相対importでは拡張子まで書く必要がある環境が多いので、省略できないか確かめる。
  - 循環importでは未初期化の値が見えることがあるため、依存の向きを一方向に保つ。
  - 取り込んだ変数へ直接代入はできないので、変更は公開した関数を通して行う。
---

## 概要

ESモジュールは、`export` で公開し `import` で取り込む、ファイル単位の分割の仕組み。モジュールは最初に取り込まれたときに一度だけ評価され、以降は同じ実体が共有される。importした名前は値のコピーではなく、モジュール側の変数への結び付き(ライブバインディング)である。

## 基礎文法

```javascript
// counter.mjs
export let count = 0;
export function inc() { count += 1; }
console.log("counter evaluated");
```

```javascript
// main.mjs
import { count, inc } from "./counter.mjs";
import { count as c2 } from "./counter.mjs";
inc();
console.log(count, c2); // 1 1(評価のログは1回だけ)
```

- 名前付きexportは `import { 名前 }`、既定exportは `import 名前` で受け取る
- `as` で取り込む側の名前を変えられる
- ブラウザでは `<script type="module">`、Node.jsでは `.mjs` か `package.json` の設定で有効になる

## つまずきやすい点

- importした変数へ直接代入することはできない。変更はモジュール側の関数を通す
- 相対パスでは拡張子を省略できない環境が多い。`./counter` でなく `./counter.mjs` と書く
- 循環importでは、相手がまだ評価の途中だと未初期化の値が見えることがある

## 実装例(コード)

```javascript
// math.mjs
export function add(a, b) { return a + b; }
export default function multiply(a, b) { return a * b; }
```

```javascript
// main.mjs
import multiply, { add } from "./math.mjs";
console.log(add(2, 3), multiply(2, 3)); // 5 6
```
