---
name: satisfies演算子の基礎(TypeScript)
category: プログラミング言語
subcategory: TypeScript
summary: "型に合うかだけを検査し、値の具体的な型はそのまま保つsatisfiesの使い方(TypeScript 4.9以降)。"
operationSteps:
  - label: "期待する型を用意する"
    note: "色名から色への対応表の型"
  - label: "値へsatisfiesを付ける"
    note: "形が合うかだけを検査させる"
  - label: "具体的な型が残る"
    note: "redは配列、greenは文字列のまま"
  - label: "具体的な型のまま使う"
    note: "red[0]はnumber、greenはstringとして使える"
  - label: "注釈やasと使い分ける"
    note: "広げず、ごまかさずに検査する"
visual:
  kind: zones
  question: "satisfiesを付けると、palette.redとpalette.greenの型はどう残る?"
  legend:
    - { key: check, label: "検査の型", tone: gray, mark: "検" }
    - { key: red, label: "数値のタプル", tone: pink, mark: "赤" }
    - { key: green, label: "文字列", tone: green, mark: "緑" }
  zones:
    - { id: check, label: "検査(Palette型)", note: "形が合うかだけ見る" }
    - { id: palette, label: "paletteの値" }
    - { id: use, label: "使う側" }
  items:
    - { id: rule, label: "string か [数, 数, 数]" }
    - { id: red, label: "red: [255, 0, 0]" }
    - { id: green, label: "green: \"#00ff00\"" }
    - { id: ok, label: "✓ 形が合う" }
    - { id: keep, label: "具体的な型のまま" }
    - { id: usered, label: "red[0] は number" }
    - { id: usegreen, label: "green は string" }
  steps:
    - short: "期待する型"
      place: { rule: check }
      state: { rule: check }
      highlight: [rule]
      verdict: "値は文字列か、数値3つのタプルのどちらかと決める"
    - short: "付ける"
      place: { red: palette, green: palette, ok: check }
      state: { red: red, green: green, ok: check }
      highlight: [ok, red, green]
      verdict: "satisfies Paletteで形を検査。合わない値は型エラーになる"
    - short: "型が残る"
      place: { keep: palette }
      state: { keep: check }
      highlight: [red, green, keep]
      verdict: "検査を受けても、redはタプル・greenは文字列のまま。広い型に広がらない"
    - short: "使える"
      place: { usered: use, usegreen: use }
      state: { usered: red, usegreen: green }
      highlight: [usered, usegreen]
      verdict: "palette.red[0]はnumber、palette.greenはstringとしてそのまま使える"
    - short: "結果"
      highlight: [ok, red, green]
      verdict: "○ 検査は受けるが型は広がらない。asのように検査をごまかすこともない"
  summary: "satisfiesは形の検査だけを行い、値の具体的な型をそのまま保つ。"
tips:
  - キーを限定した型でsatisfiesを使うと、キー名の補完と具体的な型の両方が残る。
  - asで通す前にsatisfiesで置き換えられないか確かめ、検査の穴を減らす。
  - satisfiesは型を変えないため、readonlyにしたいときはas constと組み合わせる。
---

## 概要

`satisfies` 演算子(TypeScript 4.9以降)は、値が期待する型に合うかだけを検査し、値自身の具体的な型はそのまま保つ。型注釈のように型が広がらず、`as` のように検査をごまかすこともない。

## 基礎文法

```typescript
type Palette = Record<string, string | [number, number, number]>;
const palette = {
  red: [255, 0, 0],
  green: "#00ff00",
} satisfies Palette;
const r: number = palette.red[0];  // redはタプルのまま
const g: string = palette.green;   // greenは文字列のまま
console.log(r, g); // 255 #00ff00
```

- 型注釈 `const palette: Palette = ...` では、各値の型が `string | [number, number, number]` へ広がってしまう
- `as Palette` は、合わない値でも通してしまう場合がある
- `satisfies` は合わない値を型エラーにしつつ、具体的な型を残す

## つまずきやすい点

- `satisfies` は型を変換しない。`readonly` にしたいときは `as const` と組み合わせる
- TypeScript 4.8以前では使えない。プロジェクトの版を確認する
- キーを限定した型では、型側にないキーを書くと余分なプロパティとして指摘される。`Record<string, ...>`のように任意のキーを許す型では通る

## 実装例(コード)

```typescript
type Routes = Record<string, { path: string; auth: boolean }>;
const routes = {
  home: { path: "/", auth: false },
  admin: { path: "/admin", auth: true },
} satisfies Routes;
console.log(routes.admin.path, routes.home.auth); // /admin false
```
