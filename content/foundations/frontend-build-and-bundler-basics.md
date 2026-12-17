---
name: ビルドとバンドラの基礎(フロントエンド)
category: Framework
subcategory: Web(Next.js等)
summary: 分割して書いたソースを、ブラウザが読める形に変換・結合して配布用ファイルにする過程。変換、結合、不要コードの除去、圧縮を扱う。
operationSteps:
- label: ソースを書く
  note: モジュールに分けて、型付きの言語などで書く
- label: 依存をたどる
  note: 入口からimportをたどり、必要なファイルを集める
- label: 変換する
  note: ブラウザが読めるJavaScriptやCSSの形に直す
- label: 不要な分を落とす
  note: 使われていないコードを除く場合がある
- label: 配布用に出力する
  note: 結合・圧縮された配布用ファイル(分割出力の場合もある)を配信する
visual:
  kind: graph
  directed: true
  question: 書いたソースは、どう配布用ファイルになる?
  legend:
  - key: entry
    label: 入口
    tone: blue
  - key: included
    label: 含まれる
    tone: green
  - key: dropped
    label: 除かれる
    tone: gray
  - key: output
    label: 配布用
    tone: violet
  nodes:
  - id: main
    label: 入口
    x: 10
    y: 50
  - id: util
    label: 部品A
    x: 38
    y: 25
  - id: unused
    label: 未使用のexport
    x: 38
    y: 75
  - id: bundle
    label: 配布用
    x: 82
    y: 50
  edges:
  - from: main
    to: util
  - from: util
    to: unused
  - from: util
    to: bundle
  steps:
  - nodes:
      main: entry
    focus:
    - main
    short: ソースを書く
    verdict: ○ 入口のファイルから始まる
  - nodes:
      util: included
      unused: included
    edges:
      main>util: included
      util>unused: included
    short: 依存をたどる
    verdict: ○ importをたどって集める
  - notes:
      util: 変換済み
    focus:
    - util
    short: 変換する
    verdict: ○ ブラウザが読める形に直す
  - nodes:
      unused: dropped
    edges:
      util>unused: dropped
    notes:
      unused: 使われていない
    focus:
    - unused
    short: 不要分を落とす
    verdict: △ 条件を満たす未使用コードは除かれる
  - nodes:
      bundle: output
    edges:
      util>bundle: output
    focus:
    - bundle
    short: 配布用に出力
    verdict: ○ 配布用ファイル(分割出力の場合もある)として配信する
tips:
- ビルド結果の大きさを確認し、急に増えたら原因の依存を調べる
- 開発時の表示と配布用の出力で、挙動が変わらないか確かめる
- 環境変数の埋め込み範囲を把握し、秘密情報を含めない
---

## 概要

フロントエンドの**ビルド**は、モジュールに分けて書いたソースを、ブラウザが読める配布用ファイルに変換する過程である。これを担う道具が**バンドラ**で、依存の収集、変換、結合、圧縮などを行う。

## 仕組み

- 入口のファイルからimportをたどり、必要なモジュールを集める
- TypeScriptやJSXなど、そのままではブラウザが読めない記法を変換する
- 使われていないコードは、条件を満たせば除かれる(ツリーシェイキング)
- 複数のファイルを必要に応じて結合・分割し、空白の除去などで圧縮して出力する
- 開発時には、変更を検知して素早く反映する仕組みが併用されることが多い

## 具体例(コード)

```ts
// 入口: main.ts
import { formatPrice } from "./format";

const el = document.querySelector("#price");
if (el) el.textContent = formatPrice(1200);
```

```ts
// format.ts
export function formatPrice(value: number): string {
  return `${value.toLocaleString()}円`;
}

export function unusedHelper(): string {
  return "どこからも使われていない";
}
```

`unusedHelper`のように使われていない関数は、副作用が無いと判断できれば配布用ファイルから除かれる場合がある。判断できない場合は残るため、除去を前提にしすぎない。

## よくある誤解

- 「ビルドはファイルを1つにまとめるだけ」— 変換や不要コードの除去、分割出力なども含まれる
- 「開発時に動けば配布用でも同じ」— 圧縮や環境変数の扱いで挙動が変わる場合がある
- 「環境変数は全部ブラウザに渡してよい」— 配布用ファイルに埋め込まれた値は誰でも読める。秘密情報は含めない

## まとめ

ビルドとバンドラは、書きやすいソースと配布しやすいファイルの橋渡しをする。出力の大きさと、埋め込まれる情報の範囲を確認することが運用の要点になる。
