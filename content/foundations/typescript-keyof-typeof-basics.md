---
name: keyofとtypeofの基礎(TypeScript)
category: プログラミング言語
subcategory: TypeScript
summary: 値から型を取り出すtypeofと、型からキー名を取り出すkeyofで、二重管理をなくす。
operationSteps:
  - label: "値として設定を書く"
    note: "as constでリテラル型に固定する"
  - label: "typeofで型を取り出す"
    note: "値の形がそのまま型になる"
  - label: "keyofでキー名を取り出す"
    note: "'host' | 'port'になる"
  - label: "キーを受け取る関数を書く"
    note: "存在しないキーは型エラーになる"
  - label: "値を変えても型が追従する"
    note: "定義は値の1か所だけになる"
visual:
  kind: graph
  question: "configから取り出したKey型で、getに渡せる文字列はどれか?"
  directed: true
  legend:
    - { key: value, label: "値", tone: blue, mark: "値" }
    - { key: type, label: "型", tone: violet, mark: "型" }
    - { key: ok, label: "渡せる", tone: green, mark: "○" }
    - { key: ng, label: "型エラー", tone: pink, mark: "×" }
  nodes:
    - { id: config, label: "config", x: 10, y: 50 }
    - { id: cfgtype, label: "Config型", x: 36, y: 50 }
    - { id: key, label: "Key型", x: 62, y: 50 }
    - { id: get, label: "get(k)", x: 88, y: 22 }
    - { id: bad, label: "'missing'", x: 88, y: 78, hidden: true }
  edges:
    - { from: config, to: cfgtype, label: "typeof" }
    - { from: cfgtype, to: key, label: "keyof" }
    - { from: key, to: get }
    - { from: key, to: bad, hidden: true }
  steps:
    - short: "値"
      nodes: { config: value }
      notes: { config: "{host, port} as const" }
      focus: [config]
      verdict: "設定は値として1か所に書く。as constでリテラル型に固定される"
    - short: "typeof"
      nodes: { cfgtype: type }
      edges: { "config>cfgtype": type }
      notes: { cfgtype: "値の形そのまま" }
      focus: [cfgtype]
      verdict: "typeof configは、値の形をそのまま型として取り出す"
    - short: "keyof"
      nodes: { key: type }
      edges: { "cfgtype>key": type }
      notes: { key: "'host' | 'port'" }
      focus: [key]
      callout: { value: "2つだけ", label: "渡せる文字列" }
      verdict: "keyofはキー名のユニオン型を作る。渡せるのは'host'と'port'だけ"
    - short: "関数"
      nodes: { get: ok, bad: ng }
      edges: { "key>get": ok, "key>bad": ng }
      notes: { get: "k: Key", bad: "存在しないキー" }
      focus: [get, bad]
      verdict: "get('missing')のような存在しないキーは、型検査で止まる"
    - short: "結果"
      notes: { get: "localhost / 8080" }
      focus: [config, get]
      verdict: "○ 設定の定義は値の1か所だけで、型は矢印を辿って自動で追従する"
  summary: "typeofは値から型へ、keyofは型からキー名へ。定義の二重管理をなくせる。"
tips:
  - 配列から要素の型を取り出すときは、typeof list[number]の形が使える。
  - 文字列キーのkeyofはリテラルのユニオンになるので、switchの網羅性検査にも使える。
  - as constを忘れると値がstringやnumberへ広がり、リテラルの情報が失われる。
---

## 概要

型の文脈で使う `typeof` は、値の型を取り出す演算子。`keyof` は、オブジェクト型のキー名をユニオン型として取り出す（文字列キーなら文字列リテラルのユニオン）。値を先に書き、型をそこから導くことで、同じ形を2か所に書く二重管理を避けられる。

## 基礎文法

```typescript
const config = { host: "localhost", port: 8080 } as const;
type Config = typeof config;
type Key = keyof Config; // "host" | "port"
function get(k: Key) {
  return config[k];
}
console.log(get("host"), get("port")); // localhost 8080
// @ts-expect-error 存在しないキーは渡せない
get("missing");
```

- `as const` を付けると、プロパティは `readonly` のリテラル型になる
- `Config[Key]` のように書くと、値の型のユニオンが得られる
- 配列では `typeof list[number]` で要素の型を取り出せる

## つまずきやすい点

- 実行時の `typeof` 演算子とは別物で、型の位置に書いたときだけ型を取り出す
- `as const` がないと `host` は `string` 型へ広がり、特定の値である情報が失われる
- `keyof` は型に対して使う。値へ直接使うときは `keyof typeof config` と重ねる

## 実装例(コード)

```typescript
const roles = ["admin", "editor", "viewer"] as const;
type Role = (typeof roles)[number]; // "admin" | "editor" | "viewer"
const role: Role = "editor";
console.log(role, roles.length); // editor 3
```
