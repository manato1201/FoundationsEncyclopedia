---
name: テンプレートリテラル型の基礎(TypeScript)
category: プログラミング言語
subcategory: TypeScript
summary: 文字列リテラル型を組み合わせて、イベント名やパスのような文字列の形を型で表す。
operationSteps:
  - label: "文字列の形を型で書く"
    note: "`on${...}`の形で組み立てる"
  - label: "ユニオンと組み合わせる"
    note: "候補の数だけ型が展開される"
  - label: "合う文字列を入れる"
    note: "onClickはEventNameに合う"
  - label: "合わない文字列は止まる"
    note: "clickだけでは型エラーになる"
  - label: "パスの形にも使う"
    note: "数値の区間を含む形も表せる"
visual:
  kind: zones
  question: "EventName型に入る文字列と、入らない文字列はどれか?"
  arrows: false
  legend:
    - { key: shape, label: "型の形", tone: blue, mark: "形" }
    - { key: ok, label: "形に合う", tone: green, mark: "○" }
    - { key: ng, label: "形に合わない", tone: pink, mark: "×" }
  zones:
    - { id: shapezone, label: "型の形", note: "テンプレート" }
    - { id: okzone, label: "合う文字列", note: "代入できる" }
    - { id: ngzone, label: "合わない文字列", note: "型エラー" }
  items:
    - { id: shape1, label: "`on${大文字の候補}`" }
    - { id: okclick, label: "\"onClick\"" }
    - { id: okchange, label: "\"onChange\"" }
    - { id: ngclick, label: "\"click\"" }
    - { id: nghover, label: "\"onHover\"" }
    - { id: shape2, label: "`/users/${number}`" }
    - { id: okroute, label: "\"/users/42\"" }
    - { id: ngroute, label: "\"/users/abc\"" }
  steps:
    - short: "形を書く"
      place: { shape1: shapezone, okclick: null, okchange: null, ngclick: null, nghover: null, shape2: null, okroute: null, ngroute: null }
      state: { shape1: shape }
      verdict: "onの後ろに、頭文字を大文字にした候補が続く形を表す"
    - short: "展開"
      place: { okclick: okzone, okchange: okzone }
      state: { okclick: ok, okchange: ok }
      highlight: [shape1, okclick, okchange]
      verdict: "ユニオンの候補2つが展開され、合う文字列はこの2つだけになる"
    - short: "合う"
      highlight: [okclick]
      verdict: "\"onClick\"は形に合うので、そのまま代入できる"
    - short: "合わない"
      place: { ngclick: ngzone, nghover: ngzone }
      state: { ngclick: ng, nghover: ng }
      highlight: [ngclick, nghover]
      verdict: "× \"click\"や\"onHover\"は形に合わず、型検査で止まる"
    - short: "パス"
      place: { shape2: shapezone, okroute: okzone, ngroute: ngzone }
      state: { shape2: shape, okroute: ok, ngroute: ng }
      highlight: [shape2, okroute, ngroute]
      verdict: "○ \"/users/42\"は合うが、\"/users/abc\"は数値の区間でないため止まる"
  summary: "テンプレートリテラル型は、文字列の形そのものを型として検査する。"
tips:
  - CapitalizeやUppercaseなどの組み込み型と組み合わせると、命名規則を型で表せる。
  - 候補が多すぎると型が巨大になるため、ユニオンの要素数を抑えて使う。
  - 実行時の文字列検査ではないので、外部入力は別途確かめる必要がある。
---

## 概要

テンプレートリテラル型は、文字列リテラル型をテンプレートの形で組み合わせ、文字列の形そのものを型にする仕組み。イベント名やURLパスのように、規則のある文字列を型検査で守れる。

## 基礎文法

```typescript
type EventName = `on${Capitalize<"click" | "change">}`;
// "onClick" | "onChange"
const ev: EventName = "onClick";
// @ts-expect-error 形に合わない文字列は入らない
const bad: EventName = "click";

type Route = `/users/${number}`;
const route: Route = "/users/42";
console.log(ev, route); // onClick /users/42
```

- ユニオン型を埋め込むと、候補の組み合わせへ展開される
- `Capitalize`、`Uppercase`、`Lowercase`、`Uncapitalize` の組み込み型が使える
- `${number}` のように、数値として読める区間も表せる

## つまずきやすい点

- 候補の組み合わせが増えると型が巨大になり、型検査が遅くなることがある
- 実行時の検査ではない。外部から来た文字列が形に合うかは、別途確かめる必要がある
- `${string}` と書くと、ほぼ任意の文字列を受け入れてしまう

## 実装例(コード)

```typescript
type Method = "get" | "post";
type Endpoint = `/${Method}/users`;
const endpoint: Endpoint = "/post/users";
console.log(endpoint); // /post/users
```
