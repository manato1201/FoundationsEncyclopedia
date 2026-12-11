---
name: プロトタイプチェーンの基礎
category: プログラミング言語
subcategory: JavaScript
summary: クラス構文の裏側にある、オブジェクト同士が「委譲」でプロパティを共有するJavaScript本来の継承の仕組み。
operationSteps:
  - label: "オブジェクトを作る"
    note: "すべてのオブジェクトは、プロトタイプへの参照を持つ"
  - label: "プロパティを探す"
    note: "まず、そのオブジェクト自身を調べる"
  - label: "なければプロトタイプをたどる"
    note: "プロトタイプ、その先と、順にたどって探す"
  - label: "見つかった値を使う"
    note: "チェーンのどこかで、見つかれば、その値を使う"
  - label: "チェーンの終わりまで探す"
    note: "最後(null)まで見つからなければ、undefined"
visual:
  directed: true
  edges:
    - from: dog
      label: 原型
      to: animal
    - from: animal
      label: 原型
      to: obj
    - from: obj
      label: 終わり
      to: 'null'
  kind: graph
  legend:
    - key: own
      label: 自分にある
      mark: 自
      tone: green
    - key: search
      label: 探索中
      mark: 探
      tone: amber
    - key: found
      label: 見つけた
      mark: 見
      tone: blue
    - key: none
      label: 見つからない
      mark: 無
      tone: gray
  nodes:
    - id: dog
      label: dog
      x: 14
      'y': 50
    - id: animal
      label: animal
      x: 40
      'y': 50
    - id: obj
      label: Object
      x: 66
      'y': 50
    - id: 'null'
      label: 'null'
      x: 88
      'y': 50
  question: dog に無い speak は、どこをたどって見つかる?
  steps:
    - focus:
        - dog
      nodes:
        dog: own
      notes:
        dog: name="ポチ"
        obj: .prototype
      short: 作る
      verdict: dog は name="ポチ" を持ち、animal をプロトタイプに持つ
    - focus:
        - dog
      nodes:
        dog: search
      notes:
        dog: speakを探す
      short: まず自分を探す
      verdict: dog.speak() は、まず dog 自身に speak があるか調べる
    - edges:
        dog>animal: search
      focus:
        - animal
      nodes:
        animal: search
      short: 原型をたどる
      verdict: dog に無いので、プロトタイプの animal へたどって探す
    - focus:
        - animal
      nodes:
        animal: found
      notes:
        animal: speak()あり
      short: 見つけた値を使う
      verdict: animal の speak が見つかり、this は dog のまま「ポチが鳴く」になる
    - edges:
        animal>obj: search
        obj>null: none
      focus:
        - 'null'
      nodes:
        'null': none
        obj: search
      short: 終わりまで探す
      verdict: ○ どこにも無ければ null までたどり、結果は undefined になる
  summary: プロパティは自分→プロトタイプ→その先とたどって探し、null まで無ければ undefined になる。
tips:
  - 自分のプロパティか原型由来かはhasOwnPropertyで確かめるとよい
  - Object.prototypeやArray.prototypeへの直接の書き換えは避けるとよい
  - チェーンが深いと探索のコストが増えるので、継承の段数を確かめて使う
---

## 概要

JavaScriptのオブジェクトは、内部的に別のオブジェクト(プロトタイプ)への参照を持っており、あるプロパティがそのオブジェクト自身に見つからない場合、プロトタイプを辿って探索する。これをプロトタイプチェーンと呼ぶ。ES2015以降の`class`構文は、この仕組みを読みやすく書くための糖衣構文にすぎない。

## 基礎文法

```javascript
const animal = {
  speak() { console.log(`${this.name}が鳴く`); }
};

const dog = Object.create(animal); // animalをプロトタイプとするオブジェクトを作る
dog.name = "ポチ";
dog.speak(); // "ポチが鳴く" (dog自身にはspeakがないため、プロトタイプのanimalから見つかる)

// class構文は上記と同じ仕組みを別の書き方で表現している
class Animal {
  speak() { console.log(`${this.name}が鳴く`); }
}
```

## つまずきやすい点

- `class`構文に慣れていると、JavaScriptの継承がクラスベースの言語(Java/C#)と同じ仕組みだと誤解しやすいが、実際には全てプロトタイプチェーンによる委譲で実現されている。`class`はその仕組みを隠しているだけ
- プロトタイプチェーンを辿るプロパティ探索にはコストがかかる。チェーンが深くなりすぎると、プロパティアクセスのパフォーマンスに影響することがある
- `Object.prototype`を直接書き換える(モンキーパッチ)と、そのプロトタイプを共有する全てのオブジェクトに影響が及ぶ。特に組み込み型(`Array.prototype`等)への変更は、ライブラリ間の予期しない衝突を招きやすいため避けるべき

## 実装例(コード)

```javascript
// プロトタイプチェーンを直接確認する例
console.log(Object.getPrototypeOf(dog) === animal); // true
console.log(dog.hasOwnProperty("name"));  // true (dog自身のプロパティ)
console.log(dog.hasOwnProperty("speak")); // false (プロトタイプ由来)
```
