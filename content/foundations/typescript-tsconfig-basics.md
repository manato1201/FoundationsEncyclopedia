---
name: tsconfig.jsonの基礎
category: プログラミング言語
subcategory: TypeScript
summary: "対象ファイル・型検査の厳しさ・出力形式を、tsconfig.jsonで宣言する設定。"
operationSteps:
  - label: "includeで対象を決める"
    note: "どのファイルをプロジェクトに含めるか"
  - label: "strictで型検査を厳しくする"
    note: "null安全性などの検査がまとめて有効になる"
  - label: "targetとlibで前提を決める"
    note: "出力の言語水準と、使える標準APIの型"
  - label: "module系でモジュール方式を決める"
    note: "moduleとmoduleResolutionの組み合わせ"
  - label: "noEmitで型検査だけにする"
    note: "変換はバンドラに任せ、tscは検査専用にする"
visual:
  kind: zones
  question: "srcのファイルは、tsconfigの設定でどう扱われる?"
  legend:
    - { key: target, label: "検査対象", tone: blue, mark: "対" }
    - { key: checked, label: "型検査を通した", tone: green, mark: "済" }
    - { key: excluded, label: "対象外", tone: gray, mark: "外" }
  zones:
    - { id: src, label: "src/", note: "includeの対象" }
    - { id: check, label: "tscの型検査", note: "strict・libなどの設定で検査" }
    - { id: outside, label: "対象外", note: "includeに含まれない場所" }
  items:
    - { id: main, label: "src/main.ts" }
    - { id: util, label: "src/util.ts" }
    - { id: script, label: "scripts/tool.ts" }
  steps:
    - place: { main: src, util: src, script: outside }
      state: { main: target, util: target, script: excluded }
      verdict: "includeがsrcだけなら、srcからimportされていないscripts/tool.tsはプロジェクトの対象外"
    - place: { main: check, util: check }
      zoneFocus: [check]
      verdict: "strictなどの設定で、対象ファイルが型検査される"
    - highlight: [main, util]
      verdict: "targetとlibが、使える構文と標準APIの型の前提を決める"
    - highlight: [main]
      verdict: "moduleとmoduleResolutionが、importの解決方法を決める"
    - state: { main: checked, util: checked }
      verdict: "○ noEmitなら出力は作らず、型検査の結果だけが返る"
  summary: "tsconfigは対象・厳しさ・前提・モジュール方式・出力の有無を宣言する設定ファイル。"
tips:
  - "strictは最初から有効にし、後から厳しくして大量のエラーを抱える事態を避ける。"
  - "pathsは型検査用の対応付けで、出力のimportは書き換わらない。実行側の解決も合わせて設定する。"
  - "設定を変えたらエディタとコマンドラインの両方で効いているか、小さな型エラーで確かめる。"
---

## 概要

`tsconfig.json`は、TypeScriptプロジェクトの設定を宣言するファイル。どのファイルを対象にするか、型検査をどれだけ厳しくするか、どの言語水準と標準APIを前提にするか、モジュールをどう解決するか、をここで決める。エディタの型検査もコマンドラインの`tsc`も、原則としてこの設定を読む。

## 基礎文法

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "lib": ["ES2022", "DOM"],
    "strict": true,
    "noEmit": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src"]
}
```

- `include`は対象ファイルの範囲、`exclude`はその中から除く範囲、`files`は個別指定
- `strict`は、null安全性など複数の厳しい検査をまとめて有効にするスイッチ
- `target`は出力の言語水準、`lib`は型として使える標準APIの範囲。`DOM`を入れると`document`などの型が使える
- 共通設定は`extends`で別の設定ファイルから継承できる

## 実装例(コード)

```typescript
// src/main.ts(libにDOMとES2022がある前提)
const title: string = document.title;
console.log(title.toUpperCase());
const values: number[] = [1, 2, 3];
console.log(values.at(-1)); // 3
```

## よくある誤解

- `paths`による別名は型検査のための対応付けで、出力される`import`の文字列は書き換わらない。実行側(バンドラやランタイム)にも同じ解決方法を設定する必要がある
- `exclude`は「絶対に読まない」という指定ではない。対象ファイルから`import`されていれば、そのファイルはプロジェクトに含まれる
- `noEmit`は型検査だけを行う設定で、変換やバンドルは別の道具が担う構成で使う。`tsc`で出力も作る構成とは役割が違う
- 設定ファイルが無い場所では、エディタとコマンドラインで前提が食い違うことがある。プロジェクトの直下など共有できる場所に置くのが通例で、必須の場所ではなく`-p`で指定もできる

## まとめ

`tsconfig.json`は対象・厳しさ・前提・モジュール方式・出力の有無を宣言する。`strict`を最初から有効にし、`paths`のような型検査だけの設定と実行側の設定を混同しないことが要点。
