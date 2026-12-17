---
name: WeakMapとWeakSetの基礎
category: プログラミング言語
subcategory: JavaScript
summary: "オブジェクトや登録されていないシンボルをキーにし、参照が切れたらエントリも回収対象になる弱い参照のコレクション。"
operationSteps:
  - label: "オブジェクトをキーに登録する"
    note: "WeakMapは値、WeakSetは存在だけを持つ"
  - label: "getやhasで引く"
    note: "キーのオブジェクトを持っている間だけ引ける"
  - label: "オブジェクトへの参照を切る"
    note: "他に参照が無ければ回収対象になる"
  - label: "エントリも一緒に消えうる"
    note: "消える時期は保証されず、観測もできない"
  - label: "通常のMapとは役割が違う"
    note: "列挙や件数が要るならMapを使う"
visual:
  kind: zones
  question: "キーへの参照が切れたら、WeakMapのエントリはどうなる?"
  legend:
    - { key: alive, label: "参照が残っている", tone: green, mark: "有" }
    - { key: weak, label: "弱い参照で結ばれている", tone: amber, mark: "弱" }
    - { key: gone, label: "回収対象になりうる", tone: gray, mark: "消" }
  zones:
    - { id: reachable, label: "参照できる", note: "変数などからたどれる" }
    - { id: unreachable, label: "参照が切れた", note: "ガベージコレクションの対象になりうる" }
  items:
    - { id: obj, label: "obj(キー)" }
    - { id: entry, label: "WeakMapのエントリ" }
    - { id: meta, label: "WeakSetの登録" }
    - { id: mapEntry, label: "通常Mapのエントリ" }
  arrows: false
  steps:
    - place: { obj: reachable, entry: reachable, meta: reachable, mapEntry: null }
      state: { obj: alive, entry: weak, meta: weak }
      verdict: "objをキーに、WeakMapへ値、WeakSetへ存在を登録する"
    - highlight: [entry, meta]
      zoneFocus: [reachable]
      verdict: "objを持っている間はgetやhasで引ける"
    - place: { obj: unreachable }
      state: { obj: gone }
      verdict: "変数の参照を切ると、objは他に参照が無ければ回収対象になる"
    - place: { entry: unreachable, meta: unreachable }
      state: { entry: gone, meta: gone }
      verdict: "△ 弱い参照なので、エントリも一緒に消えうる。時期は保証されない"
    - place: { mapEntry: reachable }
      state: { mapEntry: alive }
      highlight: [mapEntry]
      verdict: "○ 通常Mapはキーを強く保持する。列挙や件数が要る用途はこちら"
  summary: "WeakMapとWeakSetはキーを弱く保持し、参照が切れたエントリは回収対象になる。"
tips:
  - "列挙や件数が必要なデータにはWeakMapを使わず、通常のMapで保持して自分で消す。"
  - "消える時期に依存した処理は書かない。回収は保証されず、起きたことも観測できない。"
  - "オブジェクトごとの付随情報やキャッシュなど、キーの寿命に合わせたい情報に絞って使う。"
---

## 概要

`WeakMap`と`WeakSet`は、オブジェクトをキー(または要素)にするコレクションで、キーを「弱い参照」で保持する。キーのオブジェクトへの参照が他に無くなると、そのエントリもガベージコレクションの回収対象になる。オブジェクトに付随する情報やキャッシュを、オブジェクトの寿命に合わせて保持するのに向く。

## 基礎文法

```javascript
const cache = new WeakMap();
const obj = { id: 1 };
cache.set(obj, "computed");
console.log(cache.get(obj), cache.has(obj)); // computed true

const seen = new WeakSet();
seen.add(obj);
console.log(seen.has(obj)); // true
```

- キーにできるのは主にオブジェクト(登録されていないシンボルも可)で、文字列や数値、登録済みシンボル`Symbol.for(...)`などをキーにすると`TypeError`になる
- 列挙の手段が無く、`size`や`keys()`、`clear()`も無い。中身の一覧は取り出せない
- `WeakSet`は値を持たず、「登録されているかどうか」だけを保持する

## 実装例(コード)

```javascript
// インスタンスごとの非公開データを外側に持つ
const privates = new WeakMap();
class Counter {
  constructor() {
    privates.set(this, { count: 0 });
  }
  inc() {
    const state = privates.get(this);
    state.count += 1;
    return state.count;
  }
}
const c = new Counter();
console.log(c.inc(), c.inc(), c.count); // 1 2 undefined
```

## よくある誤解

- 「参照を切ればすぐ消える」わけではない。回収の時期は保証されず、消えたことを観測する手段も無い。時期に依存した処理は書けない
- 通常の`Map`はキーを強く保持するので、消し忘れるとオブジェクトが残り続ける。逆に、列挙や件数が要るデータは`WeakMap`では扱えない
- キーを持っていないと値を引けないため、「後で一覧から探す」用途には使えない。引くためのキーを保持している場面専用

## まとめ

キーの寿命にエントリの寿命を合わせたいときに`WeakMap`/`WeakSet`を使う。列挙できない・時期を観測できないという制約を受け入れる代わりに、消し忘れによる保持を避けられる。
