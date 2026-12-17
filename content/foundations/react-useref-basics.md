---
name: useRefの基礎(React)
category: Framework
subcategory: Web(Next.js等)
summary: 再描画を起こさずに値を保持する箱と、DOM要素への参照に使うフック。画面に出す値はstate、裏側の保持はrefという使い分けになる。
operationSteps:
  - label: refを作る
    note: useRef(初期値)で.currentを持つ箱ができる
  - label: DOM要素に結び付ける
    note: ref属性に渡すと要素が.currentに入る
  - label: currentを書き換える
    note: stateと違い再描画は起きない
  - label: イベントで読み書きする
    note: フォーカスやタイマーIDの保持に使う
  - label: stateと使い分ける
    note: 表示に使う値はstateへ置く
visual:
  kind: compare
  question: 値を変えたとき、stateとrefで画面はどう違う?
  columns:
    - { id: state, label: useState, tag: STATE, tone: blue, units: { count: 4, cols: 4, label: 再描画の回数 } }
    - { id: ref, label: useRef, tag: REF, tone: green, units: { count: 4, cols: 4, label: 再描画の回数 } }
  steps:
    - short: 作る
      cells:
        state: { lit: 1, order: all, text: "count = 0 を保持" }
        ref: { lit: 1, order: all, text: "current = 0 を保持" }
      verdict: どちらも描画をまたいで値を保持できる
    - short: DOM結び付け
      cells:
        state: { lit: 1, order: all, text: DOM参照の置き場ではない }
        ref: { lit: 1, order: all, mark: good, text: input要素を指せる }
      verdict: ○ ref属性に渡すと.currentにDOM要素が入る
    - short: 書き換え
      cells:
        state: { lit: 2, order: row, text: 更新で再描画される }
        ref: { lit: 1, order: all, text: current変更は再描画なし }
      verdict: stateの更新は再描画、refの書き換えは無言で変わるだけ
    - short: イベント利用
      cells:
        state: { lit: 3, order: row, text: 表示の更新に使う }
        ref: { lit: 1, order: all, mark: good, text: focus()やID保持に使う }
      verdict: フォーカス移動やタイマーIDは画面に出ないのでref向き
    - short: 使い分け
      cells:
        state: { lit: 4, order: row, mark: good, text: 画面に出す値 }
        ref: { lit: 1, order: all, mark: good, text: 裏側で保持する値 }
      verdict: 表示に反映すべき値はstate、そうでない保持はrefに置く
  summary: refは再描画なしの保持とDOM参照。表示値はstateに置く。
tips:
  - 描画中にref.currentを読み書きしない。イベントやeffectの中で扱うのが原則
  - 画面に表示する値をrefに入れると、変わっても画面が古いままになる
  - タイマーIDや前回値のように表示しない保持物はrefが向いている
---

## 概要

`useRef` は、描画をまたいで値を保持できる箱(`{ current: ... }`)を返すフックである。[useState](/foundations/react-usestate-basics)と違い、`current` を書き換えても再描画は起きない。もう1つの用途は、DOM要素への参照であり、`ref` 属性に渡すと描画後に要素が `current` へ入る。Client Componentで使う。

## 基礎文法

```tsx
import { useRef } from "react";

function SearchBox() {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <>
      <input ref={inputRef} />
      <button onClick={() => inputRef.current?.focus()}>
        入力欄へ移動
      </button>
    </>
  );
}
```

値の保持にも使える。たとえばタイマーのIDは画面に表示しないので、stateではなくrefに置く。

```tsx
const timerRef = useRef<number | undefined>(undefined);
const start = () => {
  timerRef.current = window.setInterval(tick, 1000);
};
const stop = () => window.clearInterval(timerRef.current);
```

## つまずきやすい点

- 表示に使う値をrefに入れると、値が変わっても画面が更新されない。表示値はstateに置く
- 描画の最中に `ref.current` を読み書きすると、描画結果が実行順序に依存して予測しにくくなる。読み書きはイベントハンドラや[useEffect](/foundations/react-useeffect-basics)の中で行う
- DOM参照の `current` は、要素が外れた後に `null` になる。使う前に存在確認(`?.`)を入れる

## よくある誤解

「refはstateの高速版」ではない。再描画が起きないのは、画面へ反映しない前提の保持だからであり、表示値の置き場所としては不適切である。

## まとめ

DOM参照と、表示しない値の保持がuseRefの役割。画面に出す値はuseStateに置く、という線引きで使い分ける。
