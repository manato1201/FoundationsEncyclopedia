---
name: Web Workerの基礎
category: IT知識
subcategory: Webの基礎
summary: ブラウザのメインスレッドとは別のスレッドでJavaScriptを実行し、重い計算中も画面を固まらせない仕組み。
operationSteps:
  - label: ワーカーを起動して仕事を渡す
    note: postMessageで、計算に必要なデータを送る
  - label: ワーカーが別スレッドで計算する
    note: メインスレッドは画面の描画と入力受付を続ける
  - label: 結果をメッセージで受け取る
    note: 計算結果がpostMessageで戻ってくる
  - label: 不要になったら終了する
    note: terminateでワーカーを止めて資源を返す
visual:
  kind: compare
  question: "重い計算の間、画面は固まるのか?"
  columns:
    - { id: main, label: "メインスレッド", tag: "UI", tone: amber, units: { count: 16, cols: 4, label: "処理した作業の模式図" } }
    - { id: worker, label: "Web Worker", tag: "BACKGROUND", tone: green, units: { count: 16, cols: 4, label: "処理した作業の模式図" } }
  steps:
    - short: "仕事を渡す"
      cells:
        main: { lit: 2, order: row, text: "データをpostMessageで送る", note: "送ったらすぐ戻る" }
        worker: { lit: 0, order: all, text: "起動して待機", note: "別スレッドで動き出す" }
      verdict: "メインスレッドは仕事を渡すだけで、計算そのものはしない"
    - short: "別々に進む"
      cells:
        main: { lit: 8, order: diagonal, mark: good, text: "描画とクリック受付を継続", note: "画面は固まらない" }
        worker: { lit: 8, order: row, text: "重い計算を進める", note: "DOMには触れない" }
      verdict: "○ 計算と画面操作が並行して進むため、操作感が保たれる"
    - short: "結果を受け取る"
      cells:
        main: { lit: 12, order: row, text: "結果を受けて画面を更新", note: "DOM操作はここで行う" }
        worker: { lit: 16, order: all, mark: good, text: "計算完了を通知", note: "結果をpostMessageで返す" }
      verdict: "結果の反映はメインスレッドの仕事。ワーカーはDOMを直接触れない"
    - short: "終了する"
      cells:
        main: { lit: 16, order: all, text: "通常の処理に戻る", note: "terminateで後片付け" }
        worker: { lit: 0, order: all, text: "停止", note: "資源を返す" }
      verdict: "不要になったワーカーは止めて、メモリなどの資源を返す"
  summary: "Web Workerは重い計算を別スレッドへ逃がす仕組みで、やり取りはメッセージ経由に限られる。"
tips:
  - ワーカーへ渡すデータはコピーされるので、大きなデータは転送可能な形で渡すと速い
  - ワーカーからはDOMに触れないため、画面更新はメインスレッド側に集める
  - 起動にもコストがあるので、ごく短い処理はメインスレッドのままの方が速いことがある
---

## 概要

ブラウザでJavaScriptを実行するメインスレッドは、画面の描画やクリックの受付も担当している。そのため重い計算をメインスレッドで実行すると、その間画面が固まってしまう。Web Workerは、別のスレッドでJavaScriptを実行する仕組みであり、計算をそちらへ逃がすことで画面の応答を保つ。

## 仕組み

1. メインスレッドがワーカー用のスクリプトを指定して起動し、`postMessage` でデータを渡す
2. ワーカーは別スレッドで計算する。その間もメインスレッドは描画と入力受付を続ける
3. ワーカーは結果を `postMessage` で返し、メインスレッドが受け取ってDOMを更新する
4. 不要になったら `terminate` で止める

やり取りはメッセージの受け渡しに限られ、変数を共有することは基本的にできない。渡したデータは通常コピーされるが、ArrayBufferなどは所有権を移す転送(transfer)でコピーなしに渡せる。ワーカーの中からはDOMに触れず、`window` も使えない。

## つまずきやすい点

- よくある誤解: 「ワーカーにすれば計算自体が速くなる」。計算量は同じであり、速くなるのは画面の応答である。CPUコアに余裕がなければ、全体の処理時間はむしろ増えることもある
- データの受け渡しにはコピーのコストがかかる。細かく何度もメッセージを送る設計は、かえって遅くなりやすい
- ワーカーの起動にも読み込みと初期化の時間がかかる。ごく短い処理を逃がしても得は小さい
- ワーカーの中で起きたエラーは、メインスレッド側で受け取る仕組みを用意しないと見落としやすい

## 実装例(コード)

メインスレッド側とワーカー側の最小形である。

```javascript
// main.js
const worker = new Worker("worker.js");

worker.onmessage = (event) => {
  console.log("結果:", event.data);   // 5050
  worker.terminate();
};

worker.postMessage(100);
```

```javascript
// worker.js
self.onmessage = (event) => {
  const n = event.data;
  let sum = 0;
  for (let i = 1; i <= n; i++) sum += i;
  self.postMessage(sum);
};
```

## まとめ

Web Workerは、重い計算を別スレッドへ逃がして画面の固まりを防ぐ仕組みである。DOMに触れず、やり取りはメッセージ経由という制約を前提に、計算の切り分けを設計する。
