---
name: ProxyとReflectの基礎
category: プログラミング言語
subcategory: JavaScript
summary: "オブジェクトへの読み書きを横取りするProxyと、元の操作をそのまま行うReflectの組み合わせ。"
operationSteps:
  - label: "対象とハンドラを用意する"
    note: "getやsetなどのトラップを関数で書く"
  - label: "Proxyで包む"
    note: "利用側は包んだ方を通常のオブジェクトとして使う"
  - label: "書き込みをsetトラップで検査する"
    note: "正しい値はReflect.setで対象へ書き込む"
  - label: "読み取りをgetトラップで補う"
    note: "無いプロパティに既定値を返す"
  - label: "不正な代入を止める"
    note: "例外を投げて元の値を守る"
visual:
  kind: trace
  question: "priceへの不正な代入は、どこで止まる?"
  language: javascript
  code: |
    const product = { price: 100 };
    const guarded = new Proxy(product, {
      set(t, k, v) {
        if (k === "price" && v < 0)
          throw new RangeError(
            "price must be >= 0");
        return Reflect.set(t, k, v);
      },
      get(t, k, r) {
        return k in t ? Reflect.get(t, k, r)
                      : "(none)";
      },
    });
    guarded.price = 120;
    console.log(guarded.price, guarded.color);
    try { guarded.price = -1; }
    catch (e) { console.log(e.name); }
  vars:
    - { id: price, label: "price" }
    - { id: guarded, label: "guarded" }
    - { id: read, label: "読み取り" }
  panes: [vars, output]
  steps:
    - short: "対象"
      line: 1
      set: { price: "100" }
      verdict: "元のオブジェクトproductを用意する"
    - short: "包む"
      line: 2
      set: { guarded: "Proxy" }
      verdict: "setとgetのトラップを持つハンドラで包む"
    - short: "検査"
      line: 14
      set: { price: "120" }
      verdict: "price=120は検査を通り、Reflect.setで対象に書き込まれる"
    - short: "補う"
      line: 15
      set: { read: "120 / (none)" }
      output: "120 (none)"
      verdict: "無いcolorはgetトラップが既定値'(none)'を返す"
    - short: "止める"
      line: 16
      set: { price: "120(不変)" }
      output: "RangeError"
      verdict: "○ price=-1はsetトラップがRangeErrorを投げ、値は120のまま変わらない"
  summary: "Proxyは操作を横取りし、Reflectは元の操作をそのまま実行して成否を返す。"
tips:
  - "トラップの中ではReflectで元の操作を行い、成否の真偽値をそのまま返すと約束を守れる。"
  - "検証や記録など横取りが要る場所に絞って使い、通常のオブジェクトで済む所には持ち込まない。"
  - "対象そのものへの参照を外に渡すとトラップを素通りされるので、公開するのはProxy側だけにする。"
---

## 概要

`Proxy`は、オブジェクトへのプロパティの読み取り・書き込みなどの操作を「トラップ」と呼ばれる関数で横取りする仕組み。値の検証、既定値の補完、アクセスの記録などを、利用側のコードを変えずに差し込める。`Reflect`は、横取りした操作を元の意味どおりに実行するための関数群で、トラップの中で使うのが定型になる。

## 基礎文法

```javascript
const product = { name: "pen", price: 100 };
const guarded = new Proxy(product, {
  set(target, prop, value) {
    if (prop === "price" && value < 0) {
      throw new RangeError("price must be >= 0");
    }
    return Reflect.set(target, prop, value); // 元の書き込みを行い成否を返す
  },
  get(target, prop, receiver) {
    return prop in target ? Reflect.get(target, prop, receiver) : "(none)";
  },
});
guarded.price = 120;
console.log(guarded.price, guarded.color); // 120 (none)
```

- トラップには`get`・`set`のほか、`has`(in演算子)・`deleteProperty`・`ownKeys`などがある
- `set`トラップは、書き込みが成功したかどうかを真偽値で返す約束になっている
- `Reflect.get`の第3引数`receiver`を渡すと、ゲッター内の`this`がProxy側を指すようになる

## 実装例(コード)

```javascript
const guarded2 = new Proxy({ price: 100 }, {
  set(target, prop, value) {
    if (prop === "price" && value < 0) {
      throw new RangeError("price must be >= 0");
    }
    return Reflect.set(target, prop, value);
  },
});
try {
  guarded2.price = -1;
} catch (e) {
  console.log(e.constructor.name, guarded2.price); // RangeError 100
}
```

## よくある誤解

- Proxyは対象のコピーではない。対象そのものへの参照が残っていると、そちら経由の操作はトラップを素通りする
- トラップは好き勝手な値を返せるわけではない。書き換え不可・再定義不可のプロパティについて、実際と違う値を`get`で返すような不変条件の違反は`TypeError`になる
- 全てのオブジェクトをProxyで包む必要はない。横取りが要らない場所では通常のオブジェクトの方が単純で、意図も読み取りやすい

## まとめ

横取りは`Proxy`のトラップ、元の操作の実行は`Reflect`。検証や既定値のような横断的な処理を、利用側を変えずに差し込むための道具として使う。
