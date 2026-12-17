---
name: オプショナルチェーンとnull合体演算子
category: プログラミング言語
subcategory: JavaScript
summary: "nullやundefinedで止まらずに深いプロパティを読み、既定値を0や空文字を潰さずに補う演算子。"
operationSteps:
  - label: "?.で深いプロパティを読む"
    note: "途中がnullやundefinedなら全体がundefined"
  - label: "||との違いを確かめる"
    note: "||は0も既定値に置き換え、??は0を残す"
  - label: "空文字でも違いが出る"
    note: "||は置き換え、??はそのまま残す"
  - label: "??で既定値を補う"
    note: "nullとundefinedのときだけ右辺を使う"
  - label: "短絡で右側を評価しない"
    note: "止まった先の式は実行されない"
visual:
  kind: trace
  question: "countが0のとき、||と??で結果はどう違う?"
  language: javascript
  code: |
    const u = { address: null,
      count: 0, label: "" };
    const d = "default";
    console.log(u.address?.city);
    console.log(u.count || 10);
    console.log(u.count ?? 10);
    console.log(u.label || d);
    console.log(u.label ?? d);
    console.log(u.missing?.deep
      ?.value ?? "fallback");
  vars:
    - { id: city, label: "address?.city" }
    - { id: count, label: "countの補完" }
    - { id: label, label: "labelの補完" }
  panes: [vars, output]
  steps:
    - short: "?.で読む"
      line: 4
      set: { city: "undefined" }
      output: "undefined"
      verdict: "addressがnullなので例外にならず、全体がundefinedになる"
    - short: "||との違い"
      line: 6
      set: { count: "||:10 / ??:0" }
      output: "10
0"
      verdict: "count=0は||では既定値に潰れるが、??では0のまま残る"
    - short: "空文字でも"
      line: 8
      set: { label: "||:default / ??:''" }
      output: "default
(空文字)"
      verdict: "空文字も||では置き換わり、??ではそのまま残る"
    - short: "??で補う"
      line: 9
      set: { city: "→ 'fallback'" }
      output: "fallback"
      verdict: "??は左辺がnullかundefinedのときだけ右辺を使う"
    - short: "短絡"
      line: 9
      verdict: "○ ?.で止まった先のプロパティ参照は評価されず、例外も起きない"
  summary: "?.はnullやundefinedで安全に止まり、??はその2つのときだけ既定値を補う。"
tips:
  - "0や空文字が正しい値になりうる項目の既定値には||でなく??を使い、値を潰さない。"
  - "?.を付けすぎると本来のバグまでundefinedで隠れるので、欠けてよい場所に絞って付ける。"
  - "??と&&や||を混ぜるときは括弧で優先順位を明示し、構文エラーと読み違いを防ぐ。"
---

## 概要

オプショナルチェーン`?.`は、途中の値が`null`や`undefined`でも例外を投げずに、式全体を`undefined`にする演算子。null合体演算子`??`は、左辺が`null`か`undefined`のときだけ右辺の既定値を使う。深く入れ子になったデータの読み取りと、既定値の補完を短く書くための組み合わせ。

## 基礎文法

```javascript
const user = { name: "A", address: null, count: 0, label: "" };
console.log(user.address?.city);                  // undefined
console.log(user.count || 10, user.count ?? 10);  // 10 0
console.log(user.label || "default", user.label ?? "default"); // default ""
console.log(user.missing?.deep?.value ?? "fallback");          // fallback
```

- メソッド呼び出しは`obj.method?.()`、添字参照は`arr?.[0]`と書ける。無ければ`undefined`になる
- `?.`で止まった場合、その先の参照や引数の式は評価されない(短絡)
- `delete obj.a?.b`のように削除にも使える

## 実装例(コード)

```javascript
const obj = { greet() { return "hi"; } };
console.log(obj.greet?.()); // hi
console.log(obj.bye?.());   // undefined(例外にならない)

const a = { b: null };
console.log(a?.b?.c); // undefined
// a?.b.c は、aはあるがbがnullなので TypeError になる
```

## よくある誤解

- `||`による既定値は、`0`・`""`・`false`といった正しい値まで置き換えてしまう。「無いときだけ補う」なら`??`を使う
- `a?.b.c`は`b`が`null`だと例外になる。守られるのは`?.`を付けた箇所だけで、欠けうる段すべてに付ける必要がある
- `?.`への代入(`a?.b = 1`)は書けない。書き込み側の分岐は通常の`if`で書く
- `??`と`&&`や`||`を括弧なしで混ぜると構文エラーになる。優先順位は括弧で明示する

## まとめ

読む側の安全は`?.`、既定値の補完は`??`。`||`との違いは「0や空文字を値として残すかどうか」で、欠けてよい場所に絞って使うことで、本来のバグを隠さずに済む。
