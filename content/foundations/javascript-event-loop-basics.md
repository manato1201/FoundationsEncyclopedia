---
name: イベントループの基礎
category: プログラミング言語
subcategory: JavaScript
masteryBadge: review
summary: シングルスレッドのJavaScriptが、非同期処理を「待たされずに」実行できる仕組みの正体。
operationSteps:
  - label: "同期のコードがコールスタックで実行される"
    note: "上から順に、1つずつ実行される"
  - label: "非同期の処理は外へ預ける"
    note: "タイマーや通信は、ブラウザなどの仕組みが受け持つ"
  - label: "完了するとキューに入る"
    note: "終わった処理の、コールバックが、待ち行列へ並ぶ"
  - label: "スタックが空になるのを待つ"
    note: "イベントループが、スタックが空かを確認する"
  - label: "キューから取り出して実行する"
    note: "空になったら、キューの先頭を、実行する"
visual:
  arrows: false
  items:
    - id: log1
      label: '"1"の表示'
    - id: timer
      label: '"2"のタイマー'
    - id: promise
      label: '"3"のthen'
    - id: log4
      label: '"4"の表示'
  kind: zones
  legend:
    - key: wait
      label: 待ち行列
      mark: 待
      tone: amber
    - key: done
      label: 実行済み
      mark: 済
      tone: green
  question: 1、2、3、4 の表示は、なぜ 1、4、3、2 の順になる?
  steps:
    - highlight:
        - log1
        - log4
      place:
        log1: done
        log4: stack
        promise: micro
        timer: outside
      short: 同期を実行
      state:
        log1: done
      verdict: 同期の "1" は即座に出力。タイマーとthenは登録だけされ、コールバックはまだ実行されない
    - highlight:
        - timer
      place:
        log4: done
        timer: outside
      short: 外へ預ける
      state:
        log4: done
      verdict: setTimeout の "2" は外へ預けられ、同期の "4" が先に出力される
    - highlight:
        - timer
        - promise
      place:
        promise: micro
        timer: macro
      short: キューに入る
      state:
        promise: wait
        timer: wait
      verdict: '"3" はマイクロタスク、"2" はマクロタスクの待ち行列に並ぶ'
    - short: 空を待つ
      verdict: スタックが空になったら、まずマイクロタスクの "3" が優先される
      zoneFocus:
        - stack
        - micro
    - highlight:
        - promise
        - timer
      place:
        promise: done
        timer: done
      short: 取り出して実行
      state:
        promise: done
        timer: done
      verdict: ○ "3" の後に "2" が実行され、出力順は 1、4、3、2 になる
  summary: 同期コードの後にマイクロタスク、最後にマクロタスクが実行されるため、出力は 1、4、3、2 になる。
  zones:
    - id: stack
      label: コールスタック
      note: 今すぐ実行
    - id: outside
      label: 外へ預ける
      note: タイマー等
    - id: micro
      label: マイクロタスク
      note: Promise
    - id: macro
      label: マクロタスク
      note: setTimeout
    - id: done
      label: 出力済み
tips:
  - setTimeout(fn, 0)は即時実行でないので、順序は同期とマイクロタスクの後と考える
  - マイクロタスクを生成し続ける処理は再描画を止めるので、分け方を確かめるとよい
  - Node.jsはprocess.nextTickなど独自のキューを持つので、環境の違いを確かめて使う
---

## 概要

JavaScriptは基本的にシングルスレッドで動作するにもかかわらず、`setTimeout`やPromiseのような非同期処理を扱える。これを可能にしているのがイベントループで、「今すぐ実行するコード」と「後で実行すべきコールバック」をキューで管理し、メインスレッドが空いたタイミングで順次実行していく仕組み。

## 基礎文法

```javascript
console.log("1"); // 同期処理: 即座に実行

setTimeout(() => console.log("2"), 0); // マクロタスクキューへ

Promise.resolve().then(() => console.log("3")); // マイクロタスクキューへ

console.log("4"); // 同期処理: 即座に実行

// 出力順: 1, 4, 3, 2
```

- 同期コードが全て実行し終わった後、マイクロタスクキュー(Promise等)が優先的に処理され、その後にマクロタスクキュー(setTimeout等)が処理される

## つまずきやすい点

- `setTimeout(fn, 0)`は「0ミリ秒後に実行」を意味しない。あくまで「今の同期コードとマイクロタスクが全て終わった後、できるだけ早く」実行されるという意味で、正確なタイミングは保証されない
- マイクロタスク(Promiseのコールバック)が次々と新しいマイクロタスクを生成し続けると、マクロタスク(setTimeoutやUIの再描画等)がいつまでも実行されず、画面がフリーズしたように見える「マイクロタスクの飢餓状態」が起こりうる
- Node.jsのイベントループはブラウザのものと細部の実装が異なる(`process.nextTick`のような独自のキューを持つ)。「JavaScriptのイベントループ」と一括りにせず、実行環境ごとの違いを意識する必要がある場面もある

## 実装例(コード)

```javascript
async function example() {
  console.log("A");
  await Promise.resolve(); // ここで一旦制御を返す(マイクロタスクとしてキューイング)
  console.log("B"); // Aの後、他の同期処理が終わってから実行される
}
```
