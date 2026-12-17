---
name: 制御コンポーネントとフォームの基礎(React)
category: Framework
subcategory: Web(Next.js等)
summary: 入力欄の値をstateで持ち、表示とデータを常に一致させる制御コンポーネントの考え方。送信時の既定動作の止め方も扱う。
operationSteps:
- label: stateで値を持つ
  note: 入力欄の初期値をstateに置く
- label: valueにstateを渡す
  note: 入力欄はstateの値をそのまま表示する
- label: 入力でstateを更新する
  note: onChangeで新しい文字をstateへ入れる
- label: 再描画で表示が追いつく
  note: stateが変わり、入力欄に新しい値が出る
- label: 送信を自分で処理する
  note: preventDefaultでページ遷移を止め、値を処理する
visual:
  kind: trace
  language: tsx
  question: 入力欄の文字は、stateとどう同期する?
  code: |-
    import { useState } from "react";

    export function NameForm() {
      const [name, setName] = useState("");
      const submit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log("送信:", name);
      };
      return (
        <form onSubmit={submit}>
          <input value={name} onChange={(e) => setName(e.target.value)} />
          <button type="submit">送信</button>
        </form>
      );
    }
  panes:
  - vars
  - output
  vars:
  - id: name
    label: name(state)
  - id: screen
    label: 入力欄の表示
  steps:
  - line: 4
    set:
      name: '""'
    short: stateで持つ
    verdict: ○ 初期値は空文字
  - line: 11
    set:
      screen: '""'
    short: valueを渡す
    verdict: ○ 表示はstateの写しになる
  - line: 11
    set:
      name: '"た" を予約'
    short: 入力で更新
    verdict: ○ onChangeが新しい値を渡す
  - line: 11
    set:
      name: '"た"'
      screen: '"た"'
    short: 表示が追いつく
    verdict: ○ 再描画で入力欄も「た」になる
  - line: 7
    output: '送信: た'
    short: 送信を処理
    verdict: ○ preventDefaultで遷移を止めてから処理する
tips:
- valueを渡したらonChangeも必ず書き、入力できない欄を作らない
- 送信処理ではpreventDefaultを呼び、意図しない再読み込みを防ぐ
- 入力の検証はstateの値に対して行い、表示と判定を一致させる
---

## 概要

入力欄の値をReactのstateで持ち、`value`にそのstateを渡す書き方を**制御コンポーネント**と呼ぶ。表示される文字は常にstateの写しになり、検証や整形をその場で挟める。

## 仕組み

- `value={name}`で、入力欄はstateの値を表示する
- 文字を打つと`onChange`が呼ばれ、`e.target.value`をstateへ入れる
- stateが更新されると再描画され、入力欄に新しい値が出る
- `value`だけ渡して`onChange`を書かないと、打っても表示が変わらない読み取り専用の欄になる

## 具体例(コード)

```tsx
import { useState } from "react";

export function NameForm() {
  const [name, setName] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault(); // ブラウザ既定の送信(再読み込み)を止める
    console.log("送信:", name);
  };
  return (
    <form onSubmit={submit}>
      <input value={name} onChange={(e) => setName(e.target.value)} />
      <button type="submit">送信</button>
    </form>
  );
}
```

入力を大文字化したい、数字以外を弾きたい、といった加工は`onChange`の中で行える。表示とデータがずれないのが制御コンポーネントの強みである。

## よくある誤解

- 「valueを渡せば入力も自動で反映される」— 反映は`onChange`でstateを更新して初めて起きる
- 「送信ボタンにonClickを書けばよい」— Enterキーでの送信も拾える`onSubmit`の方が漏れが少ない
- 「すべての入力欄を制御すべき」— ファイル入力など、制御に向かないものもある

## まとめ

入力欄の値をstateで持ち、`value`と`onChange`の組で同期させるのが制御コンポーネントである。送信は`onSubmit`で受け、`preventDefault`で既定動作を止めてから処理する。
