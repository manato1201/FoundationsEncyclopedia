---
name: WebAssemblyの基礎
category: IT知識
subcategory: Webの基礎
summary: ブラウザの中で安全に実行できるバイナリ形式。CやRustなどで書いた処理をWebページから呼び出せる。
operationSteps:
  - label: 対応言語で処理を書く
    note: C・C++・Rustなど、コンパイルできる言語で書く
  - label: .wasmファイルへコンパイルする
    note: ブラウザが読めるバイナリ形式に変換する
  - label: ブラウザが検証して読み込む
    note: 形式が正しいか確かめ、実行できる形に用意する
  - label: JavaScriptから関数を呼ぶ
    note: 公開した関数を、通常の関数のように呼び出す
  - label: 画面表示はJavaScriptが担う
    note: DOM操作などはJavaScript側の仕事のまま残る
visual:
  kind: zones
  question: "Rustで書いた計算は、どうやってブラウザで動くのか?"
  legend:
    - { key: src, label: "ソースコード", tone: gray, mark: "源" }
    - { key: bin, label: "バイナリ(.wasm)", tone: blue, mark: "W" }
    - { key: run, label: "実行中", tone: green, mark: "動" }
    - { key: result, label: "計算結果", tone: amber, mark: "答" }
  zones:
    - { id: dev, label: "開発環境", note: "手元のPC" }
    - { id: server, label: "Webサーバー", note: "配信する場所" }
    - { id: sandbox, label: "ブラウザの砂箱", note: "隔離された実行環境" }
    - { id: page, label: "Webページ", note: "JavaScriptとDOM" }
  items:
    - { id: code, label: "add.rs(計算のコード)" }
    - { id: module, label: "add.wasm" }
    - { id: answer, label: "計算結果 42" }
  steps:
    - short: "コードを書く"
      place: { code: dev, module: null, answer: null }
      state: { code: src }
      zoneFocus: [dev]
      verdict: "計算処理をRustやCなどで書く。ブラウザはこの言語を直接は読めない"
    - short: "コンパイル"
      place: { code: dev, module: server }
      state: { module: bin }
      highlight: [module]
      verdict: "ブラウザが読める.wasmというバイナリ形式に変換し、サーバーへ置く"
    - short: "読み込みと検証"
      place: { module: sandbox }
      state: { module: run }
      zoneFocus: [sandbox]
      verdict: "ブラウザは形式を検証してから、隔離された環境で実行できる形に用意する"
    - short: "JSから呼ぶ"
      place: { answer: sandbox }
      state: { answer: result }
      highlight: [answer]
      verdict: "JavaScriptが公開関数を呼ぶと、砂箱の中で計算が走って結果が返る"
    - short: "画面へ反映"
      place: { answer: page }
      zoneFocus: [page]
      verdict: "○ 結果を受け取ったJavaScriptがDOMを更新する。表示は従来どおりJSの仕事"
  summary: "WebAssemblyは計算処理をバイナリで持ち込む仕組みで、JavaScriptと分業して使う。置き換えではない。"
tips:
  - 既存の重い計算やライブラリを持ち込む場面で効き、小さな処理ではJavaScriptで十分なことが多い
  - JavaScriptとの境界を細かく何度も越える設計は、受け渡しのコストで遅くなりやすい
  - .wasmファイルのサイズも読み込み時間に効くので、必要な機能だけを含める
---

## 概要

WebAssembly(Wasm)は、ブラウザの中で実行できるバイナリ形式である。C・C++・Rustなどの言語で書いたコードを `.wasm` ファイルへコンパイルし、JavaScriptから関数として呼び出す。画像処理やゲーム、既存の計算ライブラリの移植など、計算量の多い処理を持ち込む用途で使われる。

## 仕組み

1. 対応言語で処理を書き、公開したい関数を決める
2. コンパイラが `.wasm` というバイナリ形式へ変換する
3. ブラウザがファイルを読み込み、形式の検証を行ってから実行できる形(インスタンス)に用意する
4. JavaScriptが公開関数を呼び、数値などの結果を受け取る
5. DOMの更新など画面まわりはJavaScriptが担う

実行環境は砂箱(サンドボックス)であり、Wasmのコードは専用のメモリ領域(線形メモリ)の中だけで読み書きできる。ファイルやネットワークへ勝手に触ることはできず、必要な機能はJavaScript側から渡してもらう設計になる。ブラウザの外でWasmを動かすための仕様としてWASIもあり、サーバーやコマンドラインツールでの利用も広がっている。

## つまずきやすい点

- よくある誤解: 「WebAssemblyはJavaScriptを置き換える」。DOM操作やイベント処理はJavaScriptの仕事のままで、Wasmは計算部分を分担する関係である
- よくある誤解: 「Wasmにすれば必ず速くなる」。コンパイルや読み込みの時間、JavaScriptとの受け渡しのコストがあるため、小さな処理ではJavaScriptの方が速いこともある。効果は実測で確かめる
- 文字列や配列のような複雑なデータは、線形メモリへ書き込んで場所を渡す形になる。数値の受け渡しより手間がかかるため、境界の設計が重要になる
- `.wasm` の配信では、正しいMIMEタイプ(application/wasm)で返す必要がある。設定が違うとストリーミング読み込みが使えないなどの問題が出る

## 実装例(コード)

JavaScript側から `.wasm` を読み込んで関数を呼ぶ最小形である。`add` はWasm側が公開している関数とする。

```javascript
const { instance } = await WebAssembly.instantiateStreaming(
  fetch("add.wasm")
);

const result = instance.exports.add(20, 22);
console.log(result);   // 42
```

## まとめ

WebAssemblyは、コンパイルできる言語の計算処理を、検証つきの砂箱の中でブラウザ実行する仕組みである。JavaScriptとの分業を前提に、重い計算や既存資産の持ち込みで力を発揮する。
