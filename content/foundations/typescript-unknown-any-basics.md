---
name: unknownとanyの違い(TypeScript)
category: プログラミング言語
subcategory: TypeScript
summary: どちらも何でも入るが、anyは検査を素通りし、unknownは絞り込みをしてからしか使えない。
operationSteps:
  - label: "文字列を入れる"
    note: "anyにもunknownにも入る"
  - label: "数値として使おうとする"
    note: "anyは通り、unknownはエラーになる"
  - label: "型を確かめて絞り込む"
    note: "typeofで文字列だと確定させる"
  - label: "絞り込んだ後に使う"
    note: "文字列のメソッドが呼べる"
  - label: "入口ではunknownを選ぶ"
    note: "外部入力は確かめてから使う"
visual:
  kind: compare
  question: "anyとunknownに文字列を入れると、どこまで素通りできる?"
  approx: "anyは広い素通り口、unknownは狭い門。点灯数は自由度の模式"
  columns:
    - { id: any, label: "any", tag: "検査なし・素通り", tone: pink, units: { count: 16, cols: 8, label: "素通りできる操作" } }
    - { id: unknown, label: "unknown", tag: "絞り込みの門", tone: green, units: { count: 4, cols: 2, label: "素通りできる操作" } }
  steps:
    - short: "入れる"
      cells:
        any: { lit: 16, order: all, text: "文字列が入る" }
        unknown: { lit: 4, order: all, text: "文字列が入る" }
      verdict: "入れる側はどちらも自由で、違いは使う側に現れる"
    - short: "使う"
      cells:
        any: { lit: 16, order: all, mark: poor, text: "numberへ代入できてしまう" }
        unknown: { lit: 0, order: all, mark: good, text: "門が閉じ使えない" }
      verdict: "anyは検査を素通りし、unknownは使う前に確かめさせる"
    - short: "絞り込む"
      cells:
        any: { lit: 16, order: all, text: "確かめなくても通る" }
        unknown: { lit: 2, order: all, text: "typeofで文字列と確定" }
      verdict: "unknownはtypeofなどの絞り込みで、門が半分開いて使える範囲が広がる"
    - short: "使う"
      cells:
        any: { lit: 16, order: all, mark: fair, text: "何でも呼べてしまう" }
        unknown: { lit: 4, order: all, mark: good, text: "toUpperCaseが呼べる" }
      verdict: "絞り込んだ後は、unknownでも文字列として安全に使える"
    - short: "選ぶ"
      cells:
        any: { lit: 16, order: all, mark: poor, text: "誤りが実行時まで残る" }
        unknown: { lit: 4, order: all, mark: good, text: "誤りを型検査で止める" }
      verdict: "○ 外部入力の入口ではunknownを選び、確かめてから使う"
  summary: "anyは検査の放棄、unknownは絞り込みを強制する安全な受け口である。"
tips:
  - JSON.parseの戻り値はanyになるため、unknownで受けてから形を確かめるとよい。
  - anyが1か所混ざると周囲へ伝播するので、境界でunknownへ寄せて止める。
  - 絞り込みが何度も要る形は、型ガード関数に切り出して再利用するとよい。
---

## 概要

`any` と `unknown` は、どちらもどんな値でも代入できる。違いは使う側で、`any` は型検査を素通りするのに対し、`unknown` は `typeof` などで型を絞り込むまで操作できない。外部から来た値の受け口には `unknown` が向く。

## 基礎文法

```typescript
let a: any = "hi";
const n1: number = a; // 通ってしまう(実際は文字列)

let u: unknown = "hi";
// @ts-expect-error 絞り込む前はnumberへ代入できない
const n2: number = u;

if (typeof u === "string") {
  console.log(u.toUpperCase()); // HI
}
```

- `unknown` へは何でも代入できるが、`unknown` から具体的な型へは直接代入できない
- 絞り込みには `typeof`、`instanceof`、プロパティの有無の確認などが使える
- `any` は代入先の型検査まで無効化し、誤りを実行時まで残す

## つまずきやすい点

- `JSON.parse` の戻り値は `any` のため、そのまま使うと検査が効かない。`unknown` で受け直すと絞り込みを強制できる
- `as` による型アサーションで無理に通すと、`any` と同じく誤りが残る
- `unknown` のままプロパティへ触ることはできない。まず形を確かめる

## 実装例(コード)

```typescript
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const input: unknown = JSON.parse('{"name":"Aoi"}');
if (isRecord(input) && typeof input.name === "string") {
  console.log(input.name.toUpperCase()); // AOI
}
```
