---
name: useReducerの基礎(React)
category: Framework
subcategory: Web(Next.js等)
summary: 状態の遷移を「アクションを受け取り次の状態を返す純粋な関数(reducer)」に集約する方法。遷移が多い画面で見通しがよくなる。
operationSteps:
- label: 初期状態を決める
  note: カウンタの初期値をオブジェクトで持つ
- label: アクションを送る
  note: dispatchで「増やす」という意図だけを伝える
- label: reducerが次を計算する
  note: 現在の状態とアクションから、次の状態を作る
- label: 画面が描き直される
  note: 新しい状態で表示が更新される
- label: 遷移をテストする
  note: reducerは純粋な関数なので、単体で確かめられる
visual:
  kind: trace
  language: tsx
  question: dispatchした後、状態はどう決まる?
  code: |-
    type State = { count: number };
    type Action =
      | { type: "inc" }
      | { type: "reset" };

    function reducer(
      state: State,
      action: Action
    ): State {
      switch (action.type) {
        case "inc":
          return {
            count: state.count + 1,
          };
        case "reset":
          return { count: 0 };
      }
    }

    const [state, dispatch] =
      useReducer(reducer, { count: 0 });
    // onClick={() =>
    //   dispatch({ type: "inc" })}
  panes: [vars]
  vars:
    - { id: state, label: state }
    - { id: action, label: action }
    - { id: screen, label: 画面表示 }
  steps:
    - short: 初期状態
      line: 21
      set: { state: "{ count: 0 }", screen: '"0"' }
      verdict: "○ 初期値は { count: 0 }"
    - short: アクションを送る
      line: 23
      set: { action: '{ type: "inc" }' }
      verdict: ○ 意図だけをdispatchする
    - short: 次を計算
      line: 13
      set: { state: "{ count: 1 }" }
      verdict: ○ reducerが新しい状態を返す
    - short: 描き直し
      line: 20
      set: { screen: '"1"' }
      verdict: ○ 新しい状態で表示が更新される
    - short: テストする
      line: 6
      set: { action: "(直接呼んで確認)" }
      verdict: ○ reducer単体で遷移を確かめられる
  summary: dispatchは「何が起きたか」だけを伝え、次の状態はreducerが決める。
tips:
- アクションには「何が起きたか」を書き、計算はreducerに集める
- reducerの中で元の状態を書き換えず、新しいオブジェクトを返す
- 状態の項目や遷移が少ない画面ではuseStateで十分なことが多い
---

## 概要

`useReducer`は、状態の更新を**reducer**という関数に集約する仕組みである。画面側は「増やす」「リセットする」といったアクションを送るだけになり、遷移の規則は1箇所にまとまる。

## 仕組み

- reducerは「現在の状態 + アクション → 次の状態」を返す純粋な関数
- `dispatch({ type: "inc" })`のように、起きた出来事を送る
- 元の状態は書き換えず、新しいオブジェクトを返す
- 項目が多く遷移が複雑なフォームやウィザードで効く。単純な開閉などは`useState`で足りる

## 具体例(コード)

```tsx
type State = { count: number };
type Action = { type: "inc" } | { type: "reset" };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "inc":
      return { count: state.count + 1 };
    case "reset":
      return { count: 0 };
  }
}

// コンポーネント内:
// const [state, dispatch] = useReducer(reducer, { count: 0 });
// <button onClick={() => dispatch({ type: "inc" })}>{state.count}</button>
```

reducerはReactに依存しない普通の関数なので、`reducer({count:0},{type:"inc"})`が`{count:1}`を返すことを単体テストで確かめられる。

## よくある誤解

- 「useStateの上位互換である」— 遷移が少ない画面では記述が増えるだけになる
- 「reducerの中で通信やタイマーを動かす」— 副作用はreducerの外(イベントやuseEffect)で行う
- 「アクションに次の値を全部入れる」— 意図を送り、計算はreducerに任せる方が規則が集まる

## まとめ

遷移の規則をreducerに集めると、状態の変わり方が一覧でき、テストもしやすくなる。複雑さに見合う場面で`useState`から乗り換えるのがよい。
