---
name: Promiseの基礎
category: プログラミング言語
subcategory: JavaScript
masteryBadge: done
summary: 「いつか終わる非同期処理の結果」を表現するオブジェクト。async/awaitの土台になっている仕組み。
operationSteps:
  - label: Promiseを生成する
    note: "pending(未確定・結果待ち)状態でPromiseオブジェクトが作られる"
  - label: 非同期処理が実行される
    note: fetchやタイマーなど、時間のかかる処理が裏側で進む
  - label: resolveまたはrejectが呼ばれる
    note: 成功ならresolve(結果)、失敗ならreject(エラー)が呼ばれ状態が確定する
  - label: thenまたはcatchが実行される
    note: "fulfilled状態ならthen()、rejected状態ならcatch()に登録したコールバックが呼ばれる"
visual:
  actors:
    - id: caller
      label: 呼び出し元
      note: then/catchを登録
    - id: promise
      label: Promise
      note: 将来の結果
    - id: task
      label: 非同期処理
      note: fetch・タイマー
  kind: sequence
  legend:
    - key: pending
      label: pending(未確定)
      mark: 待
      tone: amber
    - key: settled
      label: 確定済み
      mark: 済
      tone: green
  messages:
    - from: caller
      id: create
      label: new Promise(...)
      note: executorは生成時にその場で実行され、pendingで作られる
      to: promise
    - from: promise
      id: start
      label: 処理を開始
      note: 裏側で進む
      to: task
    - from: task
      id: settle
      label: resolve(結果) / reject(エラー)
      note: 状態が確定
      to: promise
    - from: promise
      id: deliver
      label: then / catch を実行
      note: 結果を受け取る
      to: caller
  question: pending の Promise は、どうやって then か catch に届く?
  steps:
    - send:
        - create
      short: 生成する
      state:
        promise: pending
      verdict: Promise は pending(未確定・結果待ち)で作られ、実行中かどうかとは別
    - send:
        - start
      short: 処理が進む
      verdict: executorは生成時に同期実行され、fetchやタイマー等の完了は裏側で待つ
    - send:
        - settle
      short: 状態が確定
      state:
        promise: settled
      verdict: 成功なら resolve、失敗なら reject が呼ばれ、状態が確定する
    - send:
        - deliver
      short: then/catch
      verdict: ○ fulfilled なら then、rejected なら catch のコールバックが呼ばれる
  summary:
    columns:
      - 状態
      - 呼ばれるもの
    rows:
      - cells:
          - 未確定(結果待ち)
          - まだ呼ばれない
        label: pending
      - cells:
          - 成功
          - then
        label: fulfilled
      - cells:
          - 失敗
          - catch
        label: rejected
tips:
  - thenの中で新しいPromiseをreturnし忘れていないか、チェーンの順序で確かめるとよい
  - 一部が失敗しても結果が要るなら、Promise.allでなくallSettledを使う
  - async関数の戻り値はPromiseなので、中身が要る場所ではawaitして確かめる
---

## 概要

Promiseは、非同期処理の「将来の結果」を表現するオブジェクト。`pending`(未確定・結果待ち)、`fulfilled`(成功)、`rejected`(失敗)という3つの状態を持ち、コールバック関数をネストさせる「コールバック地獄」を避けて非同期処理をチェーンできるようにする。`async`/`await`はPromiseをより読みやすく書くための構文糖衣。

## 基礎文法

```javascript
function fetchUser(id) {
  return new Promise((resolve, reject) => {
    fetch(`/api/users/${id}`)
      .then((res) => res.ok ? resolve(res.json()) : reject(new Error("失敗")))
  });
}

fetchUser(1)
  .then((user) => console.log(user))
  .catch((error) => console.error(error));

// async/awaitでの同等の書き方
async function main() {
  try {
    const user = await fetchUser(1);
    console.log(user);
  } catch (error) {
    console.error(error);
  }
}
```

## つまずきやすい点

- `.then()`の中で新しいPromiseを`return`し忘れると、チェーンが正しく連結されず、後続の`.then()`が期待通りのタイミングで実行されなくなることがある
- `Promise.all()`は渡した配列のうち1つでも失敗(reject)すると、他が成功していても全体が失敗として扱われる。一部が失敗しても他の結果を使いたい場合は`Promise.allSettled()`を使う
- `async`関数は常にPromiseを返す。`await`を使わずに`async`関数を呼び出すと、戻り値はPromiseオブジェクトそのものであり、中身の値ではないという点を忘れがち

## 実装例(コード)

```javascript
// 複数の非同期処理を並行実行する
const [user, posts] = await Promise.all([
  fetchUser(1),
  fetchPosts(1),
]);
```
